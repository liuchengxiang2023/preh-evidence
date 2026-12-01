#!/usr/bin/env python3
"""
Generate Publication-Ready Figure 5 (Panels A, B, C):
Overview of the Open-Access PREH Living Evidence Platform (https://preh-evidence.org)
and Preference-Weighted Shared Clinical Decision-Making Tool.

Modeled directly on De Prisco et al., BMJ 2026;394:e100216 (Figs. 2, 4, and 7):
  - Panel A (Database Repository Overview, BMJ Fig. 2 style):
      * Stacked horizontal bar chart of most studied interventions across 1,149 verified estimates
        (beneficial vs non-significant vs adverse/delay)
      * Paired donut charts of AMSTAR-2 ratings (73 reviews) and GRADE certainty (1,149 estimates)
  - Panel B (Intervention Multi-Outcome Bubble Synopsis, BMJ Fig. 4 style):
      * 8 flagship perioperative monotherapies × 11 core clinical outcomes
      * Color = direction & magnitude; Circle size = RCT count (k); Ring width = GRADE; * = P < .05
  - Panel C (Preference-Weighted Shared Decision-Making Tool, BMJ Fig. 7 style):
      * Contrasting 2 real-world pediatric surgical scenarios (Adenotonsillectomy [High Pain] vs
        Fast-Track Outpatient Strabismus Surgery [Avoid Emergence Delay, PONV & Bradycardia])
      * Displays priority slider weights + resulting Top-10 personalized drug rankings & domain bubbles!

Outputs:
  - ../Fig5_PREH_Platform_and_Decision_Tool.svg
  - ../Fig5_PREH_Platform_and_Decision_Tool.pdf
  - ../Fig5_PREH_Platform_and_Decision_Tool.png (600 DPI)
"""

import csv
import math
import os
import re
import textwrap
from collections import Counter, defaultdict

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as patches
import numpy as np

WORKSPACE = str(Path(__file__).resolve().parent.parent)
RAW_TSV = os.path.join(WORKSPACE, "extracted_raw_full.tsv")
FIG2_TSV = os.path.join(WORKSPACE, "fig2_included_studies_amstar2.tsv")
FIG3_TSV = os.path.join(WORKSPACE, "fig3_evidence_map_data.tsv")

OUT_SVG = os.path.join(WORKSPACE, "Fig5_PREH_Platform_and_Decision_Tool.svg")
OUT_PDF = os.path.join(WORKSPACE, "Fig5_PREH_Platform_and_Decision_Tool.pdf")
OUT_PNG = os.path.join(WORKSPACE, "Fig5_PREH_Platform_and_Decision_Tool.png")


def load_tsv(p):
    with open(p, encoding="utf-8") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def parse_raw_sig(es_str):
    m = re.match(r"^(eSMD|MD|SMD|ROM)\s*=\s*([-\d.]+)\s*\[([-\d.]+),\s*([-\d.]+)\]", es_str.strip())
    if not m:
        return "ns"
    metric, val, lo, hi = m.group(1), float(m.group(2)), float(m.group(3)), float(m.group(4))
    if metric == "MD":
        return "+" if hi < 0 else ("-" if lo > 0 else "ns")
    if metric == "ROM":
        return "+" if hi < 1.0 else ("-" if lo > 1.0 else "ns")
    return "+" if lo > 0 else ("-" if hi < 0 else "ns")


def norm_agent_name(s):
    sl = s.strip().lower()
    for pref in ("intranasal ", "iv ", "oral ", "nebulized ", "caudal ", "intravenous "):
        if sl.startswith(pref):
            sl = sl[len(pref):]
    if sl.startswith("dexmedetomidine") and "+" not in sl:
        return "Dexmedetomidine"
    if sl.startswith("esketamine") and "+" not in sl:
        return "Esketamine"
    if sl.startswith("ketamine") and "+" not in sl:
        return "Ketamine"
    if sl.startswith("propofol") and "+" not in sl:
        return "Propofol"
    if sl.startswith("midazolam") and "+" not in sl:
        return "Midazolam"
    if sl.startswith("fentanyl") and "+" not in sl:
        return "Fentanyl"
    if sl.startswith("remimazolam"):
        return "Remimazolam"
    if sl.startswith("magnesium"):
        return "Magnesium sulfate"
    if sl.startswith("clonidine"):
        return "Clonidine"
    if sl.startswith("melatonin"):
        return "Melatonin"
    if sl.startswith("remifentanil") and "+" not in sl:
        return "Remifentanil"
    if sl.startswith("sufentanil"):
        return "Sufentanil"
    if sl.startswith("nalbuphine"):
        return "Nalbuphine"
    return None


