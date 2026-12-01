#!/usr/bin/env python3
"""
Generate Merged Publication-Ready Figure 4 (Panels a & b) in Authentic BMJ House Style
(Modeled on De Prisco et al., BMJ 2026;394:e100216, Figs. 5 & 6; US spelling for JAMA Pediatrics):
  - Panel a: Placebo-controlled comparisons across 28 perioperative regimens by mechanism of action (51 cells)
  - Panel b: Direct head-to-head active comparisons (k_direct >= 2 general-anesthesia RCTs; 16 pairs, 26 cells)
  - Perfectly aligned 3-column architectural gridlines across both panels:
      [Emergence delirium, incidence | Emergence agitation, incidence | Delirium/agitation severity (PAED & scales)]
  - Crisp square-cornered frames, inward ticks, pale-red x = 0 null line, cobalt diamond (#0072B2) vs ochre square (#F39C12)

Outputs:
  - ../Fig4_Combined_Placebo_and_Active_BMJ.svg
  - ../Fig4_Combined_Placebo_and_Active_BMJ.pdf
  - ../Fig4_Combined_Placebo_and_Active_BMJ.png (600 DPI)
"""

import os
import textwrap
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

from generate_fig4_matrix_forest import build_matrix, CLASS_HEADER_TEXT, GRADE_ABBR
from generate_fig5_active_head_to_head import build_active_matrix

WORKSPACE = str(Path(__file__).resolve().parent.parent)
OUT_SVG = os.path.join(WORKSPACE, "Fig4_Combined_Placebo_and_Active_BMJ.svg")
OUT_PDF = os.path.join(WORKSPACE, "Fig4_Combined_Placebo_and_Active_BMJ.pdf")
OUT_PNG = os.path.join(WORKSPACE, "Fig4_Combined_Placebo_and_Active_BMJ.png")

COL_TITLES = {
    "ED": "Emergence delirium,\nincidence",
    "EA": "Emergence agitation,\nincidence",
    "PAED": "Delirium / agitation severity,\nPAED & validated scales",
}

BMJ_BLUE = "#0072B2"
BMJ_AMBER = "#F39C12"
BMJ_NULL_RED = "#F08080"
GRID_SOLID = "#CCCCCC"
GRID_DOTTED = "#8C8C8C"
FRAME_GRAY = "#666666"
TXT_BOLD = "#1A1A1A"
TXT_REG = "#333333"
TXT_MUTED = "#666666"


