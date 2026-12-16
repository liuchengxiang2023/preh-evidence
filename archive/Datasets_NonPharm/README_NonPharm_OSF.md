# PREH Non-Pharmacological & Intraoperative EEG/BIS Module — Open-Science Archive

- **Living Platform**: http://preh-evidence.org (`#nonpharm`)
- **Prospective PROSPERO Registration**: `CRD420261538842` (registered 13 October 2026, prior to 2 November 2026 database search)
- **U-REACH Living Hub OSF Extension**: https://osf.io/ujnzt (registered 9 December 2026; companion pharmacological module: https://osf.io/a6ty3)
- **Protocol PDF**: `../PREH_PedED_NonPharm_Protocol.pdf`
- **Database Scope**: 20 systematically appraised reviews (4 network meta-analyses + 16 pairwise meta-analyses; 2022–2026) encompassing 134 unique paediatric general-anesthesia/procedural RCTs (129 operating-room surgical GA RCTs + 5 non-operating-room procedural RCTs; global paediatric-RCT CCA = 5.46% [Slight]), 90 cataloged pooled estimates, and 77 canonical estimates across 76 unique PICO contrasts.

## Curated CSV Datasets
1. `included_20_reviews_characteristics.csv` — Bibliographic, search, sample-size, RoB, and trial-level verification metadata for all 20 included reviews.
2. `included_20_reviews_amstar2.csv` — Complete 16-item AMSTAR-2 quality appraisals across all 20 reviews.
3. `nonpharm_all_90_verified_estimates.csv` — Complete 90-estimate repository including native metrics, exact RR-to-OR Chinn harmonised `eSMD`, multi-baseline `ARD` per 1,000 children (20%, 39.8%, and 60% control risks), and dual Primary + Strict Protocol-Conservative 5-domain GRADE ratings.
4. `nonpharm_canonical_77_pico_estimates.csv` — Primary 77 canonical estimates across 76 unique PICO contrasts.
5. `nonpharm_sensitivity_3rules_77_contrasts.csv` — Three-rule canonical selection sensitivity analysis (Rule 1 Primary U-REACH vs Rule 2 Strict `k_direct >= 2` Direct-k/Pairwise-First vs Rule 3 Complete Exclusion of `Liu et al., 2026`).
6. `nonpharm_cca_10_domain_slices.csv` — Global and modality-specific Corrected Covered Area (CCA) primary-trial overlap summary using Pieper integer categories.
7. `nonpharm_cca_20x134_overlap_matrix.csv` — Primary-trial citation matrix across 20 reviews × 134 unique paediatric RCTs.
