#!/usr/bin/env python3
"""
Generate Publication-Ready Radial Hierarchical Evidence Map (True Li et al. 2026 Fig. 3 Style)
for the 73-paper Pediatric Emergence Delirium / Agitation (ED/EA) Umbrella Review.

Refinements in this edition:
  1. Strict True-Circle Outer Rim (Zero 12-o'clock / 6-o'clock spikes!):
     - All 86 outer outcome icons lie strictly on one smooth circular contour (radius R_CIRCLE),
       with vertical y clamped inside the circle rim so top & bottom clusters curve smoothly
       into a true round circle instead of poking up/down.
     - Outside-in angular alignment: Ring-3 (+/×/−) badges and Ring-2 drug circles align directly
       with the final circular angles of their leaves so every fan is short, radial, and symmetric.
  2. Larger, High-Legibility Typography across all 4 rings, legend, and notes.
  3. Explicit Vector Polygon/Circle Patches for ▲ / ◆ / ● icons (100% visible in every SVG/PDF viewer).
"""

import csv
import math
import os
import re
import textwrap
from collections import defaultdict

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as patches

# ---------------------------------------------------------------------------
# 1. File Paths & Visual Palette
# ---------------------------------------------------------------------------
WORKSPACE = str(Path(__file__).resolve().parent.parent)
INPUT_TSV = os.path.join(WORKSPACE, "Datasets/ped_ed_ea_full_extracted_1149.csv")
OUT_DATA_TSV = os.path.join(WORKSPACE, "fig3_evidence_map_data.tsv")
OUT_DATA_CSV = os.path.join(WORKSPACE, "Datasets/deduplicated_86_multioutcome_map.csv")
OUT_SVG = os.path.join(WORKSPACE, "Fig3_Pediatric_ED_EA_Evidence_Map.svg")
OUT_PDF = os.path.join(WORKSPACE, "Fig3_Pediatric_ED_EA_Evidence_Map.pdf")
OUT_PNG = os.path.join(WORKSPACE, "Fig3_Pediatric_ED_EA_Evidence_Map.png")

EXCLUDE_DRUGS = {
    "alpha-2 agonists (dexmedetomidine / clonidine)",
    "ketamine / s-ketamine",
    "melatonin / ramelteon",
    "antiemetic drug",
    "nsaids (ketorolac / ibuprofen)",
    "5-ht3 antagonists (ondansetron / tropisetron)",
}

CLASS_ORDER = [
    "Opioid analgesics",          # Top-right (4 drugs, 20 leaves)
    "NMDA antagonists & MgSO4",   # Right (3 drugs, 19 leaves)
    "α2-Adrenoceptor agonists",   # Bottom-right (2 drugs, 15 leaves)
    "GABAergic sedatives",        # Bottom-left (3 drugs, 19 leaves)
    "Non-opioid adjuncts",        # Left (3 drugs, 10 leaves)
    "Combination regimens",       # Top-left (2 subgroup circles, 3 leaves)
]

CLASS_DISPLAY = {
    "α2-Adrenoceptor agonists": r"$\mathbf{\alpha_2}$-Adrenoceptor" + "\nagonists",
    "Opioid analgesics": "Opioid\nanalgesics",
    "NMDA antagonists & MgSO4": "NMDA\nantagonists\n& " + r"$\mathbf{MgSO_4}$",
    "GABAergic sedatives": "GABAergic\nsedatives",
    "Non-opioid adjuncts": "Non-opioid\nadjuncts",
    "Combination regimens": "Combination\nregimens",
}

CLASS_COLORS = {
    "Opioid analgesics": {
        "cat_fill": "#FBF0B9",
        "sub_fill": "#F9E596",
        "sig_fill": "#F5D76E",
        "icon": "#C58B16",
    },
    "NMDA antagonists & MgSO4": {
        "cat_fill": "#CBE8C8",
        "sub_fill": "#B8DFB4",
        "sig_fill": "#9BD396",
        "icon": "#388E3C",
    },
    "α2-Adrenoceptor agonists": {
        "cat_fill": "#BCE0EE",
        "sub_fill": "#A2D2E6",
        "sig_fill": "#7EC1DC",
        "icon": "#1E7898",
    },
    "GABAergic sedatives": {
        "cat_fill": "#F8CFC4",
        "sub_fill": "#F4B9A9",
        "sig_fill": "#EEA08C",
        "icon": "#C94A32",
    },
    "Non-opioid adjuncts": {
        "cat_fill": "#DFD0F0",
        "sub_fill": "#D0BBE8",
        "sig_fill": "#BEA1DF",
        "icon": "#6B429C",
    },
    "Combination regimens": {
        "cat_fill": "#F5D0DE",
        "sub_fill": "#EEB8CD",
        "sig_fill": "#E59BB8",
        "icon": "#B5386B",
    },
}

TIER_MARKER = {
    "Primary": ("triangle", "Primary: ED/EA & scales"),
    "Secondary": ("diamond", "Secondary: Pain & rescue"),
    "Safety": ("circle", "Safety & recovery: AEs"),
}

