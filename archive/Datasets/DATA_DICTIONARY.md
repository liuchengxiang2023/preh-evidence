# Curated Datasets Codebook (PREH — Pediatric Emergence Delirium & Agitation Living Umbrella Review)

All datasets are UTF-8 comma-separated value (`.csv`) files corresponding to the 73 included systematic reviews/meta-analyses and 1,149 forensically verified pediatric surgical general-anesthesia RCT effect estimates.

## 1. `ped_ed_ea_bmj_harmonized_1149.csv` (1,149 rows × 14 columns)
Standardized U-REACH / BMJ open-platform format:
- `Author`: First author and publication year of the included review
- `Population`: Verified clinical population (`Children (<18y) undergoing surgical general anesthesia`)
- `Regimen`: Monotherapy (`mono`) or multimodal combination (`comb`)
- `Treatment`: Experimental perioperative pharmacological intervention (and subgroup qualifier when applicable)
- `Comparison`: Inactive control (`Placebo`) or active comparator drug
- `Outcome`: Standardized clinical endpoint across Tier 1 (Primary ED/EA & severity scales), Tier 2 (Pain & rescue analgesia), and Tier 3 (Recovery times & adverse events)
- `Design`: Synthesis design (`MA` = pairwise meta-analysis; `NMA` = network meta-analysis)
- `n_studies`: Number of verified general-anesthesia RCTs informing the estimate
- `Original_ES`: Pooled effect estimate on original metric (`OR`, `RR`, `SMD`, or `MD` with 95% CI)
- `Direction_harmonized_ES`: Direction-harmonized metric (`>1` or `>0` = clinically favorable)
- `eSMD`: Harmonized equivalent standardized mean difference (`eSMD > 0` always indicates clinical benefit; `eSMD < 0` indicates harm or recovery delay) with 95% CI
- `eNNT`: Equivalent number needed to treat (`eNNT`) or harm (`eNNH`) via Kraemer & Kupfer (2006)
- `AMSTAR2`: Overall methodological quality of the source review (`High`, `Moderate`, `Low`, `Critically low`)
- `GRADE`: Algorithmic certainty of evidence for the specific PICO estimate (`High`, `Moderate`, `Low`, `Very low`)

## 2. `ped_ed_ea_full_extracted_1149.csv` (1,149 rows × 31 columns)
Extended granular extraction table including DOI, PMID, outcome tier, anesthesia maintenance (`anesthesia_detail`), surgical site (`surgery_detail`), administration route (`route_detail`), timing (`timing_detail`), dose (`dose_detail`), diagnostic scale (`scale_detail`), heterogeneity (`I2`, `heterogeneity_p`), direct trial count (`n_studies_direct`), re-pooling forensic audit notes (`repooling_flag` / notes), and domain-by-domain `GRADE_downgrade_notes`.

## 3. Synthesis & Visualization Summary Tables
- `included_73_reviews_amstar2.csv`: Study-level metadata and item-by-item 16-domain AMSTAR-2 appraisals for all 73 reviews (used in Figure 2).
- `deduplicated_86_multioutcome_map.csv`: Non-overlapping best-evidence placebo-controlled estimates across 15 monotherapies and 2 combination groups × 11 core endpoints (used in Figure 3).
- `deduplicated_51_placebo_primary_matrix.csv`: Non-overlapping best-evidence placebo-controlled primary efficacy matrix across 28 regimens × 4 primary outcomes (used in Figure 4A).
- `deduplicated_26_active_head_to_head_matrix.csv`: Non-overlapping direct head-to-head active comparative estimates with `k_direct >= 2` across 16 drug pairs (used in Figure 4B).