def compute_sdm_ranking(f3_rows, weights, use_grade=True):
    # Exact PREH (https://preh-evidence.org) preference-weighted multi-criteria algorithm
    w1, w2, w3, w4, w5 = weights
    grade_mult = {"High": 1.0, "Moderate": 0.88, "Low": 0.72, "Very low": 0.55}
    by_drug = defaultdict(list)
    drug_cls = {}
    for r in f3_rows:
        if r["drug_class"] == "Combination regimens":
            continue
        d = r["drug_clean"]
        by_drug[d].append(r)
        drug_cls[d] = r["drug_class"]

    scored = []
    for d, rows in by_drug.items():
        def dim_info(outcomes):
            sub = [r for r in rows if r["outcome"] in outcomes]
            if not sub:
                return 0.0, "nr", 1, "Very low"
            tot = 0.0
            best_k = max(int(r["n_studies"]) for r in sub)
            # Pick representative GRADE & sig
            sig_set = [r["significance"] for r in sub]
            rep_sig = "+" if "+" in sig_set and "-" not in sig_set else ("-" if "-" in sig_set else "ns")
            g_rank = {"High": 4, "Moderate": 3, "Low": 2, "Very low": 1}
            rep_grade = max((r["GRADE"] for r in sub), key=lambda g: g_rank.get(g, 1))
            for r in sub:
                if r["metric"] == "eSMD":
                    v = max(-1.5, min(1.8, float(r["es_value"])))
                else:
                    v = 0.5 if r["significance"] == "+" else (-0.5 if r["significance"] == "-" else 0.0)
                if r["significance"] == "ns":
                    v *= 0.25
                gm = grade_mult.get(r["GRADE"], 0.7) if use_grade else 1.0
                tot += v * gm
            return tot / len(sub), rep_sig, best_k, rep_grade

        s1, g1, k1, gr1 = dim_info(["ED/EA incidence", "Severe ED/EA", "ED/EA severity (PAED)"])
        s2, g2, k2, gr2 = dim_info(["Postoperative pain", "Rescue analgesia"])
        s3, g3, k3, gr3 = dim_info(["Extubation time", "Emergence time", "PACU stay"])
        s4, g4, k4, gr4 = dim_info(["PONV"])
        s5, g5, k5, gr5 = dim_info(["Bradycardia", "Laryngospasm"])
        w_sum = max(1.0, float(w1 + w2 + w3 + w4 + w5))
        net = (w1 * s1 + w2 * s2 + w3 * s3 + w4 * s4 + w5 * s5) / w_sum
        scored.append({
            "drug": d,
            "cls": drug_cls[d],
            "net": net,
            "dims": [(s1, g1, k1, gr1), (s2, g2, k2, gr2), (s3, g3, k3, gr3), (s4, g4, k4, gr4), (s5, g5, k5, gr5)],
        })
    scored.sort(key=lambda x: x["net"], reverse=True)
    return scored


def draw_bmj_bubble(ax, x, y, sig, val_mag, k, grade, r_scale=1.0):
    # Exact BMJ Fig. 4 & Fig. 7 bubble visual encoding
    if sig == "nr":
        ax.plot(x, y, marker="o", ms=3.5, color="#E2E8F0", linestyle="None", zorder=3)
        return
    if sig == "+":
        fill = "#1B8A5A" if abs(val_mag) >= 0.70 else "#6BCB9B"
    elif sig == "-":
        fill = "#D64541" if abs(val_mag) >= 0.65 else "#F1948A"
    else:
        fill = "#CBD5E1"

    ms = (6.8 + math.log2(max(1, k) + 1) * 1.65) * r_scale
    ms = max(7.0 * r_scale, min(15.5 * r_scale, ms))
    lw_map = {"High": 2.4, "Moderate": 1.8, "Low": 1.15, "Very low": 0.65}
    lw = lw_map.get(grade, 1.0)

    ax.plot(x, y, marker="o", ms=ms, mfc=fill, mec="#111827", mew=lw, linestyle="None", zorder=4)
    if sig in ("+", "-"):
        ax.text(x, y - 0.03, "*", ha="center", va="center", fontsize=8.8 * r_scale, fontweight="bold",
                color="white" if fill in ("#1B8A5A", "#D64541") else "#111827", zorder=5)