DRUG_NORM = {
    "dexmedetomidine": ("Dexmedetomidine", "α2-Adrenoceptor agonists"),
    "clonidine": ("Clonidine", "α2-Adrenoceptor agonists"),
    "fentanyl": ("Fentanyl", "Opioid analgesics"),
    "remifentanil": ("Remifentanil", "Opioid analgesics"),
    "sufentanil": ("Sufentanil", "Opioid analgesics"),
    "alfentanil": ("Alfentanil", "Opioid analgesics"),
    "nalbuphine": ("Nalbuphine", "Opioid analgesics"),
    "dezocine": ("Dezocine", "Opioid analgesics"),
    "ketamine": ("Ketamine", "NMDA antagonists & MgSO4"),
    "esketamine": ("Esketamine", "NMDA antagonists & MgSO4"),
    "magnesium": ("Magnesium sulfate", "NMDA antagonists & MgSO4"),
    "magnesium sulfate": ("Magnesium sulfate", "NMDA antagonists & MgSO4"),
    "magnesium sulphate": ("Magnesium sulfate", "NMDA antagonists & MgSO4"),
    "dextromethorphan": ("Dextromethorphan", "NMDA antagonists & MgSO4"),
    "propofol": ("Propofol", "GABAergic sedatives"),
    "midazolam": ("Midazolam", "GABAergic sedatives"),
    "remimazolam": ("Remimazolam", "GABAergic sedatives"),
    "melatonin": ("Melatonin", "Non-opioid adjuncts"),
    "melatonin 0.1 mg/kg": ("Melatonin", "Non-opioid adjuncts"),
    "ramelteon": ("Ramelteon", "Non-opioid adjuncts"),
    "gabapentin": ("Gabapentin", "Non-opioid adjuncts"),
    "parecoxib": ("Parecoxib", "Non-opioid adjuncts"),
    "lidocaine": ("Lidocaine", "Non-opioid adjuncts"),
    "tropisetron": ("Tropisetron", "Non-opioid adjuncts"),
    "dexmedetomidine + midazolam": ("Dex-based combinations", "Combination regimens"),
    "dexmedetomidine + ketamine": ("Dex-based combinations", "Combination regimens"),
    "dexmedetomidine + antiemetic": ("Dex-based combinations", "Combination regimens"),
    "fentanyl + midazolam": ("Opioid / Propofol combinations", "Combination regimens"),
    "fentanyl + antiemetic": ("Opioid / Propofol combinations", "Combination regimens"),
    "propofol + midazolam": ("Opioid / Propofol combinations", "Combination regimens"),
    "remifentanil + alfentanil": ("Opioid / Propofol combinations", "Combination regimens"),
}

DRUG_DISPLAY = {
    "Dexmedetomidine": "Dexmedeto-\nmidine",
    "Magnesium sulfate": "Magnesium\nsulfate",
    "Remifentanil": "Remi-\nfentanil",
    "Remimazolam": "Remi-\nmazolam",
    "Dex-based combinations": "Dex-based\ncombos",
    "Opioid / Propofol combinations": "Opioid /\nPropofol\ncombos",
}

OUTCOME_MAP = {
    "ED, incidence": ("Primary", "ED/EA incidence"),
    "EA, incidence": ("Primary", "ED/EA incidence"),
    "EA/ED, incidence": ("Primary", "ED/EA incidence"),
    "ED/EA, incidence": ("Primary", "ED/EA incidence"),
    "PAED score": ("Primary", "ED/EA severity (PAED)"),
    "ED severity, score": ("Primary", "ED/EA severity (PAED)"),
    "EA severity, score": ("Primary", "ED/EA severity (PAED)"),
    "EA/ED severity, score": ("Primary", "ED/EA severity (PAED)"),
    "ED/EA severity, score": ("Primary", "ED/EA severity (PAED)"),
    "Severe EA, incidence": ("Primary", "Severe ED/EA"),
    "AE, Rescue analgesia": ("Secondary", "Rescue analgesia"),
    "AE, Pain score": ("Secondary", "Postoperative pain"),
    "Pain score": ("Secondary", "Postoperative pain"),
    "AE, Pain incidence": ("Secondary", "Postoperative pain"),
    "AE, Pain score (2h)": ("Secondary", "Postoperative pain"),
    "AE, PONV": ("Safety", "PONV"),
    "AE, PACU stay, increase": ("Safety", "PACU stay"),
    "AE, Extubation time, increase": ("Safety", "Extubation time"),
    "AE, Emergence time, increase": ("Safety", "Emergence time"),
    "AE, Laryngospasm": ("Safety", "Laryngospasm"),
    "AE, Bradycardia": ("Safety", "Bradycardia"),
}

OUTCOME_SORT = {
    "ED/EA incidence": 1,
    "Severe ED/EA": 2,
    "ED/EA severity (PAED)": 3,
    "Postoperative pain": 4,
    "Rescue analgesia": 5,
    "PONV": 6,
    "Laryngospasm": 7,
    "Bradycardia": 8,
    "Extubation time": 9,
    "Emergence time": 10,
    "PACU stay": 11,
}

AMSTAR_RANK = {"High": 3, "Moderate": 2, "Low": 1, "Critically Low": 0}


# ---------------------------------------------------------------------------
# 2. Data Loading & Deduplication
# ---------------------------------------------------------------------------
def is_placebo(c):
    cl = c.strip().lower()
    return (
        cl in ("placebo", "placebo (normal saline)", "placebo / saline", "normal saline", "saline")
        or cl.startswith("placebo")
    )


def is_overall(sg):
    s = sg.strip()
    return (
        s.startswith("Overall")
        or s.startswith("Comparator: Placebo")
        or s.startswith("Comparator (Pure Add-on vs Placebo)")
        or s.startswith("Comparison 2.1.")
    )


def parse_es(s):
    m = re.match(r"^(eSMD|MD|SMD)\s*=\s*([-\d.]+)\s*\[([-\d.]+),\s*([-\d.]+)\]", s.strip())
    if not m:
        return None
    metric, val, lo, hi = m.group(1), float(m.group(2)), float(m.group(3)), float(m.group(4))
    if metric == "MD":
        sig = "+" if hi < 0 else ("-" if lo > 0 else "ns")
    else:
        sig = "+" if lo > 0 else ("-" if hi < 0 else "ns")
    return metric, val, lo, hi, sig


def get_year(paper):
    m = re.search(r"(19|20)\d{2}", paper)
    return int(m.group(0)) if m else 0