def render_panel_grid(fig, row_stream, matrix, mode, y_ax0, y_axh, l_x0, l_w, col_specs, w_forest, w_stats, x_min, x_max, ticks, show_col_titles=False):
    n_total = len(row_stream)
    y_top = 0.5
    y_bot = -(n_total - 1) - 0.5

    ax_left = fig.add_axes([l_x0, y_ax0, l_w, y_axh])
    ax_left.set_xlim(0.0, 1.0)
    ax_left.set_ylim(y_bot, y_top)
    ax_left.axis("off")

    for idx, (kind, payload) in enumerate(row_stream):
        yy = -float(idx)
        y_row_top = yy + 0.5
        y_row_bot = yy - 0.5
        if kind == "header":
            if idx > 0:
                ax_left.plot([0.0, 1.0], [y_row_top, y_row_top], color="#A6A6A6", lw=0.65, clip_on=False)
            hdr_txt = CLASS_HEADER_TEXT[payload] if mode == "placebo" else payload
            ax_left.text(0.0, yy - 0.04, hdr_txt, ha="left", va="center", fontsize=9.3, fontweight="bold", color=TXT_BOLD)
            ax_left.plot([0.0, 1.0], [y_row_bot, y_row_bot], color=GRID_DOTTED, lw=0.65, ls=(0, (1.8, 1.8)), clip_on=False)
        else:
            _, item_lbl = payload
            ax_left.text(0.045, yy, item_lbl, ha="left", va="center", fontsize=8.9, color=TXT_REG)
            next_is_item = idx < n_total - 1 and row_stream[idx + 1][0] != "header"
            if next_is_item:
                ax_left.plot([0.045, 1.0], [y_row_bot, y_row_bot], color=GRID_SOLID, lw=0.5, clip_on=False)

    ax_left.plot([0.0, 1.0], [y_bot, y_bot], color="#A6A6A6", lw=0.65, clip_on=False)

    for col_key, x0 in col_specs:
        ax_f = fig.add_axes([x0, y_ax0, w_forest, y_axh])
        ax_f.set_xlim(x_min, x_max)
        ax_f.set_ylim(y_bot, y_top)
        ax_f.set_yticks([])

        for sp in ("top", "right", "bottom", "left"):
            ax_f.spines[sp].set_visible(True)
            ax_f.spines[sp].set_color(FRAME_GRAY)
            ax_f.spines[sp].set_linewidth(0.75)

        ax_f.set_xticks(ticks)
        ax_f.set_xticklabels([("0" if abs(t) < 1e-6 else f"{t:.1f}") for t in ticks], fontsize=8.5, color=TXT_REG)
        ax_f.tick_params(axis="x", direction="in", length=4.0, width=0.65, color=FRAME_GRAY, pad=3.5)

        if show_col_titles:
            fig.text(
                x0 + (w_forest + w_stats) * 0.48, y_ax0 + y_axh + 0.014,
                COL_TITLES[col_key],
                ha="center", va="bottom", fontsize=10.4, fontweight="bold", color=TXT_BOLD, linespacing=1.15
            )

        ax_f.plot([0.0, 0.0], [y_bot, y_top], color=BMJ_NULL_RED, lw=0.95, zorder=2)

        ax_s = fig.add_axes([x0 + w_forest, y_ax0, w_stats, y_axh])
        ax_s.set_xlim(0.0, 3.10)
        ax_s.set_ylim(y_bot, y_top)
        ax_s.axis("off")

        ax_s.text(0.95, y_top + 0.24, "eSMD (95% CI)", ha="center", va="bottom", fontsize=8.1, color=TXT_MUTED, clip_on=False)
        ax_s.text(2.08, y_top + 0.24, "eNNT (k)", ha="center", va="bottom", fontsize=8.1, color=TXT_MUTED, clip_on=False)
        ax_s.text(2.76, y_top + 0.24, "GRADE", ha="center", va="bottom", fontsize=8.1, color=TXT_MUTED, clip_on=False)
        ax_s.plot([0.0, 3.06], [y_top, y_top], color=FRAME_GRAY, lw=0.75, clip_on=False)
        ax_s.plot([0.0, 3.06], [y_bot, y_bot], color=FRAME_GRAY, lw=0.75, clip_on=False)

        for idx, (kind, payload) in enumerate(row_stream):
            yy = -float(idx)
            y_row_top = yy + 0.5
            y_row_bot = yy - 0.5

            if kind == "header":
                if idx > 0:
                    ax_f.plot([x_min, x_max], [y_row_top, y_row_top], color="#A6A6A6", lw=0.65, zorder=1)
                    ax_s.plot([0.0, 3.06], [y_row_top, y_row_top], color="#A6A6A6", lw=0.65, zorder=1)
                ax_f.plot([x_min, x_max], [y_row_bot, y_row_bot], color=GRID_DOTTED, lw=0.65, ls=(0, (1.8, 1.8)), zorder=1)
                ax_s.plot([0.0, 3.06], [y_row_bot, y_row_bot], color=GRID_DOTTED, lw=0.65, ls=(0, (1.8, 1.8)), zorder=1)
                continue

            next_is_item = idx < n_total - 1 and row_stream[idx + 1][0] != "header"
            if next_is_item:
                ax_f.plot([x_min, x_max], [y_row_bot, y_row_bot], color=GRID_SOLID, lw=0.5, zorder=1)
                ax_s.plot([0.0, 3.06], [y_row_bot, y_row_bot], color=GRID_SOLID, lw=0.5, zorder=1)

            grp, item_lbl = payload
            cell = matrix.get((grp, item_lbl, col_key))
            if cell is None:
                continue

            val, lo, hi, sig = cell["val"], cell["lo"], cell["hi"], cell["sig"]
            is_best = cell["is_col_greatest"]
            k_disp = cell["k"] if mode == "placebo" else cell["k_dir"]
            metric = cell.get("metric", "eSMD")

            if metric == "MD":
                ax_f.plot(1.10, yy, marker="^", ms=5.4, color=BMJ_BLUE, linestyle="None", zorder=5)
                es_txt = f"MD {val:.2f} ({lo:.2f}, {hi:.2f})"
                fw = "normal"
            else:
                if sig in ("+", "-"):
                    mcol, mk, ms = BMJ_BLUE, "D", 5.5
                else:
                    mcol, mk, ms = BMJ_AMBER, "s", 5.0

                lo_c = max(x_min + 0.04, lo)
                hi_c = min(x_max - 0.04, hi)
                ax_f.plot([lo_c, hi_c], [yy, yy], color=mcol, lw=1.32, solid_capstyle="butt", zorder=4)
                if hi > x_max - 0.04:
                    ax_f.annotate("", xy=(x_max - 0.01, yy), xytext=(x_max - 0.15, yy),
                                  arrowprops=dict(arrowstyle="-|>", color=mcol, lw=1.15), zorder=4)
                if lo < x_min + 0.04:
                    ax_f.annotate("", xy=(x_min + 0.01, yy), xytext=(x_min + 0.15, yy),
                                  arrowprops=dict(arrowstyle="-|>", color=mcol, lw=1.15), zorder=4)
                ax_f.plot(val, yy, marker=mk, ms=ms, color=mcol, linestyle="None", zorder=5)

                star = "*" if is_best else ""
                es_txt = f"{val:.2f} ({lo:.2f} to {hi:.2f}){star}"
                fw = "bold" if (is_best or (mode == "active" and sig in ("+", "-"))) else "normal"

            ax_s.text(0.95, yy, es_txt, ha="center", va="center", fontsize=8.0, fontweight=fw, color=TXT_BOLD if fw == "bold" else TXT_REG)
            ax_s.text(2.08, yy, f"{cell['ennt']} ({k_disp})", ha="center", va="center", fontsize=7.9, color=TXT_REG)
            ax_s.text(2.76, yy, GRADE_ABBR.get(cell["GRADE"], cell["GRADE"]), ha="center", va="center", fontsize=7.9, color=TXT_MUTED)