def main():
    plt.rcParams["font.family"] = "sans-serif"
    plt.rcParams["font.sans-serif"] = ["Arial", "Helvetica", "DejaVu Sans"]
    plt.rcParams["svg.fonttype"] = "none"
    plt.rcParams["pdf.fonttype"] = "42" if False else 42

    raw_rows = load_tsv(RAW_TSV)
    f2_rows = load_tsv(FIG2_TSV)
    f3_rows = load_tsv(FIG3_TSV)

    fig = plt.figure(figsize=(20.6, 15.2), dpi=300, facecolor="white")

    # =========================================================================
    # PANEL A (Top-Left): Database Explorer Overview (BMJ Fig. 2 Style)
    # =========================================================================
    fig.text(0.025, 0.972, "A   PREH Database Explorer (https://preh-evidence.org): Intervention Coverage and Quality Distribution",
             ha="left", va="center", fontsize=11.2, fontweight="bold", color="#0F172A")

    # A1: Stacked Horizontal Bar Chart of Top 10 Studied Interventions across 1,149 estimates
    ax_a1 = fig.add_axes([0.095, 0.625, 0.235, 0.315])
    counts_by_drug = defaultdict(lambda: {"+": 0, "ns": 0, "-": 0})
    for r in raw_rows:
        ag = norm_agent_name(r["Intervention_app"])
        if ag:
            sg = parse_raw_sig(r["effect_size_app"])
            counts_by_drug[ag][sg] += 1

    top_drugs = sorted(counts_by_drug.keys(), key=lambda d: sum(counts_by_drug[d].values()), reverse=True)[:10]
    top_drugs_rev = list(reversed(top_drugs))
    ya = np.arange(len(top_drugs_rev))
    pos_v = np.array([counts_by_drug[d]["+"] for d in top_drugs_rev])
    ns_v = np.array([counts_by_drug[d]["ns"] for d in top_drugs_rev])
    neg_v = np.array([counts_by_drug[d]["-"] for d in top_drugs_rev])

    ax_a1.barh(ya, pos_v, height=0.66, color="#52B788", edgecolor="none", label="Beneficial (P < .05)")
    ax_a1.barh(ya, ns_v, left=pos_v, height=0.66, color="#94A3B8", edgecolor="none", label="Neutral (P ≥ .05)")
    ax_a1.barh(ya, neg_v, left=pos_v + ns_v, height=0.66, color="#F28482", edgecolor="none", label="Adverse / delay")

    for yi, tot in zip(ya, pos_v + ns_v + neg_v):
        ax_a1.text(tot + 6, yi, str(tot), va="center", ha="left", fontsize=8.1, fontweight="bold", color="#334155")

    ax_a1.set_yticks(ya)
    ax_a1.set_yticklabels(top_drugs_rev, fontsize=8.6, color="#1E293B")
    ax_a1.set_xlim(0, max(pos_v + ns_v + neg_v) * 1.15)
    ax_a1.set_xlabel("Verified estimates in repository (n)", fontsize=8.6, color="#334155")
    ax_a1.set_title("Most studied monotherapies", fontsize=9.6, fontweight="bold", color="#0F172A", pad=6)
    ax_a1.spines["top"].set_visible(False)
    ax_a1.spines["right"].set_visible(False)
    ax_a1.spines["left"].set_color("#94A3B8")
    ax_a1.spines["bottom"].set_color("#94A3B8")
    ax_a1.tick_params(labelsize=8.2)
    ax_a1.grid(axis="x", color="#F1F5F9", lw=0.8, zorder=0)
    ax_a1.set_axisbelow(True)
    ax_a1.legend(loc="lower right", frameon=True, facecolor="white", edgecolor="#E2E8F0", fontsize=7.6)

    # A2 & A3: AMSTAR-2 (73 reviews) & GRADE (1,149 estimates) Donut Charts (Exact BMJ Fig. 2 bottom style!)
    ax_d1 = fig.add_axes([0.340, 0.785, 0.125, 0.160])
    am_c = Counter(r["AMSTAR_overall"] for r in f2_rows)
    am_vals = [am_c["High"], am_c["Low"], am_c["Critically Low"]]
    am_cols = ["#74C69D", "#F4A261", "#94A3B8"]
    wedges1, _ = ax_d1.pie(am_vals, colors=am_cols, startangle=140, wedgeprops=dict(width=0.42, edgecolor="white", lw=1.2))
    ax_d1.text(0, 0, "73\nreviews", ha="center", va="center", fontsize=8.2, fontweight="bold", color="#0F172A")
    ax_d1.set_title("AMSTAR-2 quality", fontsize=9.2, fontweight="bold", color="#0F172A", pad=2)
    ax_d1.legend(wedges1, [f"High ({am_c['High']}, 8.2%)", f"Low ({am_c['Low']}, 26.0%)", f"Crit. low ({am_c['Critically Low']}, 65.8%)"],
                 loc="center left", bbox_to_anchor=(0.92, 0.5), frameon=False, fontsize=7.8)

    ax_d2 = fig.add_axes([0.340, 0.605, 0.125, 0.160])
    gr_c = Counter(r["GRADE_app"] for r in raw_rows)
    gr_vals = [gr_c["High"], gr_c["Moderate"], gr_c["Low"], gr_c["Very low"]]
    gr_cols = ["#52B788", "#BDE0FE", "#F4A261", "#E76F51"]
    wedges2, _ = ax_d2.pie(gr_vals, colors=gr_cols, startangle=120, wedgeprops=dict(width=0.42, edgecolor="white", lw=1.2))
    ax_d2.text(0, 0, "1,149\nestimates", ha="center", va="center", fontsize=8.0, fontweight="bold", color="#0F172A")
    ax_d2.set_title("GRADE certainty", fontsize=9.2, fontweight="bold", color="#0F172A", pad=2)
    ax_d2.legend(wedges2, [f"High ({gr_c['High']}, 2.3%)", f"Mod ({gr_c['Moderate']}, 17.6%)",
                           f"Low ({gr_c['Low']}, 47.9%)", f"Very low ({gr_c['Very low']}, 32.2%)"],
                 loc="center left", bbox_to_anchor=(0.92, 0.5), frameon=False, fontsize=7.8)

    # =========================================================================
    # PANEL B (Top-Right): Intervention Efficacy & Safety Bubble Matrix (BMJ Fig. 4 Style)
    # =========================================================================
    fig.text(0.545, 0.972, "B   Intervention Explorer: Multi-Outcome Efficacy and Safety Bubble Synopsis",
             ha="left", va="center", fontsize=11.2, fontweight="bold", color="#0F172A")

    # Compact Interpretation Strip above Panel B (exact BMJ Fig. 4 legend strip!)
    ax_bleg = fig.add_axes([0.555, 0.922, 0.420, 0.036])
    ax_bleg.set_xlim(0, 10)
    ax_bleg.set_ylim(0, 1)
    ax_bleg.axis("off")
    for idx_c, (cc, lb) in enumerate([("#D64541", "Harm/delay"), ("#CBD5E1", "Neutral"), ("#6BCB9B", "Benefit"), ("#1B8A5A", "Large benefit")]):
        xx = 0.25 + idx_c * 1.38
        ax_bleg.plot(xx, 0.50, marker="o", ms=8.2, mfc=cc, mec="#111827", mew=0.9)
        ax_bleg.text(xx + 0.22, 0.50, lb, va="center", fontsize=7.8, color="#334155")
    ax_bleg.text(5.95, 0.50, "Size = RCTs (k)  |  Ring = GRADE (thin→thick)  |  * = P < .05",
                 va="center", fontsize=7.9, fontweight="bold", color="#334155")

    ax_b = fig.add_axes([0.655, 0.582, 0.315, 0.272])
    bub_agents = ["Dexmedetomidine", "Esketamine", "Remimazolam", "Ketamine", "Propofol", "Fentanyl", "Magnesium sulfate", "Midazolam"]
    bub_outcomes = [
        "ED/EA incidence",
        "Severe ED/EA",
        "ED/EA severity (PAED)",
        "Postoperative pain",
        "Rescue analgesia",
        "PONV",
        "Laryngospasm",
        "Bradycardia",
        "Extubation time",
        "Emergence time",
        "PACU stay",
    ]
    f3_lookup = {(r["drug_clean"], r["outcome"]): r for r in f3_rows}

    nx, ny = len(bub_agents), len(bub_outcomes)
    ax_b.set_xlim(-0.5, nx - 0.5)
    ax_b.set_ylim(-0.6, ny - 0.4)

    for xi in range(nx):
        ax_b.axvline(xi, color="#EEF2F6", lw=0.9, zorder=1)
    for yi in range(ny):
        ax_b.axhline(yi, color="#EEF2F6", lw=0.9, zorder=1)

    for yi, out_lbl in enumerate(reversed(bub_outcomes)):
        for xi, ag in enumerate(bub_agents):
            rec = f3_lookup.get((ag, out_lbl))
            if rec:
                val_m = float(rec["es_value"]) if rec["metric"] == "eSMD" else (0.5 if rec["significance"] != "ns" else 0.0)
                draw_bmj_bubble(ax_b, xi, yi, rec["significance"], val_m, int(rec["n_studies"]), rec["GRADE"], r_scale=0.94)
            else:
                ax_b.plot(xi, yi, marker="o", ms=3.0, color="#E2E8F0", linestyle="None", zorder=2)

    ax_b.set_xticks(range(nx))
    ax_b.set_xticklabels([r"$\mathbf{MgSO_4}$" if a == "Magnesium sulfate" else a for a in bub_agents], rotation=26, ha="left", fontsize=8.3, fontweight="bold", color="#1E293B")
    ax_b.xaxis.tick_top()
    ax_b.set_yticks(range(ny))
    ax_b.set_yticklabels(list(reversed(bub_outcomes)), fontsize=8.4, color="#1E293B")
    for sp in ("top", "right", "bottom", "left"):
        ax_b.spines[sp].set_color("#CBD5E1")
        ax_b.spines[sp].set_linewidth(0.8)
    ax_b.tick_params(length=0)

    # Subtle horizontal divider between Top (A, B) and Bottom (C)
    div_ax = fig.add_axes([0.025, 0.548, 0.950, 0.004])
    div_ax.axhline(0.5, color="#CBD5E1", lw=1.0)
    div_ax.axis("off")

    # =========================================================================
    # PANEL C (Bottom Full-Width): Preference-Weighted Shared Decision Tool (BMJ Fig. 7 Style)
    # =========================================================================
    fig.text(0.025, 0.525, "C   Preference-Weighted Shared Clinical Decision-Making Tool: Dynamic Drug Rankings Across Contrasting Surgical Priorities",
             ha="left", va="center", fontsize=11.2, fontweight="bold", color="#0F172A")

    scenarios = [
        {
            "title": "Scenario 1: Inpatient Adenotonsillectomy (High Delirium & Pain Priority)",
            "weights": (85, 95, 45, 70, 75),
            "x_slid": 0.030,
            "x_mat": 0.228,
            "accent": "#5B46E8",
        },
        {
            "title": "Scenario 2: Fast-Track Outpatient Strabismus Surgery (Rapid Awakening, Anti-PONV & Anti-Bradycardia Priority)",
            "weights": (80, 50, 95, 90, 90),
            "x_slid": 0.525,
            "x_mat": 0.723,
            "accent": "#0072B2",
        },
    ]
    dim_names = ["Prevent ED/EA", "Analgesia", "Fast recovery", "Prevent PONV", "Avoid brady/AE"]

    for sc in scenarios:
        # Scenario Subheader
        fig.text(sc["x_slid"], 0.492, sc["title"], ha="left", va="center", fontsize=9.6, fontweight="bold", color=sc["accent"])

        # Left sub-box: BMJ Fig. 7 style Priority Weight Sliders
        ax_sl = fig.add_axes([sc["x_slid"], 0.145, 0.175, 0.320])
        ax_sl.set_xlim(0, 115)
        ax_sl.set_ylim(-0.6, 4.7)
        ax_sl.axis("off")
        ax_sl.text(0, 4.55, "Clinician / parent weights", fontsize=8.5, fontweight="bold", color="#334155")

        for di, (d_lbl, wv) in enumerate(zip(dim_names, sc["weights"])):
            yy = 3.8 - di * 0.92
            ax_sl.text(0, yy + 0.26, d_lbl, ha="left", va="bottom", fontsize=8.2, color="#1E293B", fontweight="bold" if wv >= 85 else "normal")
            ax_sl.text(105, yy + 0.26, f"{wv}%", ha="right", va="bottom", fontsize=8.1, fontweight="bold", color=sc["accent"])
            # Track bar
            ax_sl.plot([0, 100], [yy - 0.04, yy - 0.04], color="#E2E8F0", lw=5.5, solid_capstyle="round", zorder=2)
            ax_sl.plot([0, wv], [yy - 0.04, yy - 0.04], color=sc["accent"], lw=5.5, solid_capstyle="round", zorder=3)
            ax_sl.plot(wv, yy - 0.04, marker="o", ms=7.5, mfc="white", mec=sc["accent"], mew=2.0, zorder=4)

        # Right sub-box: Top 10 Ranked Monotherapies Bubble + Net Utility Matrix (BMJ Fig. 7 style!)
        ranked = compute_sdm_ranking(f3_rows, sc["weights"], use_grade=True)[:10]
        ax_m = fig.add_axes([sc["x_mat"] + 0.070, 0.090, 0.180, 0.365])
        n_top = len(ranked)
        ax_m.set_xlim(-0.5, 5.7)
        ax_m.set_ylim(-0.6, n_top - 0.4)

        for xi in range(5):
            ax_m.axvline(xi, color="#EEF2F6", lw=0.85, zorder=1)
        for yi in range(n_top):
            ax_m.axhline(yi, color="#F1F5F9", lw=0.85, zorder=1)

        max_net = max(0.01, max(it["net"] for it in ranked))
        ylbls = []
        for r_idx, item in enumerate(reversed(ranked)):
            rank_no = n_top - r_idx
            ylbls.append(f"#{rank_no}  {item['drug']}")
            for di, (sv, sg, kv, grv) in enumerate(item["dims"]):
                draw_bmj_bubble(ax_m, di, r_idx, sg, sv, kv, grv, r_scale=0.85)
            # Net utility bar at x = 4.65..5.45
            bar_w = max(0.04, (max(0.0, item["net"]) / max_net) * 0.72)
            ax_m.barh(r_idx, bar_w, left=4.55, height=0.38, color=sc["accent"], alpha=0.85, zorder=3)
            ax_m.text(4.55 + bar_w + 0.06, r_idx, f"+{item['net']:.2f}", va="center", ha="left", fontsize=7.6, fontweight="bold", color="#1E293B")

        ax_m.set_xticks([0, 1, 2, 3, 4, 5.0])
        ax_m.set_xticklabels(["ED/EA", "Pain", "Speed", "PONV", "Safety", "Net utility"], rotation=25, ha="left", fontsize=8.0, fontweight="bold", color="#1E293B")
        ax_m.xaxis.tick_top()
        ax_m.set_yticks(range(n_top))
        ax_m.set_yticklabels(ylbls, fontsize=8.3, color="#0F172A")
        for tick_lbl, r_idx in zip(ax_m.get_yticklabels(), range(n_top)):
            if n_top - r_idx <= 3:
                tick_lbl.set_fontweight("bold")
        for sp in ("top", "right", "bottom", "left"):
            ax_m.spines[sp].set_color("#CBD5E1")
            ax_m.spines[sp].set_linewidth(0.8)
        ax_m.tick_params(length=0)

    cap_raw = (
        "Figure 5. Overview of the open-access Perioperative Recovery & Evidence Hub (PREH; https://preh-evidence.org) and preference-weighted shared decision-making tool. "
        "(A) Database explorer summarizing the most studied monotherapies and distribution of AMSTAR-2 quality (n = 73 reviews) and algorithmic GRADE certainty (n = 1,149 estimates). "
        "(B) Multi-outcome intervention synopsis comparing 8 core monotherapies across 11 efficacy, analgesia, recovery, and adverse-event endpoints versus placebo. "
        "(C) Point-of-care preference-weighted decision support tool illustrating how customizing outcome priority weights shifts individualized monotherapy rankings between painful "
        "inpatient adenotonsillectomy (Scenario 1: parecoxib, esketamine, and dexmedetomidine lead) and fast-track outpatient strabismus surgery (Scenario 2: remimazolam and esketamine rise "
        "when rapid awakening, anti-PONV, and avoidance of bradycardia are prioritized)."
    )
    fig.text(0.025, 0.010, textwrap.fill(cap_raw, width=235), ha="left", va="bottom", fontsize=8.8, fontweight="bold", color="#0F172A", linespacing=1.32)

    fig.savefig(OUT_SVG, format="svg", bbox_inches="tight", pad_inches=0.16, facecolor="white")
    fig.savefig(OUT_PDF, format="pdf", bbox_inches="tight", pad_inches=0.16, facecolor="white")
    fig.savefig(OUT_PNG, format="png", dpi=600, bbox_inches="tight", pad_inches=0.16, facecolor="white")
    plt.close(fig)
    print(f"Saved New Figure 5 (A, B, C):\n  - {OUT_SVG}\n  - {OUT_PDF}\n  - {OUT_PNG}")


if __name__ == "__main__":
    main()