def get_k_direct(r):
    v = str(r.get("n_studies_direct", "")).strip()
    m = re.search(r"\d+", v)
    return int(m.group(0)) if m else int(r["n_studies"])


def is_nma(r):
    return "(NMA)" in r["paper_app"] or "NMA" in r["design_app"]


def build_dataset():
    with open(INPUT_TSV, "r", encoding="utf-8") as f:
        rows = list(csv.DictReader(f, delimiter="\t"))

    mono_groups = defaultdict(list)
    combo_groups = defaultdict(list)

    for r in rows:
        if not is_placebo(r["comparison_app"]) or not is_overall(r["subgroup_category"]):
            continue
        if int(r["n_studies"]) < 2:
            continue
        dl = r["Intervention_app"].strip().lower()
        if dl in EXCLUDE_DRUGS or dl not in DRUG_NORM:
            continue
        out_raw = r["Outcome_acro_app"].strip()
        if out_raw not in OUTCOME_MAP:
            continue
        parsed = parse_es(r["effect_size_app"])
        if not parsed:
            continue
        drug, dclass = DRUG_NORM[dl]
        tier, out_clean = OUTCOME_MAP[out_raw]
        if dclass == "Combination regimens":
            combo_groups[(dclass, drug, parsed[4], tier, out_clean)].append((r, parsed, dl))
        else:
            mono_groups[(dclass, drug, tier, out_clean)].append((r, parsed, dl))

    temp_mono = defaultdict(list)
    for (dclass, drug, tier, out_clean), items in mono_groups.items():
        items_sorted = sorted(
            items,
            key=lambda x: (
                1 if x[1][0] == "eSMD" else 0,
                1 if is_nma(x[0]) else 0,
                int(x[0]["n_studies"]),
                get_k_direct(x[0]),
                AMSTAR_RANK.get(x[0]["AMSTAR_app"], 0),
                get_year(x[0]["paper_app"]),
            ),
            reverse=True,
        )
        r_best, (metric, val, lo, hi, sig), raw_name = items_sorted[0]
        k = int(r_best["n_studies"])
        temp_mono[drug].append({
            "drug_class": dclass,
            "drug": drug,
            "drug_clean": drug,
            "specific_regimen_note": raw_name,
            "outcome_tier": tier,
            "outcome": out_clean,
            "metric": metric,
            "es_value": val,
            "ci_low": lo,
            "ci_high": hi,
            "effect_size_str": f"{metric} = {val:.3f} [{lo:.3f}, {hi:.3f}]",
            "significance": sig,
            "n_studies": k,
            "n_studies_direct": get_k_direct(r_best),
            "design": "NMA" if is_nma(r_best) else "MA",
            "AMSTAR": r_best["AMSTAR_app"],
            "GRADE": r_best["GRADE_app"],
            "source_paper": r_best["paper_app"],
            "n_duplicate_candidates": len(items),
            "eligible_greatest": (metric == "eSMD" and sig == "+" and k >= 3),
            "is_overall_greatest": False,
            "is_class_greatest": False,
            "is_tier_greatest": False,
            "is_suboutcome_star": False,
        })

    records = []
    for drug, drecs in temp_mono.items():
        if len(drecs) >= 2:
            records.extend(drecs)

    for (dclass, drug, sig_dir, tier, out_clean), items in combo_groups.items():
        items_sorted = sorted(items, key=lambda x: x[1][1], reverse=True)
        r_best, (metric, val, lo, hi, sig), raw_name = items_sorted[0]
        k = int(r_best["n_studies"])
        constituent_names = ", ".join(sorted(set(x[2] for x in items)))
        records.append({
            "drug_class": dclass,
            "drug": drug,
            "drug_clean": drug,
            "specific_regimen_note": f"Best: {raw_name} (pooled group: {constituent_names})",
            "outcome_tier": tier,
            "outcome": out_clean,
            "metric": metric,
            "es_value": val,
            "ci_low": lo,
            "ci_high": hi,
            "effect_size_str": f"{metric} = {val:.3f} [{lo:.3f}, {hi:.3f}]",
            "significance": sig,
            "n_studies": k,
            "n_studies_direct": get_k_direct(r_best),
            "design": "NMA" if is_nma(r_best) else "MA",
            "AMSTAR": r_best["AMSTAR_app"],
            "GRADE": r_best["GRADE_app"],
            "source_paper": r_best["paper_app"],
            "n_duplicate_candidates": len(items),
            "eligible_greatest": (metric == "eSMD" and sig == "+" and k >= 3),
            "is_overall_greatest": False,
            "is_class_greatest": False,
            "is_tier_greatest": False,
            "is_suboutcome_star": False,
        })

    elig = [rec for rec in records if rec["eligible_greatest"]]
    elig_primary = [rec for rec in elig if rec["outcome_tier"] == "Primary"]

    overall_winner = max(elig_primary, key=lambda x: x["es_value"])
    overall_winner["is_overall_greatest"] = True

    for cls in CLASS_ORDER:
        sub = [rec for rec in elig if rec["drug_class"] == cls]
        if sub:
            max(sub, key=lambda x: x["es_value"])["is_class_greatest"] = True

    for tier in ("Primary", "Secondary", "Safety"):
        sub = [rec for rec in elig if rec["outcome_tier"] == tier]
        if sub:
            max(sub, key=lambda x: x["es_value"])["is_tier_greatest"] = True

    by_drug = defaultdict(list)
    for rec in records:
        by_drug[rec["drug"]].append(rec)

    for drug, drecs in by_drug.items():
        pos_elig = [rec for rec in drecs if rec["eligible_greatest"]]
        if len(pos_elig) >= 2:
            max(pos_elig, key=lambda x: x["es_value"])["is_suboutcome_star"] = True
        for rec in drecs:
            if rec["is_overall_greatest"] or rec["is_class_greatest"] or rec["is_tier_greatest"]:
                rec["is_suboutcome_star"] = True

    records.sort(
        key=lambda x: (
            CLASS_ORDER.index(x["drug_class"]),
            x["drug_clean"],
            {"+": 0, "ns": 1, "-": 2}[x["significance"]],
            OUTCOME_SORT.get(x["outcome"], 99),
        )
    )
    return records