def main():
    plt.rcParams["font.family"] = "sans-serif"
    plt.rcParams["font.sans-serif"] = ["Arial", "Helvetica", "DejaVu Sans"]
    plt.rcParams["mathtext.fontset"] = "dejavusans"
    plt.rcParams["svg.fonttype"] = "none"
    plt.rcParams["pdf.fonttype"] = 42

    row_a, _, mat_a = build_matrix()         # 34 rows
    row_b, _, mat_b = build_active_matrix()  # 20 rows

    fig = plt.figure(figsize=(21.4, 23.2), dpi=300, facecolor="white")

    L_X0, L_W = 0.022, 0.210
    COL_SPECS = [
        ("ED", 0.244),
        ("EA", 0.500),
        ("PAED", 0.756),
    ]
    W_FOREST = 0.124
    W_STATS = 0.114

    # Vertical geometry proportional to row counts (34 vs 20 rows -> equal row height!)
    H_PER_ROW = 0.0150
    H_A = 34 * H_PER_ROW   # 0.510
    H_B = 20 * H_PER_ROW   # 0.300

    Y_A0 = 0.428
    Y_B0 = 0.072

    # Top Legend (Unboxed BMJ style, right-aligned on top header band)
    lax = fig.add_axes([0.520, 0.962, 0.458, 0.026])
    lax.set_xlim(0, 12)
    lax.set_ylim(0, 1)
    lax.axis("off")
    lax.plot([0.1, 0.7], [0.5, 0.5], color=BMJ_BLUE, lw=1.4)
    lax.plot(0.4, 0.5, marker="D", ms=5.5, color=BMJ_BLUE, linestyle="None")
    lax.text(0.88, 0.5, "Significant (P < .05)", va="center", fontsize=9.2, color=TXT_REG)

    lax.plot([4.3, 4.9], [0.5, 0.5], color=BMJ_AMBER, lw=1.35)
    lax.plot(4.6, 0.5, marker="s", ms=5.0, color=BMJ_AMBER, linestyle="None")
    lax.text(5.08, 0.5, "Not significant (P ≥ .05)", va="center", fontsize=9.2, color=TXT_REG)

    lax.plot(8.95, 0.5, marker="^", ms=5.4, color=BMJ_BLUE, linestyle="None")
    lax.text(9.22, 0.5, "Raw MD only (P < .05)", va="center", fontsize=9.0, color=TXT_MUTED)

    # Panel A Title
    fig.text(
        L_X0, 0.974,
        "A   Placebo-controlled comparisons stratified by mechanism of action (28 interventions, 51 estimates)",
        ha="left", va="center", fontsize=11.4, fontweight="bold", color=TXT_BOLD
    )

    render_panel_grid(
        fig, row_a, mat_a, mode="placebo",
        y_ax0=Y_A0, y_axh=H_A,
        l_x0=L_X0, l_w=L_W, col_specs=COL_SPECS, w_forest=W_FOREST, w_stats=W_STATS,
        x_min=-0.65, x_max=2.35, ticks=[-0.5, 0.0, 0.5, 1.0, 1.5, 2.0],
        show_col_titles=True
    )

    fig.text(
        0.612, Y_A0 - 0.017,
        "Equivalent standardized mean difference (values > 0 favor intervention vs placebo)",
        ha="center", va="top", fontsize=9.4, color=TXT_REG
    )

    # Panel B Title
    fig.text(
        L_X0, Y_B0 + H_B + 0.019,
        "B   Direct head-to-head active comparisons (≥2 direct general-anesthesia RCTs; 16 drug pairs, 26 estimates)",
        ha="left", va="center", fontsize=11.4, fontweight="bold", color=TXT_BOLD
    )

    render_panel_grid(
        fig, row_b, mat_b, mode="active",
        y_ax0=Y_B0, y_axh=H_B,
        l_x0=L_X0, l_w=L_W, col_specs=COL_SPECS, w_forest=W_FOREST, w_stats=W_STATS,
        x_min=-1.15, x_max=1.95, ticks=[-1.0, -0.5, 0.0, 0.5, 1.0, 1.5],
        show_col_titles=False
    )

    fig.text(
        0.612, Y_B0 - 0.017,
        "Equivalent standardized mean difference (values > 0 favor first-listed active agent)",
        ha="center", va="top", fontsize=9.4, color=TXT_REG
    )

    cap_raw = (
        "Figure 4. Literature coverage and deduplicated meta-analytic estimates across primary pediatric emergence delirium (ED) incidence, emergence agitation (EA) incidence, "
        "and delirium/agitation severity (PAED and validated scales). (A) Placebo-controlled synthesis of 28 regimens across 6 pharmacological classes (k ≥ 2 general-anesthesia RCTs). "
        "(B) Direct head-to-head comparisons across 16 active drug pairs (k_direct ≥ 2 general-anesthesia RCTs). Values right of the red vertical line (eSMD > 0) indicate clinical benefit "
        "favoring the intervention (Panel A) or first-listed agent (Panel B); blank cells denote absence of eligible meta-analytic evidence. *Indicates largest statistically significant effect "
        "within each column (k ≥ 3 in Panel A). eNNT, equivalent number needed to treat; GRADE, Grading of Recommendations, Assessment, Development, and Evaluations; Mod, moderate."
    )
    fig.text(L_X0, 0.008, textwrap.fill(cap_raw, width=242), ha="left", va="bottom", fontsize=8.9, fontweight="bold", color=TXT_BOLD, linespacing=1.32)

    fig.savefig(OUT_SVG, format="svg", bbox_inches="tight", pad_inches=0.16, facecolor="white")
    fig.savefig(OUT_PDF, format="pdf", bbox_inches="tight", pad_inches=0.16, facecolor="white")
    fig.savefig(OUT_PNG, format="png", dpi=600, bbox_inches="tight", pad_inches=0.16, facecolor="white")
    plt.close(fig)
    print(f"Saved Combined Figure 4 (A & B):\n  - {OUT_SVG}\n  - {OUT_PDF}\n  - {OUT_PNG}")


if __name__ == "__main__":
    main()
