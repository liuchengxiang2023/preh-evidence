/* ==========================================================================
   PREH Interactive Engine — Dual-Module U-REACH Living Platform Edition
   Module 1: Pharmacological Prophylaxis (73 MAs · 1,149 estimates · OSF a6ty3)
   Module 2: Non-Pharmacological, Nursing & EEG/BIS Care (20 MAs · 90 estimates · OSF ujnzt)
   100% Original JavaScript · Bilingual EN / 中文 · Zero External Dependencies
   ========================================================================== */

(function () {
  "use strict";

  const DB_PHARM = window.PACE_PED_ED_DATA || {
    all_estimates: [],
    dedup_placebo_all_tiers: [],
    dedup_primary_matrix: [],
    dedup_active_head2head: [],
    studies_amstar2: [],
  };

  const DB_NONPHARM = window.PACE_PED_ED_NONPHARM_DATA || {
    meta: {},
    all_estimates: [],
    bubble_profiles: {},
    modality_order: [],
    forest_usual_all: [],
    forest_discordance: [],
    sdm_modalities: [],
    studies_amstar2: [],
    cca_slices: [],
  };

  let LANG = "en";
  let ACTIVE_MODULE = "pharm"; // "pharm" | "nonpharm"
  let CURRENT_VIEW = "portal";
  let KPI_SCOPE = "all"; // "all" | "pharm" | "nonpharm"

  // -------------------------------------------------------------------------
  // 1. Completed EBI-PedED Dual-Module Interactive Showcase (100% Live Data)
  // -------------------------------------------------------------------------
  const PLATFORMS_GROUPS = [
    {
      module: "pharm",
      cat_en: "EBI-PedED · MODULE 1: PHARMACOLOGICAL PROPHYLAXIS (OSF: osf.io/a6ty3)",
      cat_zh: "EBI-PedED · 模块一：围术期药物预防循证合成（OSF 注册：osf.io/a6ty3）",
      sub_en: "73 pairwise & network meta-analyses (2013–2026) · 1,149 pure surgical general-anesthesia RCT estimates",
      sub_zh: "73 篇成对与网状 Meta 分析（1,149 条纯手术全麻 RCT 效应量，覆盖 28 种用药方案与 16 组活性头对头比较）",
      rows: [
        {
          code: "Pharmacological Bubble Matrix",
          dot: "#5B46E8",
          targetView: "bubble",
          sub_en: "Multi-domain efficacy, analgesia, emergence speed & adverse-event profile per drug",
          sub_zh: "单药在谵妄、镇痛、苏醒拔管速度及心动过缓/PONV 等 11 项结局上的全景气泡图",
          mas: "86 dedup",
          ints: "28 regimens",
          pop: "ped",
        },
        {
          code: "Placebo & Head-to-Head Drug Forest Plots",
          dot: "#0072B2",
          targetView: "forest",
          sub_en: "BMJ-format forest comparisons vs placebo (28 regimens) and direct active pairs (k_dir ≥ 2)",
          sub_zh: "28 种药物方案对比安慰剂及 16 组活性药物直接头对头比较（BMJ 极简网格森林图）",
          mas: "73 MAs",
          ints: "28 + 16 pairs",
          pop: "ped",
        },
        {
          code: "Pharmacological Shared Decision Tool",
          dot: "#6C5CE7",
          targetView: "sdm",
          sub_en: "Preference-weighted net-utility ranking across 15 monotherapies tailored to surgical priorities",
          sub_zh: "基于手术风险场景（扁桃体/斜视/日间快通道等）个体化权重的 15 种核心单药净获益决策器",
          mas: "5 domains",
          ints: "15 agents",
          pop: "ped",
        },
        {
          code: "1,149-Estimate Drug Repository & AMSTAR-2",
          dot: "#F59E0B",
          targetView: "database",
          sub_en: "Full searchable table of 1,149 standardized estimates (subgroup, route, dose, GRADE) + CSV export",
          sub_zh: "支持按术式、给药途径、剂量、GRADE 实时检索全部 1,149 条清洗后效应量并一键导出 CSV",
          mas: "1,149 rows",
          ints: "All PICOs",
          pop: "ped",
        },
      ],
    },
    {
      module: "nonpharm",
      cat_en: "EBI-PedED · MODULE 2: NON-PHARMACOLOGICAL, NURSING & EEG/BIS CARE (OSF: osf.io/ujnzt)",
      cat_zh: "EBI-PedED · 模块二：非药物、围术期护理与术中脑电（EEG/BIS）干预（OSF 注册：osf.io/ujnzt）",
      sub_en: "20 MAs & NMAs (2022–2026) · 134 unique paediatric RCTs (CCA = 5.46%, Slight) · 90 estimates (77 canonical)",
      sub_zh: "20 篇综述（4 篇 NMA + 16 篇成对 MA）· 134 项独立儿科 RCT（全局 CCA = 5.46%，轻微重叠）· 90 条效应量（77 项主比较）",
      rows: [
        {
          code: "Modality & Cross-Review Bubble Matrix",
          dot: "#10B981",
          targetView: "bubble",
          sub_en: "9-outcome efficacy, anxiety, compliance, recovery & caregiver matrix + cross-review VR/EEG replications",
          sub_zh: "覆盖 23 种非药物/脑电干预在谵妄、术前焦虑、诱导配合度、恢复速度与家长焦虑上的全景气泡矩阵及跨综述复核",
          mas: "77 canonical",
          ints: "23 modalities",
          pop: "ped",
        },
        {
          code: "Canonical & Discordance Forest Explorer",
          dot: "#059669",
          targetView: "forest",
          sub_en: "Usual-care canonical syntheses + 20-row discordance audit (VR paradox & raw EEG vs scalar BIS)",
          sub_zh: "常规照护对照去重森林图 + 20 行跨综述分歧专项核查（VR 疗效悖论、原始脑电 EEG vs 标量 BIS、穴位与母亲录音）",
          mas: "20 MAs",
          ints: "6 classes",
          pop: "ped",
        },
        {
          code: "Nursing & Multidisciplinary Decision Explorer",
          dot: "#0D9488",
          targetView: "sdm",
          sub_en: "Exploratory GRADE-weighted utility ranking across 10 core modalities with explicit (x/5) domain coverage",
          sub_zh: "10 种核心非药物与脑电方案的临床场景偏好探索器（支持双轨 GRADE 权重，透明标注 x/5 结局覆盖度与 NR 空白）",
          mas: "5 domains",
          ints: "10 modalities",
          pop: "ped",
        },
        {
          code: "90-Estimate Repository, CCA Matrix & AMSTAR-2",
          dot: "#0284C7",
          targetView: "database",
          sub_en: "Search all 90 verified estimates (ARD/1,000, dual GRADE, pure-RCT re-pooling) + 20×134 CCA audit & CSVs",
          sub_zh: "检索全部 90 条清洗验证效应量（含每千人绝对风险差 ARD、双轨 GRADE 与纯 RCT 重合并）及 20×134 原始试验重叠矩阵",
          mas: "90 rows",
          ints: "134 RCTs",
          pop: "ped",
        },
      ],
    },
  ];

  // -------------------------------------------------------------------------
  // 2. Complete EN / 中文 Dictionary
  // -------------------------------------------------------------------------
  const I18N = {
    en: {
      brand_badge: "Living Evidence",
      nav_portal: "Home",
      nav_bubble: "Intervention Explorer",
      nav_forest: "Forest Comparison",
      nav_sdm: "Clinical Decision Tool",
      nav_methods: "Methods & Citation",
      hero_pill: "Umbrella-Review · Forensic Re-Pooling · GRADE · Clinical Hub",
      hero_title_html: 'Evidence-Based Interventions for <span class="accent">Pediatric Emergence Delirium</span>',
      hero_desc:
        "An open-access living umbrella-review & clinical knowledge-translation platform synthesizing 93 meta-analyses (1,239 forensically verified surgical general-anesthesia RCT estimates) across 28 pharmacological regimens and 23 non-pharmacological, nursing & intraoperative EEG/BIS modalities.",
      btn_enter_ped: "Pharmacological Module (73 MAs)",
      btn_enter_nonpharm: "Non-Pharm & EEG/BIS Module (20 MAs)",
      btn_scroll_plat: "Decision Tools",
      chip_1: "100% Pure Surgical RCTs",
      chip_2: "AMSTAR-2 & Dual GRADE",
      chip_3: "OSF Registered (a6ty3 · ujnzt)",
      plat_pill: "Two Living Evidence Modules",
      matrix_heading: "Explore Pediatric Emergence Delirium & Agitation (EBI-PedED)",
      matrix_sub:
        "Navigate directly into either living synthesis module—Pharmacological Prophylaxis (73 reviews, 1,149 estimates) or Non-Pharmacological, Nursing & Intraoperative EEG/BIS Care (20 reviews, 90 estimates).",
      th_plat: "EVIDENCE MODULE",
      th_mas: "EVIDENCE SCOPE",
      th_int: "COVERAGE",
      th_pop: "POPULATION",
      th_explore: "INTERFACE",
      th_oa: "OPEN ACCESS",
      meth_pill: "Methodology & Impact",
      meth_band_title: "How PREH turns fragmented reviews into bedside clarity",
      meth_band_sub: "Adapted from the U-REACH living knowledge-translation framework for perioperative nursing & anesthesia care.",
      step1_t: "Comprehensive Umbrella Retrieval & Citation Tracking",
      step1_d: "Systematic capture of pairwise and network meta-analyses across perioperative pharmacological, nursing/behavioral, sensory, and EEG/BIS-guided interventions.",
      step2_t: "Primary-Trial Eligibility Verification & CCA Overlap Analysis",
      step2_d: "Primary studies are verified against eligibility criteria to exclude non-randomised cohorts or adult trials where re-pooling is feasible, quantifying primary-trial overlap (CCA) across domains.",
      step3_t: "Harmonised eSMD, ARD/eNNT & Algorithmic GRADE",
      step3_d: "Binary and continuous outcomes are harmonised onto transparent clinical scales alongside 16-item AMSTAR-2 and dual 5-domain GRADE certainty ratings.",
      step4_t: "Stakeholder-Tailored Interactive Hub",
      step4_d: "Multi-outcome bubble matrices, cross-synthesis discordance forest plots, and preference-weighted decision tools for perioperative nurses, anesthesiologists, families, and guideline panels.",
      stk1_t: "For Perioperative Nurses & Anesthesiologists",
      stk1_d: "Compare 28 pharmacological regimens and 23 family-centred non-pharmacological / EEG modalities across delirium reduction, preoperative anxiety, analgesia, and PACU recovery speed.",
      stk1_btn: "Drug Decision Tool →",
      stk1_btn_np: "Non-Pharm & EEG Decision Tool →",
      stk2_t: "For Guideline Panels & Methodologists",
      stk2_d: "Inspect deduplicated canonical forest plots, active head-to-head comparisons, and cross-synthesis discordance audits (VR paradox and raw EEG vs scalar BIS) with GRADE downgrade logs.",
      stk2_btn: "Drug Forest Explorer →",
      stk2_btn_np: "Non-Pharm & Discordance Forest →",
      stk3_t: "For Open-Science Researchers",
      stk3_d: "Search and filter all 1,239 standardized estimates (1,149 pharmacological + 90 non-pharmacological/EEG), primary-trial CCA matrices, and download curated CSV archives.",
      stk3_btn: "1,149 Drug Estimates →",
      stk3_btn_np: "90 Non-Pharm/EEG Estimates →",
      tab_bub: "Bubble Profile",
      tab_for: "Forest Plot",
      tab_sdm: "Decision Tool",
      tab_db: "Full Database",
      for_mode_lbl: "Comparison Mode",
      for_out_lbl: "Target Clinical Outcome",
      for_sort_lbl: "Sort Order",
      sdm_presets: "Clinical Scenario Presets",
      w_grade_chk: "Weight estimates by GRADE certainty",
      f_search: "Keyword Search",
      f_tier: "Outcome Domain",
      f_comp: "Comparator Type",
      f_sub: "Analysis Level",
      f_grade: "GRADE Certainty",
      btn_export_csv: "↓ Export CSV",
      meth_heading: "Methodology, Quality Appraisal & Citation Standards",
    },
    zh: {
      brand_badge: "活体循证库",
      nav_portal: "门户首页",
      nav_bubble: "干预气泡矩阵",
      nav_forest: "BMJ 森林图对比",
      nav_sdm: "临床决策器",
      nav_methods: "方法学与引用",
      hero_pill: "伞状综述 · 原始研究级去污染 · 双轨 GRADE · 床旁转化中心",
      hero_title_html: '<span class="accent">儿童全麻苏醒期谵妄与躁动</span>循证干预活体平台',
      hero_desc:
        "面向围术期护理与麻醉团队的开放科学活体伞状综述平台，系统整合 93 篇成对与网状 Meta 分析（1,239 条经原始研究级核查的纯手术全麻 RCT 效应量），全面覆盖 28 种围术期药物方案与 23 种非药物/护理及术中脑电（EEG/BIS）干预。",
      btn_enter_ped: "进入药物预防模块 (73 篇 MA)",
      btn_enter_nonpharm: "进入非药物与脑电模块 (20 篇 MA)",
      btn_scroll_plat: "临床偏好决策器",
      chip_1: "100% 纯手术全麻 RCT",
      chip_2: "AMSTAR-2 与双轨 GRADE",
      chip_3: "OSF 双模块注册 (a6ty3 · ujnzt)",
      plat_pill: "两大活体循证模块",
      matrix_heading: "探索儿童全麻苏醒期谵妄与躁动双模块循证库 (EBI-PedED)",
      matrix_sub: "一键进入药物预防模块（73 篇综述、1,149 条效应量）或非药物/护理与术中 EEG/BIS 模块（20 篇综述、90 条效应量、134 项独立手术 RCT）。",
      th_plat: "核心功能模块",
      th_mas: "证据规模",
      th_int: "覆盖范围",
      th_pop: "适用人群",
      th_explore: "交互入口",
      th_oa: "开放获取",
      meth_pill: "方法学与转化价值",
      meth_band_title: "PREH 如何将海量碎片化文献转化为床旁清晰决策",
      meth_band_sub: "遵循 U-REACH 活体循证转化范式，深度融合围术期护理照护与麻醉医学临床场景。",
      step1_t: "全量伞状检索与反向引文追踪",
      step1_d: "系统检索围术期药物、以家庭为中心的护理行为干预、感官预适应及术中脑电（EEG/BIS）监测的全部成对与网状 Meta 分析。",
      step2_t: "原始试验级纳排核查重合并与 CCA 重叠分析",
      step2_d: "逐篇核查原始试验设计，剔除非随机队列及成人研究并重合并手术全麻 RCT，分领域量化原始文献重叠度（CCA）。",
      step3_t: "统一 eSMD / ARD / eNNT 换算与客观双轨 GRADE",
      step3_d: "将二分类与连续型结局统一调和至透明临床标尺，同步完成 16 条目 AMSTAR-2 质量精评与算法化/保守双轨 GRADE 证据分级。",
      step4_t: "面向医护与家庭的交互式转化工具",
      step4_d: "提供多结局气泡矩阵、跨综述分歧审计森林图及偏好加权探索器，服务围术期护士、麻醉医师、患儿家属与指南专家组。",
      stk1_t: "面向围术期护理与麻醉临床团队",
      stk1_d: "同台权衡 28 种药物与 23 种非药物/脑电方案对防谵妄、缓解术前焦虑、术后镇痛及加快拔管/PACU 周转的综合净获益。",
      stk1_btn: "药物选药决策器 →",
      stk1_btn_np: "非药物/脑电决策探索器 →",
      stk2_t: "面向指南制定专家与方法学者",
      stk2_d: "查阅跨文献去重主森林图、直接头对头比较及跨综述分歧核查（如 VR 疗效悖论、原始脑电 EEG vs 标量 BIS）与 GRADE 降级依据。",
      stk2_btn: "药物森林图比对台 →",
      stk2_btn_np: "非药物与分歧核查森林图 →",
      stk3_t: "面向开放科学研究者",
      stk3_d: "实时筛选全部 1,239 条标准化效应量（1,149 药物 + 90 非药物/脑电）、查阅 20×134 原始试验 CCA 矩阵并下载完整 CSV 归档。",
      stk3_btn: "检索 1,149 条药物库 →",
      stk3_btn_np: "检索 90 条非药物/脑电库 →",
      tab_bub: "干预气泡图",
      tab_for: "森林图对比",
      tab_sdm: "临床决策器",
      tab_db: "全量数据库",
      for_mode_lbl: "比较模式",
      for_out_lbl: "目标临床结局",
      for_sort_lbl: "排序方式",
      sdm_presets: "临床常见手术与照护场景预设",
      w_grade_chk: "叠加 GRADE 证据确定性权重",
      f_search: "关键词搜索",
      f_tier: "结局维度",
      f_comp: "对照类型",
      f_sub: "分析层级",
      f_grade: "GRADE 证据等级",
      btn_export_csv: "↓ 导出筛选 CSV",
      meth_heading: "方法学规范、CCA 重叠审计、AMSTAR-2 评价与引用标准",
    },
  };

  // -------------------------------------------------------------------------
  // 3. KPI Strip Scope Switcher (Hub Total / Module 1 / Module 2)
  // -------------------------------------------------------------------------
  const KPI_CONFIG = {
    all: {
      en: [
        ["93", "appraised MAs & NMAs (73 + 20)"],
        ["1,239", "verified RCT estimates (1,149 + 90)"],
        ["51", "drugs & non-pharm/EEG modalities"],
        ["760", "unique audited surgical RCTs"],
        ["2", "living OSF modules (a6ty3 · ujnzt)"],
      ],
      zh: [
        ["93", "篇精评纳入 MA 与 NMA (73 + 20)"],
        ["1,239", "条清洗验证效应量 (1,149 + 90)"],
        ["51", "种药物与非药物/脑电方案"],
        ["760", "项独立纯手术全麻原始 RCT"],
        ["2", "大 OSF 注册活体模块 (a6ty3 · ujnzt)"],
      ],
    },
    pharm: {
      en: [
        ["73", "pharmacological MAs & NMAs"],
        ["1,149", "cleaned drug RCT estimates"],
        ["28", "perioperative drug regimens"],
        ["16", "head-to-head active drug pairs"],
        ["11", "efficacy & safety outcomes"],
      ],
      zh: [
        ["73", "篇药物干预 MA 与 NMA"],
        ["1,149", "条纯手术药物 RCT 效应量"],
        ["28", "种围术期单药与联合方案"],
        ["16", "组活性药物直接头对头比较"],
        ["11", "项疗效、恢复与不良事件结局"],
      ],
    },
    nonpharm: {
      en: [
        ["20", "non-pharm & EEG MAs (4 NMA, 16 MA)"],
        ["90", "cataloged estimates (77 canonical)"],
        ["23", "modalities across 6 care classes"],
        ["134", "unique surgical RCTs (CCA 5.46%)"],
        ["9", "ED, anxiety, recovery & family outcomes"],
      ],
      zh: [
        ["20", "篇非药物与脑电综述 (4 NMA + 16 MA)"],
        ["90", "条目录效应量 (77 项去重主比较)"],
        ["23", "种干预方案（覆盖 6 大照护类别）"],
        ["134", "项独立手术 RCT (全局 CCA 5.46%)"],
        ["9", "项谵妄、焦虑、恢复与家属结局"],
      ],
    },
  };

  window.setKpiScope = function (scope) {
    KPI_SCOPE = KPI_CONFIG[scope] ? scope : "all";
    document.querySelectorAll(".kpi-scope-pill").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-kscope") === KPI_SCOPE);
    });
    const items = KPI_CONFIG[KPI_SCOPE][LANG];
    items.forEach((pair, i) => {
      const nEl = document.getElementById(`kpi-${i + 1}-num`);
      const lEl = document.getElementById(`kpi-${i + 1}-lbl`);
      if (nEl) nEl.textContent = pair[0];
      if (lEl) lEl.textContent = pair[1];
    });
  };

  // -------------------------------------------------------------------------
  // 4. Module & View Switching + URL Hash Deep-Linking
  // -------------------------------------------------------------------------
  function syncHeaderAndCrumbs() {
    const isNP = ACTIVE_MODULE === "nonpharm";
    document.querySelectorAll(".mod-seg-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-mod") === ACTIVE_MODULE);
    });

    const pBtn = document.getElementById("hdr-mod-pharm");
    const nBtn = document.getElementById("hdr-mod-nonpharm");
    if (pBtn) pBtn.textContent = LANG === "en" ? "Pharmacological (73)" : "药物预防 (73)";
    if (nBtn) nBtn.textContent = LANG === "en" ? "Non-Pharm & EEG (20)" : "非药物与脑电 (20)";

    const dbNav = document.getElementById("nav-db-btn");
    if (dbNav) {
      dbNav.textContent = isNP
        ? LANG === "en" ? "Database (90)" : "全量数据库 (90)"
        : LANG === "en" ? "Database (1,149)" : "全量数据库 (1,149)";
    }

    const scopeAll = document.getElementById("kscope-all");
    const scopePh = document.getElementById("kscope-pharm");
    const scopeNp = document.getElementById("kscope-nonpharm");
    if (scopeAll) scopeAll.textContent = LANG === "en" ? "All EBI-PedED Hub (93 MAs)" : "全平台汇总 (93 篇综述)";
    if (scopePh) scopePh.textContent = LANG === "en" ? "Module 1 · Pharmacological (73 MAs)" : "模块一 · 药物预防 (73 篇)";
    if (scopeNp) scopeNp.textContent = LANG === "en" ? "Module 2 · Non-Pharm & EEG/BIS (20 MAs)" : "模块二 · 非药物与脑电 (20 篇)";

    const otherMod = isNP ? "pharm" : "nonpharm";
    const switchTxt = isNP
      ? LANG === "en" ? "⇄ Switch to Pharmacological (73 MAs)" : "⇄ 切换至药物模块 (73 篇)"
      : LANG === "en" ? "⇄ Switch to Non-Pharm & EEG (20 MAs)" : "⇄ 切换至非药物/脑电模块 (20 篇)";
    const baseCrumb = isNP
      ? LANG === "en" ? "● EBI-PedED · Module 2: Non-Pharmacological, Nursing & EEG/BIS (OSF ujnzt)" : "● EBI-PedED · 模块二：非药物、护理与术中 EEG/BIS（OSF ujnzt）"
      : LANG === "en" ? "● EBI-PedED · Module 1: Pharmacological Prophylaxis (OSF a6ty3)" : "● EBI-PedED · 模块一：围术期药物预防（OSF a6ty3）";

    ["bubble", "forest", "sdm", "database", "methods"].forEach((v) => {
      const el = document.getElementById("crumb-" + v);
      if (el) {
        el.classList.toggle("nonpharm", isNP);
        el.innerHTML = `${baseCrumb} <span class="crumb-switch-link" onclick="setActiveModule('${otherMod}')">${switchTxt}</span>`;
      }
    });

    // Update module-specific subpage titles & subtitles
    const setTxt = (id, txt) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    };

    if (isNP) {
      setTxt("bub-title", LANG === "en" ? "Non-Pharmacological & EEG/BIS Modality Explorer" : "非药物、护理与术中脑电多结局气泡矩阵");
      setTxt("bub-subtitle", LANG === "en" ? "Inspect canonical multi-domain efficacy, anxiety, recovery & caregiver profiles alongside cross-review replications (e.g., VR paradox & EEG vs BIS)" : "全景审视 23 种非药物/脑电方案在 9 项临床结局上的表现，并同屏比对跨综述复核结果（如 VR 悖论与 EEG vs BIS）");
      setTxt("bub-select-lbl", LANG === "en" ? "Select Non-Pharmacological / EEG Modality" : "选择非药物 / 护理 / 脑电干预方案");

      setTxt("for-title", LANG === "en" ? "Canonical & Cross-Synthesis Discordance Forest Explorer" : "非药物去重主分析与跨综述分歧森林图");
      setTxt("for-subtitle", LANG === "en" ? "Compare 77 canonical PICO estimates vs usual care and audit 20 cross-review discordance & active-comparator rows (eSMD & raw MD)" : "比对 77 项常规照护去重主效应量，并核查 20 行跨综述分歧与活性对照（VR 悖论、原始脑电 EEG vs 标量 BIS）");

      setTxt("sdm-title", LANG === "en" ? "Exploratory Preference-Weighted Modality Explorer" : "基于临床偏好的非药物与脑电方案探索器");
      setTxt("sdm-subtitle", LANG === "en" ? "Weight 5 perioperative nursing & anesthesia priorities across 10 core modalities with transparent (x/5) domain coverage and NR indicators" : "针对具体患儿围术期照护需求设定 5 大结局权重，透明展示 10 种核心方案的 (x/5) 证据覆盖度与 NR 空白");

      setTxt("db-title", LANG === "en" ? "Complete Non-Pharmacological & EEG/BIS Evidence Database (90 Estimates)" : "儿童苏醒期谵妄非药物与术中脑电全量数据库（90 条效应量）");
    } else {
      setTxt("bub-title", LANG === "en" ? "Intervention Efficacy & Safety Explorer" : "单药多结局疗效与安全性气泡矩阵");
      setTxt("bub-subtitle", LANG === "en" ? "Inspect multi-domain clinical benefit, recovery speed, and adverse-event profile for each perioperative agent" : "任选一种围术期药物，全景审视其在谵妄预防、镇痛、苏醒时间与不良事件上的表现");
      setTxt("bub-select-lbl", LANG === "en" ? "Select Pharmacological Agent" : "选择围术期干预药物");

      setTxt("for-title", LANG === "en" ? "BMJ Comparative Forest Plot Explorer" : "BMJ 极简网格交互式森林图");
      setTxt("for-subtitle", LANG === "en" ? "Deduplicated best-evidence estimates harmonised to equivalent standardised mean difference (eSMD > 0 favours intervention)" : "跨文献去重最优效应量，统一调和为等效标准化均数差（eSMD > 0 代表干预优于对照）");

      setTxt("sdm-title", LANG === "en" ? "Preference-Weighted Clinical Decision Support Tool" : "基于临床偏好的个体化选药决策工具");
      setTxt("sdm-subtitle", LANG === "en" ? "Customize clinical outcome priorities for a specific surgical child to rank 15 core monotherapies by net utility" : "根据具体手术患儿场景设定各临床结局关注权重，实时计算 15 种核心单药综合净效用排名");

      setTxt("db-title", LANG === "en" ? "Complete Pediatric ED/EA Pharmacological Database (1,149 Estimates)" : "儿童全麻苏醒期谵妄与躁动药物循证全量数据库（1,149 条效应量）");
    }
  }

  function updateUrlHash() {
    if (!window.history || !window.history.replaceState) return;
    const hash = CURRENT_VIEW === "portal"
      ? (ACTIVE_MODULE === "nonpharm" ? "#nonpharm" : "#pharm")
      : `#${ACTIVE_MODULE}/${CURRENT_VIEW}`;
    window.history.replaceState(null, "", hash);
  }

  window.setActiveModule = function (mod, skipUrl) {
    ACTIVE_MODULE = mod === "nonpharm" ? "nonpharm" : "pharm";
    syncHeaderAndCrumbs();
    initBubbleSelect();
    initForestModes();
    updateForestOutcomes();
    renderInteractiveForest();
    initSDMControls();
    renderSDM();
    initDatabaseFilters();
    renderDatabaseTable();
    renderMethodsView();
    if (!skipUrl) updateUrlHash();
  };

  window.switchView = function (viewId, skipUrl) {
    CURRENT_VIEW = viewId || "portal";
    document.querySelectorAll(".view-panel").forEach((el) => el.classList.remove("active"));
    document.querySelectorAll(".nav-item").forEach((b) => b.classList.remove("active"));
    const target = document.getElementById("view-" + CURRENT_VIEW);
    if (target) target.classList.add("active");
    const btn = document.querySelector(`.nav-item[data-view="${CURRENT_VIEW}"]`);
    if (btn) btn.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (!skipUrl) updateUrlHash();
  };

  window.openModuleView = function (mod, viewId) {
    window.setActiveModule(mod, true);
    if (mod === "nonpharm" || mod === "pharm") {
      window.setKpiScope(mod);
    }
    window.switchView(viewId || "bubble", false);
  };

  window.toggleLanguage = function () {
    LANG = LANG === "en" ? "zh" : "en";
    const dict = I18N[LANG];
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (dict[k]) el.textContent = dict[k];
    });
    const heroHtml = document.getElementById("hero-title-html");
    if (heroHtml) heroHtml.innerHTML = dict.hero_title_html;
    renderPlatformsTable();
    window.setKpiScope(KPI_SCOPE);
    syncHeaderAndCrumbs();
    initForestModes();
    updateForestOutcomes();
    renderInteractiveForest();
    initSDMControls();
    renderSDM();
    initDatabaseFilters();
    renderDatabaseTable();
    renderMethodsView();
  };

  // -------------------------------------------------------------------------
  // 5. Render Unified Dual-Module Table on Portal Home
  // -------------------------------------------------------------------------
  function renderPopIcons(pop) {
    const cPed = pop === "ped" || pop === "all" ? "#10B981" : "#CBD5E1";
    const cAdol = pop === "ped" || pop === "all" ? "#3B82F6" : "#CBD5E1";
    const cAdult = pop === "adult" || pop === "all" ? "#6C5CE7" : "#CBD5E1";
    const cEld = pop === "adult" || pop === "all" ? "#F59E0B" : "#CBD5E1";
    return `<div class="pop-pills" title="Pediatric & Adolescent Surgical General Anesthesia (≤18 years)">
      <svg width="78" height="22" viewBox="0 0 78 22" fill="none">
        <circle cx="10" cy="7" r="3" fill="${cPed}"/><path d="M6 19 C6 14, 14 14, 14 19" stroke="${cPed}" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="28" cy="6" r="3.3" fill="${cAdol}"/><path d="M23.5 19 C23.5 13, 32.5 13, 32.5 19" stroke="${cAdol}" stroke-width="2.3" stroke-linecap="round"/>
        <circle cx="47" cy="5.5" r="3.6" fill="${cAdult}"/><path d="M42 19 C42 12.2, 52 12.2, 52 19" stroke="${cAdult}" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="66" cy="5.5" r="3.6" fill="${cEld}"/><path d="M61 19 C61 12.2, 71 12.2, 71 19" stroke="${cEld}" stroke-width="2.5" stroke-linecap="round"/>
      </svg>
    </div>`;
  }

  function renderPlatformsTable() {
    const tbody = document.getElementById("platforms-tbody");
    if (!tbody) return;
    let html = "";
    PLATFORMS_GROUPS.forEach((grp) => {
      const cTitle = LANG === "en" ? grp.cat_en : grp.cat_zh;
      const cSub = LANG === "en" ? grp.sub_en : grp.sub_zh;
      const accentStyle = grp.module === "nonpharm" ? 'style="color:var(--emerald-600);"' : "";
      html += `<tr class="cat-group-row"><td colspan="6">
        <span class="cat-badge-title" ${accentStyle}>❖ ${cTitle}</span>
        <span class="cat-badge-sub">${cSub}</span>
      </td></tr>`;

      grp.rows.forEach((r) => {
        const sub = LANG === "en" ? r.sub_en : r.sub_zh;
        const badge = `<span class="live-tag">${LANG === "en" ? "LIVE" : "已开放"}</span>`;
        const btn = `<button class="btn-open-live" onclick="openModuleView('${grp.module}', '${r.targetView || "bubble"}')">${LANG === "en" ? "Open →" : "进入模块 →"}</button>`;
        const oaIcon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10B981" stroke-width="2.2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.8-1"/></svg>`;

        html += `<tr class="plat-row">
          <td>
            <div class="plat-name-wrap">
              <span class="plat-dot" style="background:${r.dot};"></span>
              <div>
                <div class="plat-code-row">
                  <span class="plat-code">${r.code}</span>
                  ${badge}
                </div>
                <div class="plat-sub">${sub}</div>
              </div>
            </div>
          </td>
          <td><span class="plat-metric">${r.mas}</span></td>
          <td><span class="plat-metric">${r.ints}</span></td>
          <td>${renderPopIcons(r.pop)}</td>
          <td>${btn}</td>
          <td>${oaIcon}</td>
        </tr>`;
      });
    });
    tbody.innerHTML = html;
  }

  window.closePreviewModal = function () {
    const m = document.getElementById("preview-modal");
    if (m) m.classList.remove("open");
  };

  // -------------------------------------------------------------------------
  // 6. Shared SVG Text & Bubble Helpers
  // -------------------------------------------------------------------------
  const _measureCtx = document.createElement("canvas").getContext("2d");

  function escSvg(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function measureSvgLabelWidth(text, fontSpec, minPerChar) {
    if (_measureCtx) {
      _measureCtx.font = fontSpec;
      return Math.max(_measureCtx.measureText(text).width, text.length * minPerChar);
    }
    return text.length * minPerChar;
  }

  function splitComparisonLines(label, maxSingleLineLen) {
    if (label.length <= maxSingleLineLen) return [label];
    const vsIdx = label.indexOf(" vs ");
    if (vsIdx > 0) {
      return [label.slice(0, vsIdx), "vs " + label.slice(vsIdx + 4)];
    }
    const parenIdx = label.indexOf(" (");
    if (parenIdx > 14 && label.length > maxSingleLineLen) {
      return [label.slice(0, parenIdx), label.slice(parenIdx + 1)];
    }
    return [label];
  }

  // -------------------------------------------------------------------------
  // 7. View 2: Multi-Outcome Bubble Matrix (Pharm & Non-Pharm/EEG)
  // -------------------------------------------------------------------------
  function initBubbleSelect() {
    const sel = document.getElementById("bub-drug");
    if (!sel) return;
    if (ACTIVE_MODULE === "pharm") {
      const drugs = Array.from(new Set(DB_PHARM.dedup_placebo_all_tiers.map((r) => r.drug_clean))).sort();
      sel.innerHTML = drugs
        .map((d) => `<option value="${escSvg(d)}" ${d === "Dexmedetomidine" ? "selected" : ""}>${escSvg(d)}</option>`)
        .join("");
    } else {
      const byClass = {};
      (DB_NONPHARM.modality_order || []).forEach((m) => {
        const prof = DB_NONPHARM.bubble_profiles[m];
        if (!prof) return;
        if (!byClass[prof.modality_class]) byClass[prof.modality_class] = [];
        byClass[prof.modality_class].push(m);
      });
      sel.innerHTML = Object.keys(byClass)
        .map((cls) => {
          const opts = byClass[cls]
            .map((m) => `<option value="${escSvg(m)}" ${m === "Virtual reality (VR)" ? "selected" : ""}>${escSvg(m)}</option>`)
            .join("");
          return `<optgroup label="${escSvg(cls)}">${opts}</optgroup>`;
        })
        .join("");
    }
    renderBubbleProfile();
  }

  function resetBubbleCallout() {
    const el = document.getElementById("bubble-detail");
    if (!el) return;
    el.textContent =
      LANG === "en"
        ? "Hover or click any bubble above to inspect exact pooled effect size, raw metric, eNNT/ARD, study count (k), GRADE certainty, and source review."
        : "将鼠标悬停或点击上方任意气泡，即可查看合并效应量、原始指标、eNNT/ARD、纳入试验数 (k)、双轨 GRADE 确定性及来源综述。";
  }

  window.renderBubbleProfile = function () {
    resetBubbleCallout();
    if (ACTIVE_MODULE === "nonpharm") {
      renderNonPharmBubbleProfile();
      return;
    }
    const drug = document.getElementById("bub-drug").value;
    const plaRows = DB_PHARM.dedup_placebo_all_tiers.filter((r) => r.drug_clean === drug);
    const actRows = DB_PHARM.dedup_active_head2head.filter((r) => r.comparison.toLowerCase().includes(drug.toLowerCase()));

    const colSet = ["vs Placebo"];
    actRows.forEach((r) => colSet.push(r.comparison));
    const cols = Array.from(new Set(colSet));

    const outOrder = [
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
    ];

    const grid = layoutBubbleSvgGrid(cols, outOrder, 210);
    const gradeStroke = { High: 3.4, Moderate: 2.5, Low: 1.5, "Very low": 0.9 };
    let svg = grid.headerSvg;

    outOrder.forEach((outName, ri) => {
      const cy = grid.TOP_H + ri * grid.ROW_H + grid.ROW_H * 0.5;
      svg += `<line x1="12" y1="${cy}" x2="${grid.W_LEFT + cols.length * grid.COL_W + 16}" y2="${cy}" stroke="#F1F5F9" stroke-width="1"/>`;
      svg += `<text x="${grid.W_LEFT - 16}" y="${cy + 4}" text-anchor="end" font-size="13" font-weight="500" fill="#334155">${escSvg(outName)}</text>`;

      const pMatch = plaRows.find((r) => r.outcome === outName);
      if (pMatch) {
        const cx = grid.W_LEFT + grid.COL_W * 0.5;
        svg += buildBubbleCircle(cx, cy, pMatch.significance, parseFloat(pMatch.es_value), parseInt(pMatch.n_studies, 10), pMatch.GRADE, pMatch.effect_size_str, pMatch.source_paper, outName, "vs Placebo", gradeStroke);
      }

      cols.slice(1).forEach((compStr, idx) => {
        const aMatch = actRows.find((r) => {
          if (r.comparison !== compStr) return false;
          if ((r.outcome_column === "ED" || r.outcome_column === "EA") && outName === "ED/EA incidence") return true;
          if (r.outcome_column === "PAED" && outName === "ED/EA severity (PAED)") return true;
          return false;
        });
        if (aMatch) {
          const cx = grid.W_LEFT + (idx + 1) * grid.COL_W + grid.COL_W * 0.5;
          const startsWithDrug = aMatch.comparison.toLowerCase().startsWith(drug.toLowerCase());
          let sig = aMatch.significance;
          if (!startsWithDrug && sig === "+") sig = "-";
          else if (!startsWithDrug && sig === "-") sig = "+";
          svg += buildBubbleCircle(cx, cy, sig, 0.5, parseInt(aMatch.k_dir, 10), aMatch.GRADE, `eSMD = ${aMatch.effect_size} (eNNT=${aMatch.eNNT})`, aMatch.source_paper, outName, compStr, gradeStroke);
        }
      });
    });

    svg += `</svg>`;
    document.getElementById("bubble-svg-wrap").innerHTML = svg;
  };

  function renderNonPharmBubbleProfile() {
    const mod = document.getElementById("bub-drug").value;
    const prof = DB_NONPHARM.bubble_profiles[mod];
    if (!prof) return;

    const cols = prof.columns.map((c) => c.label);
    const outOrder = prof.outcomes;
    const grid = layoutBubbleSvgGrid(cols, outOrder, 215);
    const gradeStroke = { High: 3.4, Moderate: 2.5, Low: 1.5, "Very low": 0.9 };
    let svg = grid.headerSvg;

    outOrder.forEach((outName, ri) => {
      const cy = grid.TOP_H + ri * grid.ROW_H + grid.ROW_H * 0.5;
      svg += `<line x1="12" y1="${cy}" x2="${grid.W_LEFT + cols.length * grid.COL_W + 16}" y2="${cy}" stroke="#F1F5F9" stroke-width="1"/>`;
      svg += `<text x="${grid.W_LEFT - 16}" y="${cy + 4}" text-anchor="end" font-size="13" font-weight="500" fill="#334155">${escSvg(outName)}</text>`;

      prof.columns.forEach((colObj, ci) => {
        const cx = grid.W_LEFT + ci * grid.COL_W + grid.COL_W * 0.5;
        const cell = colObj.cells[outName];
        if (!cell) {
          if (ci === 0) {
            // Explicit hollow NR marker on canonical column so unreported outcomes are visually distinct from null
            svg += `<circle cx="${cx}" cy="${cy}" r="5.2" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.2" stroke-dasharray="2 2"><title>Not reported (NR) in surgical RCT syntheses</title></circle>`;
          }
          return;
        }
        const i2Txt = cell.i2_pct !== null && cell.i2_pct !== undefined ? ` · I²=${cell.i2_pct}%` : "";
        const ardTxt = cell.ard_str ? ` · ARD ${cell.ard_str}` : "";
        const fullStr = `${cell.raw_es} (${cell.es_str}; ${cell.ennt}${ardTxt}${i2Txt}) · Conservative GRADE: ${cell.conservative_grade}`;
        svg += buildBubbleCircle(
          cx,
          cy,
          cell.sig,
          cell.beneficial_mag || Math.abs(cell.proxy_val || 0),
          cell.k,
          cell.grade,
          fullStr,
          `${cell.paper} [${cell.journal}]`,
          cell.outcome,
          `${mod} — ${colObj.label}`,
          gradeStroke
        );
      });
    });

    svg += `</svg>`;
    document.getElementById("bubble-svg-wrap").innerHTML = svg;
  }

  function layoutBubbleSvgGrid(cols, outOrder, W_LEFT) {
    const isTilted = cols.length > 1;
    const COL_W = isTilted ? Math.max(106, Math.min(190, Math.floor(750 / cols.length))) : 240;
    const ROW_H = 40;
    const TILT_DEG = -36;
    const rad = (Math.abs(TILT_DEG) * Math.PI) / 180;
    const sinR = Math.sin(rad);
    const cosR = Math.cos(rad);
    const LINE_GAP = 14.5;
    const fontSpec = "700 12.2px Figtree, Inter, -apple-system, sans-serif";

    const colMeta = cols.map((c, ci) => {
      const cx = W_LEFT + ci * COL_W + COL_W * 0.5;
      const lines = isTilted ? splitComparisonLines(c, 30) : [c];
      const widths = lines.map((ln) => measureSvgLabelWidth(ln, fontSpec, 6.6) + 6);
      return { raw: c, cx, lines, widths };
    });

    let TOP_H = 68;
    let maxRightX = W_LEFT + cols.length * COL_W + 32;

    if (isTilted) {
      let maxUpDist = 48;
      colMeta.forEach((m) => {
        m.widths.forEach((w, li) => {
          const lineOffset = (m.lines.length - 1 - li) * LINE_GAP;
          const up = w * sinR + (lineOffset + 12) * cosR;
          if (up > maxUpDist) maxUpDist = up;
          const right = m.cx + w * cosR + 24;
          if (right > maxRightX) maxRightX = right;
        });
      });
      TOP_H = Math.ceil(maxUpDist) + 36;
    }

    const svgW = Math.ceil(maxRightX);
    const svgH = TOP_H + outOrder.length * ROW_H + 22;
    let headerSvg = `<svg width="100%" viewBox="0 0 ${svgW} ${svgH}" xmlns="http://www.w3.org/2000/svg" style="font-family:var(--font-sans);display:block;max-width:${svgW}px;height:auto;">`;

    const gridTopY = TOP_H - 8;
    const gridBotY = TOP_H + outOrder.length * ROW_H - 4;

    colMeta.forEach((m) => {
      headerSvg += `<line x1="${m.cx}" y1="${gridTopY}" x2="${m.cx}" y2="${gridBotY}" stroke="#EEF2F6" stroke-width="1.2"/>`;
      headerSvg += `<circle cx="${m.cx}" cy="${gridTopY}" r="2.2" fill="#CBD5E1"/>`;

      if (!isTilted) {
        headerSvg += `<text x="${m.cx}" y="${TOP_H - 22}" text-anchor="middle" font-size="13" font-weight="700" font-family="Figtree,sans-serif" fill="#0F172A">${escSvg(m.raw)}</text>`;
      } else {
        const labelX = m.cx - 2;
        const labelY = TOP_H - 18;
        if (m.lines.length === 1) {
          headerSvg += `<text x="${labelX}" y="${labelY}" text-anchor="start" transform="rotate(${TILT_DEG} ${labelX} ${labelY})" font-size="12.5" font-weight="700" font-family="Figtree,sans-serif" fill="#0F172A"><title>${escSvg(m.raw)}</title>${escSvg(m.lines[0])}</text>`;
        } else {
          headerSvg += `<text x="${labelX}" y="${labelY}" text-anchor="start" transform="rotate(${TILT_DEG} ${labelX} ${labelY})" font-size="12" font-weight="700" font-family="Figtree,sans-serif" fill="#0F172A"><title>${escSvg(m.raw)}</title><tspan x="${labelX}" dy="${-LINE_GAP}">${escSvg(m.lines[0])}</tspan><tspan x="${labelX}" dy="${LINE_GAP}" fill="#475569" font-weight="600">${escSvg(m.lines[1])}</tspan></text>`;
        }
      }
    });

    return { headerSvg, W_LEFT, COL_W, ROW_H, TOP_H };
  }

  function buildBubbleCircle(cx, cy, sig, val, k, grade, esStr, paper, outName, compName, gradeStroke) {
    let fill = "#CBD5E1";
    if (sig === "+") fill = Math.abs(val) >= 0.8 ? "#059669" : "#34D399";
    else if (sig === "-") fill = "#EF4444";
    const r = Math.max(8.5, Math.min(16.5, 6.8 + Math.log2((k || 1) + 1) * 1.9));
    const sw = gradeStroke[grade] || 1.3;
    const star = sig === "+" || sig === "-" ? `<text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff">*</text>` : "";
    const detailTxt = escSvg(`${compName} → ${outName}: ${esStr} · k = ${k} RCTs · GRADE: ${grade} · Source: ${paper}`).replace(/'/g, "&#39;");
    return `<g style="cursor:pointer;" onclick="showBubbleDetail('${detailTxt}')" onmouseenter="showBubbleDetail('${detailTxt}')">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="#0F172A" stroke-width="${sw}"/>
      ${star}
    </g>`;
  }

  window.showBubbleDetail = function (txt) {
    const el = document.getElementById("bubble-detail");
    if (el) el.innerHTML = `<strong style="color:${ACTIVE_MODULE === "nonpharm" ? "var(--emerald-600)" : "var(--brand-600)"};">Selected Estimate:</strong> ${txt}`;
  };

  // -------------------------------------------------------------------------
  // 8. View 3: Comparative Forest Plot Explorer (Pharm & Non-Pharm/EEG)
  // -------------------------------------------------------------------------
  function initForestModes() {
    const modeSel = document.getElementById("for-mode");
    if (!modeSel) return;
    if (ACTIVE_MODULE === "pharm") {
      modeSel.innerHTML = LANG === "en"
        ? `<option value="PLACEBO">vs Placebo (All 11 Core Outcomes)</option>
           <option value="PRIMARY_MATRIX">vs Placebo (ED / EA / PAED Split)</option>
           <option value="ACTIVE">Direct Head-to-Head Active (k_dir ≥ 2)</option>`
        : `<option value="PLACEBO">对比安慰剂（全部 11 项核心结局）</option>
           <option value="PRIMARY_MATRIX">对比安慰剂（ED / EA / PAED 分列）</option>
           <option value="ACTIVE">活性药物直接头对头比较 (k_dir ≥ 2)</option>`;
    } else {
      modeSel.innerHTML = LANG === "en"
        ? `<option value="NP_CANONICAL">vs Usual Care — Canonical Synthesis (77 PICOs)</option>
           <option value="NP_DISCORDANCE">Cross-Synthesis Discordance & Active Audit (Fig. 3B)</option>
           <option value="NP_ALL90">All 90 Cataloged Estimates (Canonical + Sensitivity)</option>`
        : `<option value="NP_CANONICAL">对比常规照护 — 去重主比较（77 项 PICO）</option>
           <option value="NP_DISCORDANCE">跨综述分歧核查与活性对照（VR 悖论 / EEG vs BIS）</option>
           <option value="NP_ALL90">全部 90 条目录效应量（主分析 + 敏感性复核）</option>`;
    }
  }

  window.updateForestOutcomes = function () {
    const mode = document.getElementById("for-mode").value;
    const sel = document.getElementById("for-outcome");
    if (!sel) return;

    if (ACTIVE_MODULE === "pharm") {
      const opts = mode === "PLACEBO" ? Array.from(new Set(DB_PHARM.dedup_placebo_all_tiers.map((r) => r.outcome))) : ["ED", "EA", "PAED"];
      const labels = {
        ED: "Emergence Delirium (ED, incidence)",
        EA: "Emergence Agitation (EA, incidence)",
        PAED: "Delirium / Agitation Severity (PAED & scales)",
      };
      sel.innerHTML = opts.map((o) => `<option value="${escSvg(o)}">${escSvg(labels[o] || o)}</option>`).join("");
    } else {
      if (mode === "NP_DISCORDANCE") {
        sel.innerHTML = LANG === "en"
          ? `<option value="DISC_ED">ED / EA Incidence (VR Paradox, Video, Acupoint, EEG)</option>
             <option value="DISC_PAED">PAED Delirium Severity (Active & Cross-Review VR/EEG/BIS)</option>
             <option value="DISC_REC">Recovery / Extubation / PACU Time (MD in minutes)</option>`
          : `<option value="DISC_ED">ED / EA 发生率（VR 悖论、2D 视频、穴位、EEG 跨综述核查）</option>
             <option value="DISC_PAED">PAED 谵妄严重度（活性对照及 VR / EEG / BIS 分歧）</option>
             <option value="DISC_REC">拔管与 PACU 停留恢复时间（原始均数差 MD，分钟）</option>`;
      } else {
        const pool = mode === "NP_CANONICAL" ? DB_NONPHARM.forest_usual_all : DB_NONPHARM.all_estimates;
        const order = [
          "ED/EA incidence",
          "ED/EA severity (PAED)",
          "Preoperative anxiety",
          "Induction compliance",
          "Postoperative pain",
          "Rescue analgesia",
          "Extubation time",
          "PACU stay",
          "Caregiver outcomes",
        ];
        const available = order.filter((o) => pool.some((r) => r.outcome_group === o));
        sel.innerHTML = available.map((o) => `<option value="${escSvg(o)}">${escSvg(o)}</option>`).join("");
      }
    }
  };

  window.renderInteractiveForest = function () {
    if (ACTIVE_MODULE === "nonpharm") {
      renderNonPharmForest();
      return;
    }
    const rawChip = document.getElementById("for-rawmd-chip");
    if (rawChip) rawChip.style.display = "none";

    const mode = document.getElementById("for-mode").value;
    const out = document.getElementById("for-outcome").value;
    const sortBy = document.getElementById("for-sort").value;

    let items = [];
    if (mode === "PLACEBO") {
      items = DB_PHARM.dedup_placebo_all_tiers
        .filter((r) => r.outcome === out && r.metric === "eSMD")
        .map((r) => ({
          cls: r.drug_class,
          name: r.drug_clean,
          val: parseFloat(r.es_value),
          lo: parseFloat(r.ci_low),
          hi: parseFloat(r.ci_high),
          sig: r.significance,
          k: parseInt(r.n_studies, 10),
          grade: r.GRADE,
          paper: r.source_paper,
          isRawMd: false,
        }));
    } else if (mode === "PRIMARY_MATRIX") {
      items = DB_PHARM.dedup_primary_matrix
        .filter((r) => r.outcome_column === out && r.metric === "eSMD")
        .map((r) => {
          const m = r.effect_size.match(/([-\d.]+)\s*\[([-\d.]+),\s*([-\d.]+)\]/);
          return {
            cls: r.drug_class,
            name: r.drug,
            val: parseFloat(m[1]),
            lo: parseFloat(m[2]),
            hi: parseFloat(m[3]),
            sig: r.significance,
            k: parseInt(r.n_studies, 10),
            grade: r.GRADE,
            paper: r.source_paper,
            isRawMd: false,
          };
        });
    } else {
      items = DB_PHARM.dedup_active_head2head
        .filter((r) => r.outcome_column === out)
        .map((r) => {
          const m = r.effect_size.match(/([-\d.]+)\s*\[([-\d.]+),\s*([-\d.]+)\]/);
          return {
            cls: r.theme,
            name: r.comparison,
            val: parseFloat(m[1]),
            lo: parseFloat(m[2]),
            hi: parseFloat(m[3]),
            sig: r.significance,
            k: parseInt(r.k_dir, 10),
            grade: r.GRADE,
            paper: r.source_paper,
            isRawMd: false,
          };
        });
    }

    drawForestSvg(items, sortBy, {
      pureRawMdMode: false,
      xHeader: "Equivalent Standardised Mean Difference (95% CI)",
      valHeader: "eSMD (95% CI)",
      xCaption: "Equivalent standardised mean difference (values > 0 favour intervention)",
    });
  };

  function renderNonPharmForest() {
    const mode = document.getElementById("for-mode").value;
    const out = document.getElementById("for-outcome").value;
    const sortBy = document.getElementById("for-sort").value;

    let rawRows = [];
    if (mode === "NP_DISCORDANCE") {
      if (out === "DISC_ED") {
        rawRows = DB_NONPHARM.forest_discordance.filter((r) => r.outcome_group === "ED/EA incidence" || r.outcome_group === "Rescue analgesia");
      } else if (out === "DISC_PAED") {
        rawRows = DB_NONPHARM.forest_discordance.filter((r) => r.outcome_group === "ED/EA severity (PAED)");
      } else {
        rawRows = DB_NONPHARM.forest_discordance.filter((r) => r.outcome_group === "Extubation time" || r.outcome_group === "PACU stay");
      }
    } else {
      const pool = mode === "NP_CANONICAL" ? DB_NONPHARM.forest_usual_all : DB_NONPHARM.all_estimates;
      rawRows = pool.filter((r) => r.outcome_group === out);
    }

    const allAreMd = rawRows.length > 0 && rawRows.every((r) => r.metric === "MD");
    const anyRawMdInMixed = !allAreMd && rawRows.some((r) => r.metric === "MD");
    const rawChip = document.getElementById("for-rawmd-chip");
    if (rawChip) rawChip.style.display = anyRawMdInMixed ? "inline-flex" : "none";

    const items = rawRows.map((r) => {
      const labelBase = mode === "NP_DISCORDANCE"
        ? r.discordance_label
        : mode === "NP_ALL90"
          ? `${r.modality_clean} (${r.review_short}${r.is_active_comparator ? " vs " + r.comparator : ""})`
          : r.modality_clean !== r.intervention && r.intervention.includes("EC")
            ? r.modality_clean
            : `${r.modality_clean}${r.metric === "MD" && !allAreMd ? " [raw MD]" : ""}`;

      if (allAreMd) {
        return {
          cls: r.discordance_group || r.modality_class,
          name: labelBase,
          val: r.val,
          lo: r.lo,
          hi: r.hi,
          sortVal: r.proxy_val,
          sig: r.stat_sig ? "+" : "ns",
          k: r.k,
          grade: r.grade,
          paper: r.paper,
          isRawMd: false,
          dispText: `MD ${r.val.toFixed(2)} (${r.lo.toFixed(2)} to ${r.hi.toFixed(2)})`,
          rawTooltip: `${r.raw_es} · Conservative GRADE: ${r.conservative_grade}`,
        };
      }

      if (r.metric === "MD") {
        return {
          cls: r.discordance_group || r.modality_class,
          name: labelBase,
          val: r.proxy_val,
          lo: r.proxy_val,
          hi: r.proxy_val,
          sortVal: r.proxy_val,
          sig: r.stat_sig ? "+" : "ns",
          k: r.k,
          grade: r.grade,
          paper: r.paper,
          isRawMd: true,
          dispText: `MD ${r.val.toFixed(2)} (${r.lo.toFixed(2)} to ${r.hi.toFixed(2)})`,
          rawTooltip: `${r.raw_es} (unstandardized raw MD without pooled SD) · Conservative GRADE: ${r.conservative_grade}`,
        };
      }

      return {
        cls: r.discordance_group || r.modality_class,
        name: labelBase,
        val: r.val,
        lo: r.lo,
        hi: r.hi,
        sortVal: r.val,
        sig: r.sig,
        k: r.k,
        grade: r.grade,
        paper: r.paper,
        isRawMd: false,
        dispText: `${r.val.toFixed(2)} (${r.lo.toFixed(2)} to ${r.hi.toFixed(2)})`,
        rawTooltip: `${r.raw_es} ${r.ard_str ? "· ARD " + r.ard_str : ""} · Conservative GRADE: ${r.conservative_grade}`,
      };
    });

    drawForestSvg(items, mode === "NP_DISCORDANCE" ? "KEEP" : sortBy, {
      pureRawMdMode: allAreMd,
      xHeader: allAreMd ? "Raw Mean Difference, MD (95% CI)" : "Harmonised Effect Size, eSMD (95% CI)",
      valHeader: allAreMd ? "MD (95% CI)" : "eSMD / Raw MD (95% CI)",
      xCaption: allAreMd
        ? "Raw mean difference (values < 0 indicate faster recovery / lower score favouring intervention)"
        : "Harmonised eSMD = −ln(OR_eq)/1.81 (RR converted to equivalent OR at baseline risk p0) or −SMD (values > 0 favour intervention; ▲ marks raw MD)",
    });
  }

  function drawForestSvg(items, sortBy, cfg) {
    if (sortBy === "ES_DESC") items.sort((a, b) => (b.sortVal ?? b.val) - (a.sortVal ?? a.val));
    else if (sortBy === "K_DESC") items.sort((a, b) => b.k - a.k);
    else if (sortBy === "CLASS") items.sort((a, b) => a.cls.localeCompare(b.cls) || (b.sortVal ?? b.val) - (a.sortVal ?? a.val));

    const hasWrappedName = items.some((it) => it.name.length > 36);
    const ROW_H = hasWrappedName ? 41 : 35;
    const TOP_H = 44;
    const BOT_H = 54;
    const X_LBL = 12;
    const X_BOX0 = 335;
    const X_BOX1 = 725;
    const svgW = 1180;
    const svgH = TOP_H + Math.max(1, items.length) * ROW_H + BOT_H;

    let clampMin = -1.0;
    let clampMax = 2.6;
    if (cfg.pureRawMdMode && items.length) {
      const loMin = Math.min(0, ...items.map((d) => d.lo));
      const hiMax = Math.max(0.5, ...items.map((d) => d.hi));
      const pad = Math.max(0.6, (hiMax - loMin) * 0.12);
      clampMin = Math.floor((loMin - pad) * 2) / 2;
      clampMax = Math.ceil((hiMax + pad) * 2) / 2;
    } else if (items.length) {
      const minX = Math.min(-0.8, ...items.map((d) => d.lo)) - 0.15;
      const maxX = Math.max(2.0, ...items.map((d) => d.hi)) + 0.15;
      clampMin = Math.max(-2.2, minX);
      clampMax = Math.min(3.6, maxX);
    }

    const scaleX = (v) => {
      const vc = Math.max(clampMin, Math.min(clampMax, v));
      return X_BOX0 + ((vc - clampMin) / (clampMax - clampMin)) * (X_BOX1 - X_BOX0);
    };

    let svg = `<svg width="100%" viewBox="0 0 ${svgW} ${svgH}" xmlns="http://www.w3.org/2000/svg" style="font-family:var(--font-sans);max-width:${svgW}px;">`;
    svg += `<text x="${X_LBL}" y="26" font-size="12.5" font-weight="700" font-family="Figtree,sans-serif" fill="#0F172A">Intervention / Comparison</text>`;
    svg += `<text x="${0.5 * (X_BOX0 + X_BOX1)}" y="26" text-anchor="middle" font-size="12.5" font-weight="700" font-family="Figtree,sans-serif" fill="#0F172A">${escSvg(cfg.xHeader)}</text>`;
    svg += `<text x="832" y="26" text-anchor="middle" font-size="12.5" font-weight="700" font-family="Figtree,sans-serif" fill="#0F172A">${escSvg(cfg.valHeader)}</text>`;
    svg += `<text x="962" y="26" text-anchor="middle" font-size="12.5" font-weight="700" font-family="Figtree,sans-serif" fill="#0F172A">k · GRADE</text>`;
    svg += `<text x="1085" y="26" text-anchor="middle" font-size="12.5" font-weight="700" font-family="Figtree,sans-serif" fill="#0F172A">Source Review</text>`;

    const boxH = Math.max(1, items.length) * ROW_H;
    svg += `<rect x="${X_BOX0}" y="${TOP_H}" width="${X_BOX1 - X_BOX0}" height="${boxH}" fill="#FFFFFF" stroke="#64748B" stroke-width="1"/>`;
    const xZero = scaleX(0);
    svg += `<line x1="${xZero}" y1="${TOP_H}" x2="${xZero}" y2="${TOP_H + boxH}" stroke="#F08080" stroke-width="1.3"/>`;

    items.forEach((it, idx) => {
      const yMid = TOP_H + idx * ROW_H + ROW_H * 0.5;
      const yLine = TOP_H + (idx + 1) * ROW_H;
      if (idx < items.length - 1) {
        svg += `<line x1="${X_LBL}" y1="${yLine}" x2="${svgW - 10}" y2="${yLine}" stroke="#E2E8F0" stroke-width="0.8"/>`;
      }
      const isSig = it.sig === "+" || it.sig === "-";
      const col = isSig ? "#0072B2" : "#E68A00";
      const xm = scaleX(it.val);

      const nameLines = splitComparisonLines(it.name, 38);
      const titleTag = it.rawTooltip ? `<title>${escSvg(it.rawTooltip)}</title>` : "";
      if (nameLines.length === 1) {
        svg += `<text x="${X_LBL}" y="${yMid + 4.5}" font-size="12.8" fill="#1E293B" font-weight="${isSig ? "600" : "400"}">${titleTag}${escSvg(nameLines[0])}</text>`;
      } else {
        svg += `<text x="${X_LBL}" y="${yMid - 2.5}" font-size="12.2" fill="#1E293B" font-weight="${isSig ? "600" : "400"}">${titleTag}<tspan x="${X_LBL}" dy="0">${escSvg(nameLines[0])}</tspan><tspan x="${X_LBL}" dy="14.5" fill="#475569">${escSvg(nameLines[1])}</tspan></text>`;
      }

      if (it.isRawMd) {
        if (isSig) {
          svg += `<polygon points="${xm},${yMid - 5.8} ${xm + 5.6},${yMid + 4.8} ${xm - 5.6},${yMid + 4.8}" fill="${col}">${titleTag}</polygon>`;
        } else {
          svg += `<rect x="${xm - 4.3}" y="${yMid - 4.3}" width="8.6" height="8.6" fill="${col}">${titleTag}</rect>`;
        }
      } else {
        const x1 = scaleX(it.lo);
        const x2 = scaleX(it.hi);
        svg += `<line x1="${x1}" y1="${yMid}" x2="${x2}" y2="${yMid}" stroke="${col}" stroke-width="1.9"/>`;
        if (isSig) {
          svg += `<polygon points="${xm},${yMid - 5.4} ${xm + 5.4},${yMid} ${xm},${yMid + 5.4} ${xm - 5.4},${yMid}" fill="${col}">${titleTag}</polygon>`;
        } else {
          svg += `<rect x="${xm - 4.3}" y="${yMid - 4.3}" width="8.6" height="8.6" fill="${col}">${titleTag}</rect>`;
        }
      }

      const valTxt = it.dispText || `${it.val.toFixed(2)} (${it.lo.toFixed(2)} to ${it.hi.toFixed(2)})`;
      svg += `<text x="832" y="${yMid + 4.5}" text-anchor="middle" font-size="12.2" fill="#1E293B">${escSvg(valTxt)}</text>`;
      svg += `<text x="962" y="${yMid + 4.5}" text-anchor="middle" font-size="12" fill="#475569">k=${it.k} · ${escSvg(it.grade)}</text>`;
      svg += `<text x="1085" y="${yMid + 4.5}" text-anchor="middle" font-size="11.8" fill="#64748B">${escSvg(it.paper)}</text>`;
    });

    const span = clampMax - clampMin;
    const step = span > 14 ? 5 : span > 7 ? 2 : span > 3.5 ? 0.5 : 0.5;
    const firstTick = Math.ceil(clampMin / step) * step;
    for (let tv = firstTick; tv <= clampMax + 1e-6; tv += step) {
      const rounded = Math.round(tv * 100) / 100;
      const tx = scaleX(rounded);
      svg += `<line x1="${tx}" y1="${TOP_H + boxH}" x2="${tx}" y2="${TOP_H + boxH - 6}" stroke="#64748B" stroke-width="1"/>`;
      svg += `<text x="${tx}" y="${TOP_H + boxH + 18}" text-anchor="middle" font-size="12" fill="#334155">${rounded}</text>`;
    }
    svg += `<text x="${0.5 * (X_BOX0 + X_BOX1)}" y="${TOP_H + boxH + 39}" text-anchor="middle" font-size="12.3" fill="#475569">${escSvg(cfg.xCaption)}</text>`;
    svg += `</svg>`;

    document.getElementById("forest-svg-wrap").innerHTML = svg;
  }

  // -------------------------------------------------------------------------
  // 9. View 4: Preference-Weighted Clinical Decision Tool (Pharm & Non-Pharm)
  // -------------------------------------------------------------------------
  function initSDMControls() {
    const presetGrid = document.getElementById("sdm-preset-grid");
    const consWrap = document.getElementById("sdm-cons-grade-wrap");
    const noteEl = document.getElementById("sdm-method-note");
    if (!presetGrid) return;

    const setLbl = (id, txt) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    };

    if (ACTIVE_MODULE === "pharm") {
      if (consWrap) consWrap.style.display = "none";
      if (noteEl) noteEl.style.display = "none";
      presetGrid.innerHTML = LANG === "en"
        ? `<button class="preset-pill" onclick="applyPreset(95,60,40,50,45)">High-Delirium Risk</button>
           <button class="preset-pill" onclick="applyPreset(75,50,95,60,60)">Fast-Track Day Surgery</button>
           <button class="preset-pill" onclick="applyPreset(80,95,50,70,75)">ENT Tonsillectomy</button>
           <button class="preset-pill" onclick="applyPreset(85,55,55,95,85)">Strabismus (PONV/OCR)</button>`
        : `<button class="preset-pill" onclick="applyPreset(95,60,40,50,45)">高谵妄风险学龄前手术</button>
           <button class="preset-pill" onclick="applyPreset(75,50,95,60,60)">日间快通道手术</button>
           <button class="preset-pill" onclick="applyPreset(80,95,50,70,75)">耳鼻喉扁桃体/腺样体切除</button>
           <button class="preset-pill" onclick="applyPreset(85,55,55,95,85)">眼科斜视手术 (防呕吐/OCR)</button>`;
      setLbl("lbl-w1", LANG === "en" ? "1. Prevent ED / EA & Severity" : "1. 预防苏醒期谵妄 / 躁动 (ED/EA)");
      setLbl("lbl-w2", LANG === "en" ? "2. Postoperative Analgesia / Rescue" : "2. 增强术后镇痛 / 减少补救镇痛");
      setLbl("lbl-w3", LANG === "en" ? "3. Avoid Emergence / PACU Delay" : "3. 避免拔管与 PACU 苏醒延迟");
      setLbl("lbl-w4", LANG === "en" ? "4. Prevent PONV" : "4. 预防术后恶心呕吐 (PONV)");
      setLbl("lbl-w5", LANG === "en" ? "5. Avoid Bradycardia / Airway AEs" : "5. 避免心动过缓 / 喉痉挛等不良事件");
      applyPreset(90, 65, 60, 50, 55);
    } else {
      if (consWrap) consWrap.style.display = "flex";
      if (noteEl) {
        noteEl.style.display = "block";
        noteEl.innerHTML = LANG === "en"
          ? `Exploratory decision aid: <strong>(x/5)</strong> denotes reported domains; <strong>NR</strong> marks unreported outcomes (contributes 0, never treated as proven benefit).`
          : `探索性决策辅助说明：<strong>(x/5)</strong> 代表该方案已有证据覆盖的结局维度数；<strong>NR</strong> 代表原始文献未报告（计为 0 分，绝不视为已证实获益）。`;
      }
      setLbl("lbl-cons-grade", LANG === "en" ? "Use Conservative 5-Domain GRADE sensitivity" : "切换为保守 5 域 GRADE 敏感性权重");
      presetGrid.innerHTML = LANG === "en"
        ? `<button class="preset-pill" onclick="applyPreset(95,90,75,45,65)">Preschool ENT / Eye</button>
           <button class="preset-pill" onclick="applyPreset(80,60,85,95,80)">Fast-Track Day Surgery</button>
           <button class="preset-pill" onclick="applyPreset(85,95,60,50,95)">Nurse-Led Family Care</button>
           <button class="preset-pill" onclick="applyPreset(95,30,65,95,40)">Anaesthetic-Sparing OR</button>`
        : `<button class="preset-pill" onclick="applyPreset(95,90,75,45,65)">学龄前眼科/耳鼻喉 (高焦虑谵妄)</button>
           <button class="preset-pill" onclick="applyPreset(80,60,85,95,80)">高周转日间手术 (快苏醒优先)</button>
           <button class="preset-pill" onclick="applyPreset(85,95,60,50,95)">以家庭为中心的术前护理路径</button>
           <button class="preset-pill" onclick="applyPreset(95,30,65,95,40)">术中节俭麻醉与快速拔管路径</button>`;
      setLbl("lbl-w1", LANG === "en" ? "1. Prevent ED / EA & PAED Severity" : "1. 预防苏醒期谵妄及降低 PAED 评分");
      setLbl("lbl-w2", LANG === "en" ? "2. Alleviate Preop Anxiety & Induction" : "2. 缓解术前焦虑及提升麻醉诱导配合度");
      setLbl("lbl-w3", LANG === "en" ? "3. Postoperative Analgesia & Comfort" : "3. 减轻术后疼痛与不适");
      setLbl("lbl-w4", LANG === "en" ? "4. Accelerate Extubation & PACU Stay" : "4. 缩短拔管与 PACU 恢复停留时间");
      setLbl("lbl-w5", LANG === "en" ? "5. Caregiver Anxiety & Rescue Sparing" : "5. 缓解家属焦虑及减少 PACU 补救用药");
      applyPreset(95, 90, 75, 45, 65);
    }
  }

  window.applyPreset = function (a, b, c, d, e) {
    document.getElementById("w1").value = a;
    document.getElementById("w2").value = b;
    document.getElementById("w3").value = c;
    document.getElementById("w4").value = d;
    document.getElementById("w5").value = e;
    renderSDM();
  };

  window.renderSDM = function () {
    const w1 = parseInt(document.getElementById("w1").value, 10);
    const w2 = parseInt(document.getElementById("w2").value, 10);
    const w3 = parseInt(document.getElementById("w3").value, 10);
    const w4 = parseInt(document.getElementById("w4").value, 10);
    const w5 = parseInt(document.getElementById("w5").value, 10);
    const useGrade = document.getElementById("sdm-grade-wt").checked;

    document.getElementById("val-w1").textContent = w1;
    document.getElementById("val-w2").textContent = w2;
    document.getElementById("val-w3").textContent = w3;
    document.getElementById("val-w4").textContent = w4;
    document.getElementById("val-w5").textContent = w5;

    const gradeMult = { High: 1.0, Moderate: 0.88, Low: 0.72, "Very low": 0.55 };

    if (ACTIVE_MODULE === "nonpharm") {
      const useCons = document.getElementById("sdm-cons-grade") && document.getElementById("sdm-cons-grade").checked;
      const weights = [w1, w2, w3, w4, w5];
      const domKeys = ["edea", "anxiety", "pain", "recovery", "caregiver"];
      const wSum = Math.max(1, w1 + w2 + w3 + w4 + w5);

      const scored = (DB_NONPHARM.sdm_modalities || []).map((m) => {
        const domScores = domKeys.map((dk) => {
          const d = m.domains[dk];
          if (!d || !d.reported) return { reported: false, score: 0 };
          const g = useCons ? d.conservative_grade : d.grade;
          const gm = useGrade ? gradeMult[g] || 0.55 : 1.0;
          const sc = d.stat_sig ? d.norm_mag * gm : 0.0;
          return {
            reported: true,
            stat_sig: d.stat_sig,
            score: sc,
            grade: g,
            tooltip: `${d.outcome}: ${d.raw_es} (${d.paper}) · GRADE: ${g}`,
          };
        });
        const net = domScores.reduce((acc, ds, i) => acc + weights[i] * ds.score, 0) / wSum;
        return {
          modality: m.modality,
          cls: m.modality_class,
          coverage: m.coverage,
          net,
          domScores,
        };
      });

      scored.sort((a, b) => b.net - a.net || b.coverage - a.coverage);
      const maxNet = Math.max(0.01, ...scored.map((x) => Math.abs(x.net)));

      let html = `<table class="ebi-table"><thead><tr>
        <th>Rank</th><th>Modality (Coverage)</th><th>Care Class</th>
        <th>Exploratory Preference Index</th>
        <th>ED/EA</th><th>Anxiety</th><th>Pain</th><th>Recovery</th><th>Care/Rescue</th>
      </tr></thead><tbody>`;

      const fmtDom = (ds) => {
        if (!ds.reported) return `<span class="nr-chip" title="Not reported in surgical RCT syntheses">NR</span>`;
        if (!ds.stat_sig) return `<span class="es-ns" title="${escSvg(ds.tooltip)}">0.00 (ns)</span>`;
        return `<span class="es-pos" title="${escSvg(ds.tooltip)}">+${ds.score.toFixed(2)}*</span>`;
      };

      scored.forEach((it, idx) => {
        const pct = Math.max(5, Math.round((Math.max(0, it.net) / maxNet) * 100));
        html += `<tr>
          <td><span style="font-family:var(--font-display);font-weight:800;color:${idx < 3 ? "var(--emerald-600)" : "var(--slate-500)"};">#${idx + 1}</span></td>
          <td><strong style="color:var(--slate-900);">${escSvg(it.modality)}</strong><span class="cov-pill">${it.coverage}/5</span></td>
          <td style="font-size:12.5px;color:var(--slate-500);">${escSvg(it.cls)}</td>
          <td style="min-width:155px;">
            <div style="display:flex;align-items:center;gap:8px;">
              <div style="flex:1;background:#ECFDF5;height:9px;border-radius:99px;overflow:hidden;">
                <div style="width:${pct}%;background:linear-gradient(90deg,#10B981,#4F46E5);height:9px;border-radius:99px;"></div>
              </div>
              <strong style="font-size:12px;min-width:40px;color:var(--slate-900);">+${it.net.toFixed(2)}</strong>
            </div>
          </td>
          <td>${fmtDom(it.domScores[0])}</td>
          <td>${fmtDom(it.domScores[1])}</td>
          <td>${fmtDom(it.domScores[2])}</td>
          <td>${fmtDom(it.domScores[3])}</td>
          <td>${fmtDom(it.domScores[4])}</td>
        </tr>`;
      });
      html += `</tbody></table>`;
      document.getElementById("sdm-results").innerHTML = html;
      return;
    }

    // Pharmacological SDM (100% preserved)
    const byDrug = {};
    DB_PHARM.dedup_placebo_all_tiers.forEach((r) => {
      if (r.drug_class === "Combination regimens") return;
      if (!byDrug[r.drug_clean]) byDrug[r.drug_clean] = { cls: r.drug_class, rows: [] };
      byDrug[r.drug_clean].rows.push(r);
    });

    const scored = Object.keys(byDrug).map((drug) => {
      const rows = byDrug[drug].rows;
      const getDimScore = (outcomes) => {
        const sub = rows.filter((r) => outcomes.includes(r.outcome));
        if (!sub.length) return 0;
        let sum = 0;
        sub.forEach((r) => {
          let v = r.metric === "eSMD" ? Math.max(-1.5, Math.min(1.8, parseFloat(r.es_value))) : r.significance === "+" ? 0.5 : r.significance === "-" ? -0.5 : 0;
          if (r.significance === "ns") v *= 0.25;
          const gm = useGrade ? gradeMult[r.GRADE] || 0.7 : 1.0;
          sum += v * gm;
        });
        return sum / sub.length;
      };

      const s1 = getDimScore(["ED/EA incidence", "Severe ED/EA", "ED/EA severity (PAED)"]);
      const s2 = getDimScore(["Postoperative pain", "Rescue analgesia"]);
      const s3 = getDimScore(["Extubation time", "Emergence time", "PACU stay"]);
      const s4 = getDimScore(["PONV"]);
      const s5 = getDimScore(["Bradycardia", "Laryngospasm"]);
      const wSum = Math.max(1, w1 + w2 + w3 + w4 + w5);
      const net = (w1 * s1 + w2 * s2 + w3 * s3 + w4 * s4 + w5 * s5) / wSum;
      return { drug, cls: byDrug[drug].cls, net, s1, s2, s3, s4, s5 };
    });

    scored.sort((a, b) => b.net - a.net);
    const maxNet = Math.max(0.01, ...scored.map((x) => Math.abs(x.net)));

    let html = `<table class="ebi-table"><thead><tr>
      <th>Rank</th><th>Agent</th><th>Pharmacological Class</th>
      <th>Preference-Weighted Net Utility</th>
      <th>ED/EA</th><th>Pain</th><th>Recovery</th><th>PONV</th><th>AEs</th>
    </tr></thead><tbody>`;

    scored.forEach((it, idx) => {
      const pct = Math.max(5, Math.round((Math.max(0, it.net) / maxNet) * 100));
      const fmt = (v) => (v > 0.05 ? `<span class="es-pos">+${v.toFixed(2)}</span>` : v < -0.05 ? `<span class="es-neg">${v.toFixed(2)}</span>` : `<span class="es-ns">${v.toFixed(2)}</span>`);
      html += `<tr>
        <td><span style="font-family:var(--font-display);font-weight:800;color:${idx < 3 ? "var(--brand-600)" : "var(--slate-500)"};">#${idx + 1}</span></td>
        <td><strong style="color:var(--slate-900);">${escSvg(it.drug)}</strong></td>
        <td style="font-size:12.5px;color:var(--slate-500);">${escSvg(it.cls)}</td>
        <td style="min-width:215px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <div style="flex:1;background:#EEF2FF;height:9px;border-radius:99px;overflow:hidden;">
              <div style="width:${pct}%;background:linear-gradient(90deg,#6C5CE7,#10B981);height:9px;border-radius:99px;"></div>
            </div>
            <strong style="font-size:12.5px;min-width:46px;color:var(--slate-900);">${it.net >= 0 ? "+" : ""}${it.net.toFixed(2)}</strong>
          </div>
        </td>
        <td>${fmt(it.s1)}</td><td>${fmt(it.s2)}</td><td>${fmt(it.s3)}</td><td>${fmt(it.s4)}</td><td>${fmt(it.s5)}</td>
      </tr>`;
    });
    html += `</tbody></table>`;
    document.getElementById("sdm-results").innerHTML = html;
  };

  // -------------------------------------------------------------------------
  // 10. View 5: Full Filterable Evidence Database + CSV Export
  // -------------------------------------------------------------------------
  let currentFilteredRows = [];

  function gradePill(g, extraTitle) {
    const key = (g || "").split(" ")[0];
    const t = extraTitle ? ` title="${escSvg(extraTitle)}"` : "";
    return `<span class="grade-badge grade-${key}"${t}>${escSvg(g)}</span>`;
  }

  function initDatabaseFilters() {
    const fQ = document.getElementById("f-q");
    const fTier = document.getElementById("f-tier");
    const fComp = document.getElementById("f-comp");
    const fSub = document.getElementById("f-sub");
    if (!fTier || !fComp || !fSub) return;

    if (fQ) {
      fQ.value = "";
      fQ.placeholder = ACTIVE_MODULE === "nonpharm"
        ? (LANG === "en" ? "VR, mother's voice, EEG, BIS, Luo 2025a..." : "搜索 VR、母亲录音、EEG、BIS、作者...")
        : (LANG === "en" ? "Drug, author, surgery, route..." : "搜索药物、作者、术式、给药途径...");
    }

    if (ACTIVE_MODULE === "pharm") {
      fTier.innerHTML = `<option value="ALL">All 3 Domains</option>
        <option value="Primary: ED/EA & Scales">Primary: ED/EA &amp; Scales</option>
        <option value="Secondary: Pain & Rescue">Secondary: Pain &amp; Rescue</option>
        <option value="Safety & Recovery: AEs">Safety &amp; Recovery: AEs</option>`;
      fComp.innerHTML = `<option value="ALL">All Comparators</option>
        <option value="PLACEBO">Placebo / Saline Only</option>
        <option value="ACTIVE">Active Head-to-Head Only</option>`;
      fSub.innerHTML = `<option value="ALL">All (Overall + Subgroups)</option>
        <option value="OVERALL">Overall Estimates Only</option>
        <option value="SUBGROUP">Clinical Subgroups</option>`;
    } else {
      fTier.innerHTML = `<option value="ALL">All 3 Domains (90)</option>
        <option value="Primary: ED/EA & Scales">Primary: ED/EA &amp; PAED Scales</option>
        <option value="Secondary: Anxiety, Compliance & Pain">Secondary: Anxiety, Compliance &amp; Pain</option>
        <option value="Recovery & Caregiver Outcomes">Recovery &amp; Caregiver Outcomes</option>`;
      fComp.innerHTML = `<option value="ALL">All Comparators</option>
        <option value="USUAL">Usual Care / Sham Only</option>
        <option value="ACTIVE">Active Head-to-Head Only</option>`;
      fSub.innerHTML = `<option value="ALL">All 90 (Canonical + Sensitivity)</option>
        <option value="CANONICAL">77 Canonical Deduplicated PICOs</option>
        <option value="SENSITIVITY">13 Cross-Review Sensitivity Checks</option>`;
    }
  }

  window.renderDatabaseTable = function () {
    const q = (document.getElementById("f-q").value || "").trim().toLowerCase();
    const tier = document.getElementById("f-tier").value;
    const comp = document.getElementById("f-comp").value;
    const sub = document.getElementById("f-sub").value;
    const grade = document.getElementById("f-grade").value;
    const thead = document.getElementById("db-thead");
    const tbody = document.getElementById("db-tbody");

    if (ACTIVE_MODULE === "nonpharm") {
      if (thead) {
        thead.innerHTML = `<tr>
          <th>Source Review</th>
          <th>Intervention / Modality</th>
          <th>Comparator</th>
          <th>Outcome</th>
          <th>Synthesis Role &amp; Heterogeneity</th>
          <th>k</th>
          <th>Raw Metric &amp; Harmonised Effect</th>
          <th>ARD / 1,000 or eNNT</th>
          <th>GRADE (Cons.)</th>
          <th>AMSTAR-2</th>
        </tr>`;
      }
      currentFilteredRows = DB_NONPHARM.all_estimates.filter((r) => {
        if (tier !== "ALL" && r.tier !== tier) return false;
        if (comp === "USUAL" && r.is_active_comparator) return false;
        if (comp === "ACTIVE" && !r.is_active_comparator) return false;
        if (sub === "CANONICAL" && !r.canonical) return false;
        if (sub === "SENSITIVITY" && r.canonical) return false;
        if (grade !== "ALL" && r.grade !== grade) return false;
        if (q) {
          const hay = `${r.est_id} ${r.paper} ${r.journal} ${r.modality_class} ${r.modality_clean} ${r.intervention} ${r.comparator} ${r.outcome} ${r.raw_es}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      document.getElementById("db-count-badge").textContent =
        `Showing ${currentFilteredRows.length} of ${DB_NONPHARM.all_estimates.length} verified surgical-RCT estimates (77 canonical PICOs + 13 cross-review replications)`;

      tbody.innerHTML = currentFilteredRows
        .map((r) => {
          const sigCls = r.stat_sig ? "es-pos" : "es-ns";
          const doiLink = `<a href="${escSvg(r.doi)}" target="_blank" rel="noopener" style="font-weight:600;">${escSvg(r.paper)} ↗</a><div style="font-size:11.5px;color:var(--slate-400);">${escSvg(r.journal)}</div>`;
          const i2Badge = r.i2_pct !== null && r.i2_pct !== undefined ? ` · I²=${r.i2_pct}%` : "";
          const roleTxt = `${r.canonical ? "Canonical PICO" : "Cross-review check"} · ${r.modality_class}${i2Badge}`;
          const effDisp = r.metric === "eSMD"
            ? `<div><strong>${escSvg(r.raw_es)}</strong></div><div style="font-size:12px;">${escSvg(r.es_str)}</div>`
            : `<div><strong>${escSvg(r.raw_es)}</strong></div>`;
          const ardOrNnt = r.ard_str ? `<div>ARD ${escSvg(r.ard_str)}</div><div style="font-size:11.5px;color:var(--slate-500);">${escSvg(r.ennt)}</div>` : escSvg(r.ennt);
          return `<tr>
            <td>${doiLink}</td>
            <td><strong style="color:var(--slate-900);">${escSvg(r.intervention)}</strong></td>
            <td>${escSvg(r.comparator)}</td>
            <td>${escSvg(r.outcome)}</td>
            <td style="font-size:12.2px;color:var(--slate-500);">${escSvg(roleTxt)}</td>
            <td><strong>${r.k}</strong></td>
            <td class="${sigCls}">${effDisp}</td>
            <td style="font-size:12.3px;">${ardOrNnt}</td>
            <td>${gradePill(r.grade, `Conservative 5-domain GRADE: ${r.conservative_grade} | Downgrades: ${r.notes}`)} <span style="font-size:11px;color:var(--slate-400);">(${escSvg(r.conservative_grade)})</span></td>
            <td style="font-size:12.5px;">${escSvg(r.amstar)}</td>
          </tr>`;
        })
        .join("");
      return;
    }

    // Pharmacological table (100% preserved)
    if (thead) {
      thead.innerHTML = `<tr>
        <th>Source Review</th>
        <th>Intervention</th>
        <th>Comparator</th>
        <th>Outcome</th>
        <th>Clinical Context / Subgroup</th>
        <th>k</th>
        <th>Harmonised eSMD [95% CI]</th>
        <th>eNNT/H</th>
        <th>GRADE</th>
        <th>AMSTAR-2</th>
      </tr>`;
    }

    currentFilteredRows = DB_PHARM.all_estimates.filter((r) => {
      if (tier !== "ALL" && r.tier !== tier) return false;
      const isPla = r.comparator.toLowerCase().startsWith("placebo");
      if (comp === "PLACEBO" && !isPla) return false;
      if (comp === "ACTIVE" && isPla) return false;
      const isOv = r.subgroup.startsWith("Overall") || r.subgroup.startsWith("Comparator: Placebo");
      if (sub === "OVERALL" && !isOv) return false;
      if (sub === "SUBGROUP" && isOv) return false;
      if (grade !== "ALL" && r.grade !== grade) return false;
      if (q) {
        const hay = `${r.paper} ${r.intervention} ${r.comparator} ${r.outcome} ${r.subgroup} ${r.surgery} ${r.route} ${r.anesthesia}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    document.getElementById("db-count-badge").textContent =
      `Showing ${currentFilteredRows.length} of ${DB_PHARM.all_estimates.length} verified estimates (first 250 rendered; Export CSV downloads all matched)`;

    tbody.innerHTML = currentFilteredRows
      .slice(0, 250)
      .map((r) => {
        const sigCls = r.sig === "+" ? "es-pos" : r.sig === "-" ? "es-neg" : "es-ns";
        const doiLink = r.doi && r.doi.startsWith("http") ? `<a href="${escSvg(r.doi)}" target="_blank" rel="noopener" style="font-weight:600;">${escSvg(r.paper)} ↗</a>` : escSvg(r.paper);
        const ctx = [r.subgroup, r.route !== "Mixed routes" ? r.route : "", r.surgery !== "Mixed surgery" ? r.surgery : ""].filter(Boolean).join(" · ");
        return `<tr>
          <td>${doiLink}</td>
          <td><strong style="color:var(--slate-900);">${escSvg(r.intervention)}</strong></td>
          <td>${escSvg(r.comparator)}</td>
          <td>${escSvg(r.outcome)}</td>
          <td style="font-size:12.5px;color:var(--slate-500);">${escSvg(ctx)}</td>
          <td><strong>${r.k}</strong></td>
          <td class="${sigCls}">${escSvg(r.es_str)}</td>
          <td>${escSvg(r.ennt)}</td>
          <td>${gradePill(r.grade)}</td>
          <td style="font-size:12.5px;">${escSvg(r.amstar)}</td>
        </tr>`;
      })
      .join("");
  };

  window.exportFilteredCSV = function () {
    if (!currentFilteredRows.length) return;
    const cols = ACTIVE_MODULE === "nonpharm"
      ? ["est_id", "paper", "journal", "doi", "design", "modality_class", "intervention", "comparator", "tier", "outcome", "canonical", "k", "i2_pct", "raw_es", "es_str", "ard_str", "ennt", "grade", "conservative_grade", "amstar", "notes"]
      : ["paper", "doi", "design", "intervention", "comparator", "tier", "outcome", "subgroup", "k", "es_str", "ennt", "grade", "amstar"];
    const lines = [cols.join(",")];
    currentFilteredRows.forEach((r) => {
      lines.push(cols.map((c) => `"${String(r[c] ?? "").replace(/"/g, '""')}"`).join(","));
    });
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    const modTag = ACTIVE_MODULE === "nonpharm" ? "NonPharm_EEG" : "Pharmacological";
    a.download = `PREH_EBI_PedED_${modTag}_${currentFilteredRows.length}_estimates.csv`;
    a.click();
  };

  // -------------------------------------------------------------------------
  // 11. View 6: Methodology, CCA Primary-Trial Overlap & AMSTAR-2 Tables
  // -------------------------------------------------------------------------
  function ccaInterp(pct) {
    const pInt = Math.floor(Number(pct) + 0.5);
    if (pInt <= 5) return "Slight overlap (0–5%)";
    if (pInt <= 10) return "Moderate overlap (6–10%)";
    if (pInt <= 15) return "High overlap (11–15%)";
    return "Very high overlap (>15%)";
  }

  function renderMethodsView() {
    const subEl = document.getElementById("meth-sub-summary");
    const protoCard = document.getElementById("meth-protocol-card");
    const oaLinks = document.getElementById("meth-oa-links");
    const ccaSec = document.getElementById("cca-audit-section");
    const ccaBody = document.getElementById("cca-tbody");
    const amHead = document.getElementById("amstar-sec-heading");
    const amThead = document.getElementById("amstar-thead");
    const amTbody = document.getElementById("amstar-tbody");
    if (!amTbody) return;

    if (ACTIVE_MODULE === "nonpharm") {
      if (subEl) {
        subEl.textContent =
          "20 systematically appraised pairwise & network meta-analyses (2022–2026; 4 NMAs + 16 MAs) · 134 unique paediatric RCTs (129 surgical OR RCTs; global CCA = 5.46% [Slight]) · PROSPERO CRD420261538842";
      }
      if (protoCard) {
        protoCard.innerHTML = `
          <h3 style="font-family:var(--font-display);font-size:18px;font-weight:800;color:var(--slate-900);margin-bottom:10px;">
            Non-Pharmacological &amp; EEG/BIS Evidence Synthesis Protocol (PROSPERO CRD420261538842)
          </h3>
          <p style="font-size:13.8px;color:var(--slate-600);line-height:1.68;">
            <strong>1. Dual-Stream Retrieval &amp; Citation Tracking:</strong> Four databases (PubMed/MEDLINE, Embase, Web of Science, Cochrane; 2,409 records) plus backward citation tracking across 853 references yielded 20 eligible quantitative syntheses.<br/>
            <strong>2. Trial-Level Verification &amp; Pure-RCT Re-Pooling:</strong> Non-randomised cohorts were excluded via trial-level re-pooling (DL &amp; REML–mHKSJ re-synthesis of <em>Fu et al., 2026</em> and <em>Baek &amp; Kim, 2024</em>), alongside a 20 × 134 primary-trial CCA overlap audit and three-rule canonical selection sensitivity analysis.<br/>
            <strong>3. Dual 5-Domain GRADE &amp; Multi-Baseline ARD:</strong> Binary effects were converted to equivalent ORs prior to Chinn (2000) transformation and anchored to 20%, 39.8% (empirical median across 9 surgical RCT control pools), and 60% baseline risks alongside Primary and Strict Protocol-Conservative GRADE ratings.
          </p>`;
      }
      if (oaLinks) {
        oaLinks.innerHTML = `
          <a class="oa-dl-pill" href="archive/PREH_PedED_NonPharm_Protocol.pdf" target="_blank" rel="noopener">↓ Non-Pharm Protocol PDF</a>
          <a class="oa-dl-pill" href="archive/Datasets_NonPharm/nonpharm_all_90_verified_estimates.csv" download>↓ 90 Estimates CSV</a>
          <a class="oa-dl-pill" href="archive/Datasets_NonPharm/nonpharm_canonical_77_pico_estimates.csv" download>↓ 77 Canonical CSV</a>
          <a class="oa-dl-pill" href="archive/Datasets_NonPharm/nonpharm_sensitivity_3rules_77_contrasts.csv" download>↓ 3-Rule Sensitivity CSV</a>
          <a class="oa-dl-pill" href="archive/Datasets_NonPharm/nonpharm_cca_20x134_overlap_matrix.csv" download>↓ 20×134 CCA Matrix CSV</a>`;
      }
      if (ccaSec && ccaBody) {
        ccaSec.style.display = "block";
        ccaBody.innerHTML = (DB_NONPHARM.cca_slices || [])
          .map(
            (s) => `<tr>
              <td><strong style="color:var(--slate-900);">${escSvg(s.slice)}</strong></td>
              <td>${s.c}</td>
              <td>${s.N}</td>
              <td>${s.r}</td>
              <td><strong style="color:${s.CCA_pct > 15 ? "var(--rose-600)" : "var(--emerald-600)"};">${Number(s.CCA_pct).toFixed(2)}%</strong></td>
              <td style="font-size:12.5px;color:var(--slate-500);">${escSvg(s.Category || ccaInterp(s.CCA_pct))}</td>
            </tr>`
          )
          .join("");
      }
      if (amHead) {
        amHead.innerHTML = LANG === "en"
          ? `16-Item AMSTAR-2 Appraisal &amp; Trial-Level Verification Across All 20 Reviews
             <span style="font-size:13px;font-weight:500;color:var(--slate-500);margin-left:10px;">
               High: 0 (0.0%) · Moderate: 1 (5.0%) · Low: 3 (15.0%) · Critically Low: 16 (80.0%)
             </span>`
          : `全部 20 篇非药物与术中脑电综述的 16 项 AMSTAR-2 质量评价与原始文献核查
             <span style="font-size:13px;font-weight:500;color:var(--slate-500);margin-left:10px;">
               High: 0 (0.0%) · Moderate: 1 (5.0%) · Low: 3 (15.0%) · Critically Low: 16 (80.0%)
             </span>`;
      }
      if (amThead) {
        amThead.innerHTML = `<tr>
          <th>#</th><th>Included Review</th><th>Design</th><th>RCTs (k)</th><th>Participants (N)</th><th>RCT Span</th>
          <th>AMSTAR-2</th><th>Q2*</th><th>Q4*</th><th>Q7*</th><th>Q9*</th><th>Q11*</th><th>Q13*</th><th>Q15*</th><th>Forensic Audit Note</th>
        </tr>`;
      }
      amTbody.innerHTML = (DB_NONPHARM.studies_amstar2 || [])
        .map(
          (r, i) => `<tr>
          <td>${i + 1}</td>
          <td><a href="${escSvg(r.doi)}" target="_blank" rel="noopener" style="font-weight:700;">${escSvg(r.paper)} ↗</a></td>
          <td>${escSvg(r.design)}</td>
          <td>${r.k_studies}</td>
          <td>${Number(r.N_participants).toLocaleString()}</td>
          <td>${r.orig_min_year}–${r.orig_max_year}</td>
          <td><strong>${escSvg(r.AMSTAR_overall)}</strong></td>
          <td>${escSvg(r.Q2)}</td><td>${escSvg(r.Q4)}</td><td>${escSvg(r.Q7)}</td><td>${escSvg(r.Q9)}</td><td>${escSvg(r.Q11)}</td><td>${escSvg(r.Q13)}</td><td>${escSvg(r.Q15)}</td>
          <td style="font-size:12px;color:var(--slate-500);max-width:340px;">${escSvg(r.forensic_notes)}</td>
        </tr>`
        )
        .join("");
      return;
    }

    // Pharmacological Methods View (100% preserved)
    if (subEl) {
      subEl.textContent =
        "73 systematically appraised pairwise & network meta-analyses (2013–2026) · 100% pure pediatric general-anesthesia RCT verification";
    }
    if (protoCard) {
      protoCard.innerHTML = `
        <h3 style="font-family:var(--font-display);font-size:18px;font-weight:800;color:var(--slate-900);margin-bottom:10px;">
          Pharmacological Triple-Eligibility &amp; Re-Pooling Protocol
        </h3>
        <p style="font-size:14px;color:var(--slate-600);line-height:1.7;">
          <strong>1. Trial-Level Eligibility Audit:</strong> Every primary trial inside all 73 MAs/NMAs was verified individually. Adult trials, non-randomized cohorts, and procedural sedation studies (MRI, GI endoscopy, bronchoscopy) were excluded, with contaminated analyses re-pooled via DerSimonian–Laird random-effects models.<br/>
          <strong>2. Effect-Size Harmonisation:</strong> Binary metrics (OR/RR) were transformed to equivalent standardised mean differences (eSMD) via Chinn (2000) and Kraemer–Kupfer (2006) eNNT/eNNH so <strong>eSMD &gt; 0 consistently reflects clinical benefit</strong>.<br/>
          <strong>3. Quality &amp; Certainty:</strong> Appraised via 16-item AMSTAR-2 and algorithmic GRADE.
        </p>`;
    }
    if (oaLinks) {
      oaLinks.innerHTML = `
        <a class="oa-dl-pill" href="archive/PREH_PedED_Protocol.pdf" target="_blank" rel="noopener">↓ Drug Protocol PDF</a>
        <a class="oa-dl-pill" href="archive/Datasets/ped_ed_ea_full_extracted_1149.csv" download>↓ 1,149 Drug Estimates CSV</a>
        <a class="oa-dl-pill" href="archive/Datasets/included_73_reviews_amstar2.csv" download>↓ 73 Reviews AMSTAR-2 CSV</a>`;
    }
    if (ccaSec) ccaSec.style.display = "none";
    if (amHead) {
      amHead.innerHTML = `AMSTAR-2 Appraisal of All 73 Included Pharmacological Meta-Analyses
        <span style="font-size:13px;font-weight:500;color:var(--slate-500);margin-left:10px;">
          High: 1 (1.4%) · Moderate: 5 (6.8%) · Low: 12 (16.4%) · Critically Low: 55 (75.3%)
        </span>`;
    }
    if (amThead) {
      amThead.innerHTML = `<tr>
        <th>#</th><th>Included Review</th><th>Design</th><th>RCTs (k)</th><th>Participants (N)</th><th>RCT Span</th>
        <th>AMSTAR-2</th><th>Q2*</th><th>Q4*</th><th>Q7*</th><th>Q9*</th><th>Q11*</th><th>Q13*</th><th>Q15*</th>
      </tr>`;
    }
    amTbody.innerHTML = (DB_PHARM.studies_amstar2 || [])
      .map(
        (r, i) => `<tr>
        <td>${i + 1}</td>
        <td><strong style="color:var(--slate-900);">${escSvg(r.paper)}</strong></td>
        <td>${escSvg(r.design)}</td>
        <td>${r.k_studies}</td>
        <td>${Number(r.N_participants).toLocaleString()}</td>
        <td>${r.orig_min_year}–${r.orig_max_year}</td>
        <td><strong>${escSvg(r.AMSTAR_overall)}</strong></td>
        <td>${escSvg(r.Q2)}</td><td>${escSvg(r.Q4)}</td><td>${escSvg(r.Q7)}</td><td>${escSvg(r.Q9)}</td><td>${escSvg(r.Q11)}</td><td>${escSvg(r.Q13)}</td><td>${escSvg(r.Q15)}</td>
      </tr>`
      )
      .join("");
  }

  // -------------------------------------------------------------------------
  // 12. Boot & Deep-Link Parsing
  // -------------------------------------------------------------------------
  function bootFromUrl() {
    const rawHash = (window.location.hash || "").replace(/^#/, "").trim().toLowerCase();
    const params = new URLSearchParams(window.location.search || "");
    const qMod = (params.get("module") || "").toLowerCase();

    let initMod = "pharm";
    let initView = "portal";

    if (qMod === "nonpharm" || rawHash.startsWith("nonpharm")) {
      initMod = "nonpharm";
    } else if (qMod === "pharm" || rawHash.startsWith("pharm")) {
      initMod = "pharm";
    }

    const parts = rawHash.split("/");
    const validViews = ["portal", "bubble", "forest", "sdm", "database", "methods"];
    if (parts.length > 1 && validViews.includes(parts[1])) {
      initView = parts[1];
    } else if (validViews.includes(parts[0])) {
      initView = parts[0];
    }

    renderPlatformsTable();
    window.setKpiScope(initMod === "nonpharm" && rawHash ? "nonpharm" : "all");
    window.setActiveModule(initMod, true);
    if (initView !== "portal") {
      window.switchView(initView, true);
    }
  }

  bootFromUrl();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      renderBubbleProfile();
    });
  }
})();