def export_tables(records):
    fields = [
        "drug_class", "drug_clean", "specific_regimen_note", "outcome_tier", "outcome",
        "effect_size_str", "metric", "es_value", "ci_low", "ci_high",
        "significance", "n_studies", "n_studies_direct", "design",
        "AMSTAR", "GRADE", "source_paper", "n_duplicate_candidates",
        "eligible_greatest", "is_overall_greatest", "is_class_greatest",
        "is_tier_greatest", "is_suboutcome_star",
    ]
    for path, delim in ((OUT_DATA_TSV, "\t"), (OUT_DATA_CSV, ",")):
        with open(path, "w", encoding="utf-8", newline="") as f:
            w = csv.DictWriter(f, fieldnames=fields, delimiter=delim, extrasaction="ignore")
            w.writeheader()
            w.writerows(records)
    print(f"Exported {len(records)} rows to {OUT_DATA_TSV} and {OUT_DATA_CSV}")


# ---------------------------------------------------------------------------
# 3. Explicit Vector Shape Helper (100% Viewer-Safe SVG/PDF Patches!)
# ---------------------------------------------------------------------------
def pol2cart(r, theta):
    return r * math.cos(theta), r * math.sin(theta)


def draw_outcome_icon(ax, x, y, shape_type, color, size=0.17, zorder=8):
    """Draw explicit Polygon / Circle vector patches so SVG/PDF viewers ALWAYS render icons."""
    if shape_type == "triangle":
        # Upright equilateral-like triangle
        h = size * 1.18
        w = size * 1.10
        pts = [(x, y + h), (x - w, y - h * 0.72), (x + w, y - h * 0.72)]
        p = patches.Polygon(pts, closed=True, facecolor=color, edgecolor="none", zorder=zorder)
        ax.add_patch(p)
    elif shape_type == "diamond":
        r = size * 1.12
        pts = [(x, y + r), (x - r * 0.88, y), (x, y - r), (x + r * 0.88, y)]
        p = patches.Polygon(pts, closed=True, facecolor=color, edgecolor="none", zorder=zorder)
        ax.add_patch(p)
    else:
        c = patches.Circle((x, y), size * 0.90, facecolor=color, edgecolor="none", zorder=zorder)
        ax.add_patch(c)


