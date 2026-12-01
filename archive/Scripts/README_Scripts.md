# Analytic and Visualization Scripts (Python 3.10+)

Dependencies: `pandas`, `numpy`, `scipy`, `matplotlib`.

- `01_generate_fig2_quality_descriptions.py`: Summarizes temporal trends, RCT sample-size distributions, pairwise heterogeneity (`I²`), and 16-item AMSTAR-2 quality appraisals across the 73 reviews (Figure 2A–H).
- `02_generate_fig3_evidence_map.py`: Performs U-REACH cross-review PICO deduplication (`NMA > Pairwise > Largest k > Most recent`) and renders the 360° circular multi-outcome evidence map (Figure 3).
- `03_generate_fig4_combined_bmj.py`: Generates the harmonized placebo-controlled primary efficacy matrix (Figure 4A, 28 regimens, 51 cells) and direct head-to-head active comparative matrix (Figure 4B, 16 pairs with `k_direct >= 2`, 26 cells).
- `04_generate_fig5_platform_overview.py`: Computes multi-criteria preference-weighted ranking scores across clinical scenarios and renders the PREH platform & shared decision-making overview (Figure 5A–C).