# ---------------------------------------------------------------------------
# 4. True-Circle Outside-In Layout & High-Legibility Rendering
# ---------------------------------------------------------------------------
def plot_evidence_map(records):
    plt.rcParams["font.family"] = "sans-serif"
    plt.rcParams["font.sans-serif"] = ["Arial", "Helvetica", "DejaVu Sans"]
    plt.rcParams["mathtext.fontset"] = "dejavusans"
    plt.rcParams["svg.fonttype"] = "none"
    plt.rcParams["pdf.fonttype"] = 42

    by_class = defaultdict(list)
    for rec in records:
        by_class[rec["drug_class"]].append(rec)

    tree = []
    for cls in CLASS_ORDER:
        crecs = by_class[cls]
        by_drug = defaultdict(list)
        for r in crecs:
            by_drug[r["drug"]].append(r)

        drugs_sorted = sorted(by_drug.keys(), key=lambda d: (-len(by_drug[d]), d))
        if len(drugs_sorted) >= 3:
            left, right = [], []
            center = drugs_sorted[0]
            for idx, d in enumerate(drugs_sorted[1:], start=1):
                if idx % 2 == 1:
                    left.append(d)
                else:
                    right.append(d)
            drugs_sorted = list(reversed(left)) + [center] + right

        drug_nodes = []
        for drug in drugs_sorted:
            drecs = by_drug[drug]
            sig_groups = []
            for sig in ("+", "ns", "-"):
                srecs = [r for r in drecs if r["significance"] == sig]
                if srecs:
                    srecs.sort(
                        key=lambda r: (
                            {"Primary": 0, "Secondary": 1, "Safety": 2}[r["outcome_tier"]],
                            OUTCOME_SORT.get(r["outcome"], 99),
                        )
                    )
                    sig_groups.append({"sig": sig, "records": srecs})
            drug_nodes.append({
                "drug": drug,
                "class": cls,
                "sig_groups": sig_groups,
                "records": drecs,
                "is_overall": any(r["is_overall_greatest"] for r in drecs),
                "is_class": any(r["is_class_greatest"] for r in drecs),
                "is_tier": any(r["is_tier_greatest"] for r in drecs),
            })
        tree.append({
            "class": cls,
            "drugs": drug_nodes,
            "n_drugs": len(drug_nodes),
            "n_leaves": len(crecs),
        })

    # -----------------------------------------------------------------------
    # Step A: Proportional 360° Angular Slots
    # -----------------------------------------------------------------------
    SIG_GAP = 0.30
    DRUG_GAP = 0.95
    CLASS_GAP = 2.25

    cursor = 0.0
    for cnode in tree:
        c_start = cursor
        for di, dnode in enumerate(cnode["drugs"]):
            n_rec = len(dnode["records"])
            extra_pad = 0.95 if n_rec == 1 else (0.65 if n_rec == 2 else 0.12)
            cursor += extra_pad
            d_start = cursor
            for si, sgrp in enumerate(dnode["sig_groups"]):
                s_start = cursor
                for rec in sgrp["records"]:
                    rec["_slot"] = cursor + 0.5
                    cursor += 1.0
                sgrp["_slot"] = (s_start + cursor) * 0.5
                if si < len(dnode["sig_groups"]) - 1:
                    cursor += SIG_GAP
            d_end = cursor
            dnode["_slot"] = (d_start + d_end) * 0.5
            cursor += extra_pad
            if di < len(cnode["drugs"]) - 1:
                cursor += DRUG_GAP
        c_end = cursor
        cnode["_slot"] = (c_start + c_end) * 0.5
        cursor += CLASS_GAP

    total_slots = cursor
    # Rotate START_DEG to 108° so Right semicircle = ~43 leaves and Left semicircle = ~43 leaves!
    # That guarantees 2*Y_MAX >> N_side * DY_MIN on BOTH sides -> 100% smooth true circle at 12 & 6 o'clock!
    START_DEG = 108.0

    def slot_to_rad(s):
        return math.radians(START_DEG - (s / total_slots) * 360.0)

    # -----------------------------------------------------------------------
    # Step B: Radii Scaled for Larger Circles & Larger Crisp Typography
    # ALL 86 OUTER ICONS LIE ON ONE TRUE CIRCLE OF RADIUS R_CIRCLE = 9.65!
    # -----------------------------------------------------------------------
    R_CENTER = 1.88
    R_CLASS = 3.78
    R_DRUG = 6.18
    R_SIG = 8.02
    R_CIRCLE = 9.65  # Strict true circular outer contour (zero top/bottom spikes!)

    all_leaves = []
    for cnode in tree:
        for dnode in cnode["drugs"]:
            d_theta_init = slot_to_rad(dnode["_slot"])
            drug_side = 1 if math.cos(d_theta_init) >= 0.0 else -1
            for sgrp in dnode["sig_groups"]:
                for rec in sgrp["records"]:
                    lt = slot_to_rad(rec["_slot"])
                    rec["_theta_init"] = lt
                    rec["_iy_init"] = R_CIRCLE * math.sin(lt)
                    rec["_side"] = drug_side
                    all_leaves.append(rec)

    # -----------------------------------------------------------------------
    # Step C: Constrained True-Circle Vertical Relaxation!
    # Every leaf's y is strictly clamped inside [-Y_MAX, +Y_MAX] (Y_MAX < R_CIRCLE)
    # and x = side * sqrt(R_CIRCLE^2 - y^2), so ALL 86 icons trace ONE EXACT CIRCLE!
    # -----------------------------------------------------------------------
    DY_MIN = 0.405   # Generous spacing for enlarged 10.2 pt horizontal labels!
    Y_MAX = R_CIRCLE - 0.16  # 9.49 -> x_pole >= +/- 1.75 (clean 3.5-unit gap across 12 & 6 o'clock!)

    for side in (+1, -1):
        side_leaves = [r for r in all_leaves if r["_side"] == side]
        if side == +1:
            # Right semicircle: sort strictly from +90° (top) down to -90° (bottom)
            def right_angle_key(r):
                deg = math.degrees(r["_theta_init"]) % 360.0
                if deg > 180.0:
                    deg -= 360.0  # now in (-90, +90]
                return -deg
            side_leaves.sort(key=right_angle_key)
        else:
            # Left semicircle: sort strictly from +90° (top) counter-clockwise to +270° (bottom)
            def left_angle_key(r):
                deg = math.degrees(r["_theta_init"]) % 360.0  # in (90, 270)
                return deg
            side_leaves.sort(key=left_angle_key)

        ys = [max(-Y_MAX, min(Y_MAX, r["_iy_init"])) for r in side_leaves]

        # Symmetric box-constrained relaxation inside [-Y_MAX, +Y_MAX]
        for _ in range(400):
            moved = False
            for i in range(len(ys) - 1):
                gap = ys[i] - ys[i + 1]
                if gap < DY_MIN:
                    push = (DY_MIN - gap) * 0.50
                    ys[i] += push
                    ys[i + 1] -= push
                    moved = True
            # Clamp top & propagate down
            if ys[0] > Y_MAX:
                ys[0] = Y_MAX
                moved = True
                for i in range(len(ys) - 1):
                    if ys[i] - ys[i + 1] < DY_MIN:
                        ys[i + 1] = ys[i] - DY_MIN
            # Clamp bottom & propagate up
            if ys[-1] < -Y_MAX:
                ys[-1] = -Y_MAX
                moved = True
                for i in range(len(ys) - 2, -1, -1):
                    if ys[i] - ys[i + 1] < DY_MIN:
                        ys[i] = ys[i + 1] + DY_MIN
            if not moved:
                break

        # Map each y onto the EXACT circle x^2 + y^2 = R_CIRCLE^2!
        for r, y_new in zip(side_leaves, ys):
            y_clamped = max(-Y_MAX, min(Y_MAX, y_new))
            x_circ = side * math.sqrt(R_CIRCLE ** 2 - y_clamped ** 2)
            r["_ix"] = x_circ
            r["_iy"] = y_clamped
            r["_theta_final"] = math.atan2(y_clamped, x_circ)

    # -----------------------------------------------------------------------
    # Step D: Outside-In Alignment of Ring 3 (+/×/−), Ring 2 (Drug), Ring 1 (Class)
    # Align badges & drugs directly with the final circular angles of their leaves!
    # -----------------------------------------------------------------------
    all_sigs = []
    all_drugs = []
    for cnode in tree:
        d_thetas = []
        for di, dnode in enumerate(cnode["drugs"]):
            s_thetas = []
            for sgrp in dnode["sig_groups"]:
                ts = [rec["_theta_final"] for rec in sgrp["records"]]
                st = math.atan2(sum(math.sin(t) for t in ts), sum(math.cos(t) for t in ts))
                sgrp["_theta"] = st
                s_thetas.append(st)
                all_sigs.append(sgrp)
            all_t = [rec["_theta_final"] for rec in dnode["records"]]
            dt = math.atan2(sum(math.sin(t) for t in all_t), sum(math.cos(t) for t in all_t))
            dnode["_theta"] = dt
            dnode["_r_drug"] = R_DRUG + (0.18 if di % 2 == 0 else -0.14)
            d_thetas.append(dt)
            all_drugs.append(dnode)
        cnode["_theta"] = math.atan2(sum(math.sin(t) for t in d_thetas), sum(math.cos(t) for t in d_thetas))

    # Gentle 2D clearance check on Ring-3 badges & Ring-2 drug circles so none touch
    for _ in range(50):
        for i in range(len(all_sigs)):
            j = (i + 1) % len(all_sigs)
            si_g, sj_g = all_sigs[i], all_sigs[j]
            xi, yi = pol2cart(R_SIG, si_g["_theta"])
            xj, yj = pol2cart(R_SIG, sj_g["_theta"])
            dist = math.hypot(xi - xj, yi - yj)
            if dist < 0.72:
                # Nudge clockwise/counter-clockwise slightly
                si_g["_theta"] += 0.012
                sj_g["_theta"] -= 0.012

    for _ in range(60):
        for i in range(len(all_drugs)):
            j = (i + 1) % len(all_drugs)
            di_d, dj_d = all_drugs[i], all_drugs[j]
            xi, yi = pol2cart(di_d["_r_drug"], di_d["_theta"])
            xj, yj = pol2cart(dj_d["_r_drug"], dj_d["_theta"])
            ri = 0.84 + (0.28 if di_d["is_overall"] else (0.12 if di_d["is_tier"] else 0.0))
            rj = 0.84 + (0.28 if dj_d["is_overall"] else (0.12 if dj_d["is_tier"] else 0.0))
            if math.hypot(xi - xj, yi - yj) < ri + rj + 0.16:
                di_d["_theta"] += 0.014
                dj_d["_theta"] -= 0.014

    # Update Ring-1 class centers after minor drug nudges
    for cnode in tree:
        dts = [d["_theta"] for d in cnode["drugs"]]
        cnode["_theta"] = math.atan2(sum(math.sin(t) for t in dts), sum(math.cos(t) for t in dts))

    # -----------------------------------------------------------------------
    # Step E: Render Compact Canvas with Enlarged Crisp Fonts!
    # -----------------------------------------------------------------------
    fig = plt.figure(figsize=(17.2, 15.6), dpi=300, facecolor="white")
    ax = fig.add_axes([0.02, 0.080, 0.96, 0.880])
    ax.set_aspect("equal")
    ax.axis("off")

    CX0, CY0 = 1.55, -0.48
    ax.set_xlim(-14.2, 16.0)
    ax.set_ylim(-11.2, 11.7)

    STEM_COLOR = "#94A3B8"

    for cnode in tree:
        cls = cnode["class"]
        col = CLASS_COLORS[cls]
        c_theta = cnode["_theta"]
        cx, cy = pol2cart(R_CLASS, c_theta)
        cx += CX0
        cy += CY0

        # 1) Center -> Ring 1 stem
        ax.plot([CX0, cx], [CY0, cy], color=STEM_COLOR, lw=1.3, solid_capstyle="round", zorder=1)

        r_cat = 1.35 if cnode["n_leaves"] >= 18 else (1.25 if cnode["n_leaves"] >= 12 else 1.15)
        c_circ = patches.Circle((cx, cy), r_cat, facecolor=col["cat_fill"], edgecolor="none", zorder=5)
        ax.add_patch(c_circ)
        ax.text(
            cx, cy, CLASS_DISPLAY[cls],
            ha="center", va="center",
            fontsize=11.2 if r_cat >= 1.25 else 10.5,
            fontweight="bold", color="#0F172A",
            linespacing=1.12, zorder=6,
        )

        for dnode in cnode["drugs"]:
            d_theta = dnode["_theta"]
            dx, dy = pol2cart(dnode["_r_drug"], d_theta)
            dx += CX0
            dy += CY0

            # 2) Ring 1 -> Ring 2 stem
            ax.plot([cx, dx], [cy, dy], color=STEM_COLOR, lw=1.1, solid_capstyle="round", zorder=2)

            n_dl = len(dnode["records"])
            r_drug_node = 0.86 if n_dl >= 6 else (0.80 if n_dl >= 3 else 0.78)

            # Powder-blue outer halo (Overall Primary ED/EA winner: Esketamine!)
            if dnode["is_overall"]:
                halo = patches.Circle(
                    (dx, dy), r_drug_node + 0.30,
                    facecolor="#89CFF0", edgecolor="none", alpha=0.68, zorder=4
                )
                ax.add_patch(halo)

            # Solid dark outer ring (Outcome Domain winner)
            if dnode["is_tier"]:
                t_ring = patches.Circle(
                    (dx, dy), r_drug_node + 0.12,
                    facecolor="none", edgecolor="#0F172A", lw=2.0, zorder=5
                )
                ax.add_patch(t_ring)

            # Main drug circle (dashed border if Drug Class winner)
            if dnode["is_class"]:
                d_circ = patches.Circle(
                    (dx, dy), r_drug_node,
                    facecolor=col["sub_fill"], edgecolor="#0F172A", lw=2.0, ls=(0, (3.0, 1.8)), zorder=6
                )
            else:
                d_circ = patches.Circle(
                    (dx, dy), r_drug_node,
                    facecolor=col["sub_fill"], edgecolor="none", zorder=6
                )
            ax.add_patch(d_circ)

            d_label = DRUG_DISPLAY.get(dnode["drug"], dnode["drug"])
            fs_d = 8.9 if len(d_label) > 16 else (9.5 if "\n" in d_label else 9.9)
            ax.text(
                dx, dy, d_label,
                ha="center", va="center",
                fontsize=fs_d,
                fontweight="bold" if (dnode["is_overall"] or dnode["is_class"] or dnode["is_tier"]) else "normal",
                color="#0F172A",
                linespacing=1.04, zorder=7,
            )

            # 3) Ring 2 -> Ring 3 (+ / × / −) + short radial fan to True-Circle Ring 4
            for sgrp in dnode["sig_groups"]:
                sig = sgrp["sig"]
                sx, sy = pol2cart(R_SIG, sgrp["_theta"])
                sx += CX0
                sy += CY0

                ax.plot([dx, sx], [dy, sy], color=STEM_COLOR, lw=1.0, solid_capstyle="round", zorder=2)

                r_badge = 0.33
                if sig == "+":
                    badge = patches.Circle((sx, sy), r_badge, facecolor=col["sig_fill"], edgecolor="none", zorder=7)
                    ax.add_patch(badge)
                    ax.text(sx, sy, "+", ha="center", va="center", fontsize=12.6, fontweight="bold", color="#0F172A", zorder=8)
                elif sig == "-":
                    badge = patches.Circle((sx, sy), r_badge, facecolor="#FADBD8", edgecolor="#C0392B", lw=1.5, zorder=7)
                    ax.add_patch(badge)
                    ax.text(sx, sy + 0.01, "−", ha="center", va="center", fontsize=13.0, fontweight="bold", color="#922B21", zorder=8)
                else:
                    badge = patches.Circle((sx, sy), r_badge, facecolor="#EAEEF3", edgecolor="none", zorder=7)
                    ax.add_patch(badge)
                    ax.text(sx, sy + 0.01, "×", ha="center", va="center", fontsize=11.8, fontweight="bold", color="#334155", zorder=8)

                for rec in sgrp["records"]:
                    ix = rec["_ix"] + CX0
                    iy = rec["_iy"] + CY0
                    side = rec["_side"]

                    ax.plot([sx, ix], [sy, iy], color=STEM_COLOR, lw=0.90, solid_capstyle="round", zorder=2)

                    shape_type, _ = TIER_MARKER[rec["outcome_tier"]]
                    icon_col = "#B91C1C" if sig == "-" else col["icon"]
                    draw_outcome_icon(ax, ix, iy, shape_type, icon_col, size=0.16, zorder=8)

                    star = "*" if rec["is_suboutcome_star"] else ""
                    lbl = f"{rec['outcome']}{star}"
                    is_bold_lbl = rec["is_overall_greatest"] or rec["is_class_greatest"] or rec["is_tier_greatest"]
                    txt_col = "#991B1B" if sig == "-" else "#0F172A"

                    lx = ix + (0.30 if side > 0 else -0.30)
                    ha = "left" if side > 0 else "right"
                    ax.text(
                        lx, iy, lbl,
                        rotation=0,
                        ha=ha, va="center",
                        fontsize=10.5 if is_bold_lbl else 10.1,
                        fontweight="bold" if is_bold_lbl else "normal",
                        color=txt_col,
                        zorder=9,
                    )

    # Center Hub Circle (Enlarged & Bold)
    hub = patches.Circle((CX0, CY0), R_CENTER, facecolor="#BBD2EC", edgecolor="none", zorder=7)
    ax.add_patch(hub)
    ax.text(
        CX0, CY0 + 0.05,
        "Pharmacological\nprevention\nintervention",
        ha="center", va="center",
        fontsize=14.2, fontweight="bold", color="#0F172A",
        linespacing=1.16, zorder=8,
    )

    # -----------------------------------------------------------------------
    # Step F: Borderless Top-Left Legend with Enlarged Crisp Typography & Explicit Vector Icons
    # -----------------------------------------------------------------------
    lax = fig.add_axes([0.018, 0.595, 0.315, 0.355])
    lax.set_aspect("equal")
    lax.set_xlim(0, 12.2)
    lax.set_ylim(0, 13.4)
    lax.axis("off")

    lax.text(1.20, 12.55, "Drug\nclass", ha="center", va="center", fontsize=9.8, fontweight="bold", color="#0F172A")
    lax.text(3.65, 12.55, "Specific\nagent", ha="center", va="center", fontsize=9.8, fontweight="bold", color="#0F172A")
    lax.text(6.45, 12.55, "Outcome", ha="center", va="center", fontsize=9.8, fontweight="bold", color="#0F172A")
    lax.text(9.65, 12.55, "Sub-outcome", ha="center", va="center", fontsize=9.8, fontweight="bold", color="#0F172A")

    ys_leg = 11.25
    lax.add_patch(patches.Circle((1.20, ys_leg), 0.56, facecolor="#BCE0EE", edgecolor="none"))
    lax.annotate("", xy=(3.08, ys_leg), xytext=(1.82, ys_leg), arrowprops=dict(arrowstyle="-|>", color="#64748B", lw=1.2))
    lax.add_patch(patches.Circle((3.65, ys_leg), 0.38, facecolor="#A2D2E6", edgecolor="none"))
    lax.annotate("", xy=(5.35, ys_leg), xytext=(4.10, ys_leg), arrowprops=dict(arrowstyle="-|>", color="#64748B", lw=1.2))
    draw_outcome_icon(lax, 5.72, ys_leg, "triangle", "#5B8DB8", size=0.22)
    draw_outcome_icon(lax, 6.38, ys_leg, "diamond", "#5B8DB8", size=0.22)
    draw_outcome_icon(lax, 7.02, ys_leg, "circle", "#5B8DB8", size=0.22)
    lax.annotate("", xy=(8.25, ys_leg), xytext=(7.35, ys_leg), arrowprops=dict(arrowstyle="-|>", color="#64748B", lw=1.2))
    lax.text(8.42, ys_leg, "Specific type", ha="left", va="center", fontsize=9.5, color="#0F172A")

    y = 9.85
    for key in ("Primary", "Secondary", "Safety"):
        sh, lbl = TIER_MARKER[key]
        draw_outcome_icon(lax, 0.72, y, sh, "#5B8DB8", size=0.23)
        lax.text(1.45, y, lbl, va="center", fontsize=9.8, fontweight="bold", color="#0F172A")
        y -= 0.88

    lax.add_patch(patches.Circle((0.72, y), 0.28, facecolor="#EAEEF3", edgecolor="none"))
    lax.text(0.72, y + 0.01, "×", ha="center", va="center", fontsize=10.5, fontweight="bold", color="#334155")
    lax.text(1.45, y, "No significant effect", va="center", fontsize=9.8, fontweight="bold", color="#0F172A")
    y -= 0.88

    lax.add_patch(patches.Circle((0.72, y), 0.28, facecolor="#A2D2E6", edgecolor="none"))
    lax.text(0.72, y, "+", ha="center", va="center", fontsize=11.0, fontweight="bold", color="#0F172A")
    lax.text(1.45, y, "Significant beneficial effect", va="center", fontsize=9.8, fontweight="bold", color="#0F172A")
    y -= 0.88

    lax.add_patch(patches.Circle((0.72, y), 0.28, facecolor="#FADBD8", edgecolor="#C0392B", lw=1.3))
    lax.text(0.72, y + 0.01, "−", ha="center", va="center", fontsize=11.2, fontweight="bold", color="#922B21")
    lax.text(1.45, y, "Significant adverse / delay effect", va="center", fontsize=9.8, fontweight="bold", color="#922B21")
    y -= 0.98

    lax.add_patch(patches.Circle((0.72, y), 0.40, facecolor="#89CFF0", edgecolor="none", alpha=0.68))
    lax.add_patch(patches.Circle((0.72, y), 0.24, facecolor="#E2E8F0", edgecolor="none"))
    lax.text(1.45, y, "Greatest primary ED/EA effect", va="center", fontsize=9.8, fontweight="bold", color="#0F172A")
    y -= 1.08

    lax.add_patch(patches.Circle((0.72, y), 0.31, facecolor="#E2E8F0", edgecolor="#0F172A", lw=1.75, ls=(0, (2.8, 1.6))))
    lax.text(1.45, y, "Greatest effect in each drug\nclass subgroup", va="center", fontsize=9.6, fontweight="bold", color="#0F172A", linespacing=1.12)
    y -= 1.18

    lax.add_patch(patches.Circle((0.72, y), 0.36, facecolor="none", edgecolor="#0F172A", lw=1.75))
    lax.add_patch(patches.Circle((0.72, y), 0.24, facecolor="#E2E8F0", edgecolor="none"))
    lax.text(1.45, y, "Greatest effect in each\noutcome domain", va="center", fontsize=9.6, fontweight="bold", color="#0F172A", linespacing=1.12)

    # -----------------------------------------------------------------------
    # Step G: Bottom Notes & Caption (Larger, Easy-to-Read Font)
    # -----------------------------------------------------------------------
    notes_raw = (
        "Notes: * indicates the greatest statistically significant beneficial effect (unified eSMD, k ≥ 3) among clustered sub-outcomes. "
        "Sector angular areas are proportional to the number of included interventions and evaluated outcomes across 6 pharmacological classes "
        "(15 core multi-outcome monotherapies plus 2 consolidated combination subgroups representing 7 regimens; 86 deduplicated placebo-controlled pairs from 73 MAs/NMAs). "
        "The powder blue-highlighted circle reveals that esketamine exhibited the greatest primary ED/EA effect overall (ED/EA severity [PAED], eSMD = +1.42 [0.75, 2.08], k = 7), "
        "also leading the primary outcome domain and NMDA subgroup. By outcome domain, parecoxib showed the greatest effect in secondary pain/rescue (postoperative pain, eSMD = +3.35 [1.34, 5.36], k = 4) "
        "and clonidine in safety/recovery (PONV, eSMD = +0.76 [0.21, 1.33], k = 20). Within combination regimens, dexmedetomidine + antiemetic showed the largest effect (eSMD = +1.33 [0.65, 1.93]); "
        "6 single-outcome NMA-only monotherapies (k_direct = 1–2) are detailed in the supplementary table."
    )
    notes_wrapped = textwrap.fill(notes_raw, width=168)
    fig.text(
        0.02, 0.036,
        notes_wrapped,
        ha="left", va="bottom", fontsize=10.3, color="#1E293B", linespacing=1.35,
    )
    fig.text(
        0.02, 0.006,
        "Fig. 3  Outcomes and pharmacological prevention interventions of included meta-analyses",
        ha="left", va="bottom", fontsize=12.6, fontweight="bold", color="#0F172A",
    )

    fig.savefig(OUT_SVG, format="svg", bbox_inches="tight", pad_inches=0.16, facecolor="white")
    fig.savefig(OUT_PDF, format="pdf", bbox_inches="tight", pad_inches=0.16, facecolor="white")
    fig.savefig(OUT_PNG, format="png", dpi=600, bbox_inches="tight", pad_inches=0.16, facecolor="white")
    plt.close(fig)
    print(f"Saved True-Circle Large-Font Fig 3:\n  - {OUT_SVG}\n  - {OUT_PDF}\n  - {OUT_PNG}")


if __name__ == "__main__":
    records = build_dataset()
    export_tables(records)
    plot_evidence_map(records)
