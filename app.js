/* ==========================================================================
   PACE-Hub Interactive Engine — U-REACH & EBI Modern Aesthetic Edition
   100% Original JavaScript · Bilingual EN / 中文 · Zero External Dependencies
   ========================================================================== */

(function () {
  "use strict";

  const DB = window.PACE_PED_ED_DATA || {
    all_estimates: [],
    dedup_placebo_all_tiers: [],
    dedup_primary_matrix: [],
    dedup_active_head2head: [],
    studies_amstar2: [],
  };

  let LANG = "en";

  // -------------------------------------------------------------------------
  // 1. Completed EBI-PedED Interactive Modules Showcase (100% Live Data Only)
  //    (Future postoperative complication platforms can be appended here once completed)
  // -------------------------------------------------------------------------
  const PLATFORMS_GROUPS = [
    {
      cat_en: "EBI-PedED · PEDIATRIC EMERGENCE DELIRIUM & AGITATION",
      cat_zh: "EBI-PedED · 儿童全麻苏醒期谵妄与躁动循证平台",
      sub_en: "100% pure pediatric general-anesthesia RCT synthesis across 73 meta-analyses (2013–2026)",
      sub_zh: "基于 73 篇成对与网状 Meta 分析（1,149 条纯手术全麻 RCT 效应量）的四大交互模块",
      rows: [
        {
          code: "Intervention Bubble Matrix",
          dot: "#10B981",
          targetView: "bubble",
          sub_en: "Multi-domain efficacy, analgesia, emergence speed & adverse-event profile per drug",
          sub_zh: "单药在谵妄、镇痛、苏醒拔管速度及心动过缓/PONV 等 11 项结局上的全景气泡图",
          mas: "86 dedup",
          ints: "17 classes",
          pop: "ped",
        },
        {
          code: "Placebo & Head-to-Head Forest Plots",
          dot: "#0072B2",
          targetView: "forest",
          sub_en: "BMJ-format forest comparisons vs placebo (28 regimens) and direct active pairs (k_dir ≥ 2)",
          sub_zh: "28 种干预对比安慰剂及 16 组活性药物直接头对头比较（BMJ 极简网格森林图）",
          mas: "73 MAs",
          ints: "28 + 16 pairs",
          pop: "ped",
        },
        {
          code: "Shared Clinical Decision Tool",
          dot: "#6C5CE7",
          targetView: "sdm",
          sub_en: "Preference-weighted net-utility ranking tailored to surgical & patient risk priorities",
          sub_zh: "基于临床手术场景（扁桃体/斜视/日间快通道等）个体化权重的 15 种单药净获益决策器",
          mas: "5 domains",
          ints: "15 agents",
          pop: "ped",
        },
        {
          code: "Complete Evidence Repository & AMSTAR-2",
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
  ];

  // -------------------------------------------------------------------------
  // 2. Complete EN / 中文 Dictionary
  // -------------------------------------------------------------------------
  const I18N = {
    en: {
      brand_badge: "EBI-PedED",
      nav_portal: "Home",
      nav_bubble: "Intervention Explorer",
      nav_forest: "Forest Comparison",
      nav_sdm: "Clinical Decision Tool",
      nav_db: "Database (1,149)",
      nav_methods: "Methods & Citation",
      btn_platforms_pill: "Explore EBI-PedED",
      hero_pill: "Umbrella-Review · Forensic Re-Pooling · GRADE · Clinical Hub",
      hero_title_html: 'Evidence-Based Interventions for <span class="accent">Pediatric Emergence Delirium</span>',
      hero_desc:
        "An open-access living umbrella-review & clinical knowledge-translation platform synthesizing 73 meta-analyses (1,149 forensically verified surgical general-anesthesia RCT estimates) across 28 perioperative regimens.",
      btn_enter_ped: "Launch Intervention Explorer",
      btn_scroll_plat: "Clinical Decision Tool",
      chip_1: "100% Pure Surgical RCTs",
      chip_2: "AMSTAR-2 & Algorithmic GRADE",
      chip_3: "Open-Access CSV & Visuals",
      stat_modules: "head-to-head drug pairs",
      stat_reviews: "appraised MAs & NMAs",
      stat_estimates: "cleaned RCT estimates",
      stat_drugs: "perioperative regimens",
      stat_pure: "efficacy & safety outcomes",
      plat_pill: "Interactive Evidence Modules",
      matrix_heading: "Explore Pediatric Emergence Delirium & Agitation (EBI-PedED)",
      matrix_sub:
        "Navigate directly into any of the four interactive synthesis interfaces built upon our 73-review, 1,149-estimate pediatric general-anesthesia database.",
      th_plat: "EVIDENCE MODULE",
      th_mas: "EVIDENCE SCOPE",
      th_int: "COVERAGE",
      th_pop: "POPULATION",
      th_explore: "INTERFACE",
      th_oa: "OPEN ACCESS",
      pipeline_foot:
        "Living synthesis roadmap: CRBD/POUR, Postoperative Sleep Disturbance (POSD), Rebound Pain/OIH, POST/PEC, and Post-Anesthetic Shivering are prioritized next.",
      meth_pill: "Methodology & Impact",
      meth_band_title: "How PREH turns fragmented reviews into bedside clarity",
      meth_band_sub: "Adapted from the U-REACH living knowledge-translation framework for perioperative & anesthesia medicine.",
      step1_t: "Comprehensive Umbrella Retrieval",
      step1_d: "Systematic capture of all pairwise and network meta-analyses across perioperative pharmacological and multimodal interventions.",
      step2_t: "Primary-Trial Forensic De-Contamination",
      step2_d: "Every primary study is audited to purge non-RCTs, adult cohorts, or non-surgical sedation trials, re-pooling clean general-anesthesia RCTs.",
      step3_t: "Harmonised eSMD, eNNT & Algorithmic GRADE",
      step3_d: "All binary and continuous outcomes are harmonised onto a common clinical scale alongside AMSTAR-2 and objective GRADE certainty ratings.",
      step4_t: "Stakeholder-Tailored Interactive Hub",
      step4_d: "Multi-outcome bubble matrices, BMJ-grade forest comparisons, and preference-weighted decision tools for anesthesiologists, perioperative care teams, and guideline panels.",
      stk1_t: "For Clinical Anesthesiologists",
      stk1_d: "Compare 28 single and combination regimens simultaneously across delirium reduction, analgesia, extubation speed, PONV, and bradycardia risk.",
      stk1_btn: "Launch Clinical Decision Tool →",
      stk2_t: "For Guideline Panels & Methodologists",
      stk2_d: "Inspect deduplicated best-evidence forest plots (vs placebo and direct head-to-head active comparators) with transparent GRADE downgrade notes.",
      stk2_btn: "Open Forest Plot Explorer →",
      stk3_t: "For Open-Science Researchers",
      stk3_d: "Filter all 1,149 standardized estimates by surgical type, administration route, anesthetic maintenance, and download customized CSV tables.",
      stk3_btn: "Browse 1,149-Estimate Database →",
      tab_bub: "Bubble Profile",
      tab_for: "Forest Plot",
      tab_sdm: "Decision Tool",
      tab_db: "Full Database",
      bub_heading: "Intervention Efficacy & Safety Explorer",
      bub_sub: "Inspect multi-domain clinical benefit, recovery speed, and adverse-event profile for each perioperative agent",
      bub_select: "Select Pharmacological Agent",
      for_heading: "BMJ Comparative Forest Plot Explorer",
      for_sub: "Deduplicated best-evidence estimates harmonised to equivalent standardised mean difference (eSMD > 0 favours intervention)",
      for_mode_lbl: "Comparison Mode",
      for_out_lbl: "Target Clinical Outcome",
      for_sort_lbl: "Sort Order",
      sdm_heading: "Preference-Weighted Clinical Decision Support Tool",
      sdm_sub: "Customize clinical outcome priorities for a specific surgical child to rank 15 core monotherapies by net utility",
      sdm_presets: "Clinical Scenario Presets",
      w_edea: "1. Prevent ED / EA & Severity",
      w_pain: "2. Postoperative Analgesia / Rescue",
      w_recov: "3. Avoid Emergence / PACU Delay",
      w_ponv: "4. Prevent PONV",
      w_ae: "5. Avoid Bradycardia / Airway AEs",
      w_grade_chk: "Weight estimates by GRADE certainty",
      db_heading: "Complete Pediatric ED/EA Evidence Database",
      f_search: "Keyword Search",
      f_tier: "Outcome Domain",
      f_comp: "Comparator Type",
      f_sub: "Analysis Level",
      f_grade: "GRADE Certainty",
      btn_export_csv: "↓ Export CSV",
      meth_heading: "Methodology, Quality Appraisal & Citation Standards",
    },
    zh: {
      brand_badge: "EBI-PedED",
      nav_portal: "门户首页",
      nav_bubble: "单药气泡矩阵",
      nav_forest: "BMJ 森林图对比",
      nav_sdm: "临床选药决策器",
      nav_db: "全量数据库 (1,149)",
      nav_methods: "方法学与引用",
      btn_platforms_pill: "进入交互平台",
      hero_pill: "伞状综述 · 原始研究级清洗 · GRADE 评级 · 床旁转化中心",
      hero_title_html: '<span class="accent">儿童全麻苏醒期谵妄与躁动</span>循证干预决策平台',
      hero_desc:
        "基于 73 篇成对与网状 Meta 分析（1,149 条经原始研究级核查的纯手术全麻 RCT 效应量），覆盖 28 种围术期单药与联合方案，赋能床旁个体化用药决策。",
      btn_enter_ped: "打开单药疗效/安全性气泡图",
      btn_scroll_plat: "打开临床选药决策器",
      chip_1: "100% 纯手术全麻 RCT",
      chip_2: "AMSTAR-2 与算法化 GRADE",
      chip_3: "全库开放检索与 CSV 导出",
      stat_modules: "组活性药头对头比较",
      stat_reviews: "篇精评纳入 MA 与 NMA",
      stat_estimates: "条清洗验证效应量",
      stat_drugs: "种围术期干预方案",
      stat_pure: "项疗效与安全性结局",
      plat_pill: "四大交互模块",
      matrix_heading: "探索儿童全麻苏醒期谵妄与躁动循证模块 (EBI-PedED)",
      matrix_sub: "直接进入基于 73 篇文献、1,149 条效应量构建的四大核心交互分析界面。",
      th_plat: "核心功能模块",
      th_mas: "证据规模",
      th_int: "覆盖范围",
      th_pop: "适用人群",
      th_explore: "交互入口",
      th_oa: "开放获取",
      pipeline_foot: "近期优先推进路线图：导尿管相关膀胱刺激征 (CRBD)、术后睡眠障碍 (POSD)、痛觉过敏与反跳痛 (OIH/RP)、拔管呛咳咽痛 (POST) 及麻醉后寒战 (PAS)。",
      meth_pill: "方法学与转化价值",
      meth_band_title: "PREH 如何将海量碎片化文献转化为床旁清晰决策",
      meth_band_sub: "借鉴 U-REACH 活体循证转化范式，针对围术期与麻醉医学场景深度定制。",
      step1_t: "全量伞状检索与数据提取",
      step1_d: "系统检索围术期单药、多模式镇痛与区域阻滞相关的全部成对 Meta 分析与网状 Meta 分析。",
      step2_t: "原始试验级“去污染”重合并",
      step2_d: "逐篇核查原始文献，剔除成人、非随机对照及门诊检查镇静（如 MRI/胃肠镜）混杂研究，重新合并纯手术全麻 RCT。",
      step3_t: "统一 eSMD / eNNT 换算与客观 GRADE",
      step3_d: "将二分类与连续型结局统一调和至同一效应标尺，并同步完成 AMSTAR-2 质量精评与算法化 GRADE 证据分级。",
      step4_t: "面向多角色用户的交互式转化工具",
      step4_d: "提供多结局气泡矩阵、BMJ 印刷级森林图及偏好加权决策器，面向临床麻醉医师、围术期医护团队与指南工作组。",
      stk1_t: "面向临床一线麻醉医师",
      stk1_d: "在同一视图权衡 28 种干预方案对防谵妄、术后镇痛、拔管苏醒速度、PONV 及心动过缓的综合净获益。",
      stk1_btn: "打开临床偏好选药决策器 →",
      stk2_t: "面向指南制定专家与方法学者",
      stk2_d: "查阅跨文献去重最优森林图（对比安慰剂与活性药直接头对头）及透明的 GRADE 降级依据。",
      stk2_btn: "打开 BMJ 森林图比对台 →",
      stk3_t: "面向开放科学研究者",
      stk3_d: "按手术类型（扁桃体/斜视等）、给药途径（滴鼻/静脉）、麻醉维持方式实时筛选 1,149 条记录并导出 CSV。",
      stk3_btn: "检索 1,149 条完整数据库 →",
      tab_bub: "单药气泡图",
      tab_for: "森林图对比",
      tab_sdm: "选药决策器",
      tab_db: "全量数据库",
      bub_heading: "单药多结局疗效与安全性气泡矩阵",
      bub_sub: "任选一种围术期药物，全景审视其在谵妄预防、镇痛、苏醒时间与不良事件上的表现",
      bub_select: "选择围术期干预药物",
      for_heading: "BMJ 极简网格交互式森林图",
      for_sub: "跨文献去重最优效应量，统一调和为等效标准化均数差（eSMD > 0 代表干预优于对照）",
      for_mode_lbl: "比较模式",
      for_out_lbl: "目标临床结局",
      for_sort_lbl: "排序方式",
      sdm_heading: "基于临床偏好的个体化选药决策工具",
      sdm_sub: "根据具体手术患儿场景设定各临床结局关注权重，实时计算 15 种核心单药综合净效用排名",
      sdm_presets: "临床常见手术场景一键预设",
      w_edea: "1. 预防苏醒期谵妄 / 躁动 (ED/EA)",
      w_pain: "2. 增强术后镇痛 / 减少补救镇痛",
      w_recov: "3. 避免拔管与 PACU 苏醒延迟",
      w_ponv: "4. 预防术后恶心呕吐 (PONV)",
      w_ae: "5. 避免心动过缓 / 喉痉挛等不良事件",
      w_grade_chk: "叠加 GRADE 证据确定性权重",
      db_heading: "儿童全麻苏醒期谵妄与躁动（ED/EA）全量循证数据库",
      f_search: "关键词搜索",
      f_tier: "结局维度",
      f_comp: "对照类型",
      f_sub: "分析层级",
      f_grade: "GRADE 证据等级",
      btn_export_csv: "↓ 导出筛选 CSV",
      meth_heading: "方法学规范、AMSTAR-2 质量评价与文献引用标准",
    },
  };

  // -------------------------------------------------------------------------
  // 3. View Navigation, Smooth Scroll & Language Switcher
  // -------------------------------------------------------------------------
  window.switchView = function (viewId) {
    document.querySelectorAll(".view-panel").forEach((el) => el.classList.remove("active"));
    document.querySelectorAll(".nav-item").forEach((b) => b.classList.remove("active"));
    const target = document.getElementById("view-" + viewId);
    if (target) target.classList.add("active");
    const btn = document.querySelector(`.nav-item[data-view="${viewId}"]`);
    if (btn) btn.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  window.scrollToPlatforms = function () {
    window.switchView("portal");
    setTimeout(() => {
      const sec = document.getElementById("platforms-section");
      if (sec) sec.scrollIntoView({ behavior: "smooth" });
    }, 60);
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
  };

  // -------------------------------------------------------------------------
  // 4. Render Unified 12-Platform Table (Exact U-REACH Visual Layout)
  // -------------------------------------------------------------------------
  function renderPopIcons(pop) {
    // Crisp colored person silhouettes inspired by U-REACH age-group icons
    const cPed = pop === "ped" || pop === "all" ? "#10B981" : "#CBD5E1";
    const cAdol = pop === "ped" || pop === "all" ? "#3B82F6" : "#CBD5E1";
    const cAdult = pop === "adult" || pop === "all" ? "#6C5CE7" : "#CBD5E1";
    const cEld = pop === "adult" || pop === "all" ? "#F59E0B" : "#CBD5E1";
    return `<div class="pop-pills" title="${pop === "ped" ? "Pediatric & Adolescent" : pop === "adult" ? "Adult & Older Surgical Patients" : "All Surgical Age Groups"}">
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
    let html = "";
    PLATFORMS_GROUPS.forEach((grp) => {
      const cTitle = LANG === "en" ? grp.cat_en : grp.cat_zh;
      const cSub = LANG === "en" ? grp.sub_en : grp.sub_zh;
      html += `<tr class="cat-group-row"><td colspan="6">
        <span class="cat-badge-title">❖ ${cTitle}</span>
        <span class="cat-badge-sub">${cSub}</span>
      </td></tr>`;

      grp.rows.forEach((r) => {
        const sub = LANG === "en" ? r.sub_en : r.sub_zh;
        const badge = `<span class="live-tag">${LANG === "en" ? "LIVE" : "已开放"}</span>`;
        const btn = `<button class="btn-open-live" onclick="switchView('${r.targetView || "bubble"}')">${LANG === "en" ? "Open →" : "进入模块 →"}</button>`;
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

  window.openPreviewModal = function (code) {
    let found = null;
    PLATFORMS_GROUPS.forEach((g) => {
      g.rows.forEach((r) => {
        if (r.code === code) found = r;
      });
    });
    if (!found) return;
    document.getElementById("mod-modal-code").textContent = found.code + " · Living Pipeline Module";
    document.getElementById("mod-modal-title").textContent = LANG === "en" ? found.sub_en : found.sub_zh;
    document.getElementById("mod-modal-desc").textContent = LANG === "en" ? found.scope_en : found.scope_zh;
    document.getElementById("mod-modal-meta").innerHTML =
      LANG === "en"
        ? `<strong>Estimated Candidate Meta-Analyses:</strong> ${found.mas} &nbsp;·&nbsp; <strong>Candidate Interventions:</strong> ~${found.ints}<br/><strong>Harmonisation Standard:</strong> 100% Pure Surgical RCT Verification · Equivalent SMD (eSMD) &amp; eNNT · Algorithmic GRADE`
        : `<strong>预计候选 Meta 分析规模：</strong> ${found.mas} 篇 &nbsp;·&nbsp; <strong>拟覆盖干预药物/技术：</strong> 约 ${found.ints} 种<br/><strong>统一方法学标准：</strong> 100% 纯手术 RCT 原始核查 · 统一 eSMD 与 eNNT 换算 · 算法化 GRADE 证据评级`;
    document.getElementById("preview-modal").classList.add("open");
  };

  window.closePreviewModal = function () {
    document.getElementById("preview-modal").classList.remove("open");
  };

  // -------------------------------------------------------------------------
  // 5. View 2: BMJ / EBI Multi-Outcome Bubble Matrix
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
    return [label];
  }

  function initBubbleSelect() {
    const sel = document.getElementById("bub-drug");
    const drugs = Array.from(new Set(DB.dedup_placebo_all_tiers.map((r) => r.drug_clean))).sort();
    sel.innerHTML = drugs.map((d) => `<option value="${d}" ${d === "Dexmedetomidine" ? "selected" : ""}>${d}</option>`).join("");
    renderBubbleProfile();
  }

  window.renderBubbleProfile = function () {
    const drug = document.getElementById("bub-drug").value;
    const plaRows = DB.dedup_placebo_all_tiers.filter((r) => r.drug_clean === drug);
    const actRows = DB.dedup_active_head2head.filter((r) => r.comparison.toLowerCase().includes(drug.toLowerCase()));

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

    const W_LEFT = 210;
    const isTilted = cols.length > 1;
    const COL_W = isTilted ? Math.max(114, Math.min(200, Math.floor(880 / cols.length))) : 225;
    const ROW_H = 42;
    const TILT_DEG = -38;
    const rad = (Math.abs(TILT_DEG) * Math.PI) / 180;
    const sinR = Math.sin(rad);
    const cosR = Math.cos(rad);
    const LINE_GAP = 14.5;
    const fontSpec = "700 12.5px Figtree, Inter, -apple-system, sans-serif";

    const colMeta = cols.map((c, ci) => {
      const cx = W_LEFT + ci * COL_W + COL_W * 0.5;
      const lines = isTilted ? splitComparisonLines(c, 32) : [c];
      const widths = lines.map((ln) => measureSvgLabelWidth(ln, fontSpec, 6.8) + 6);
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
    const svgH = TOP_H + outOrder.length * ROW_H + 24;
    const gradeStroke = { High: 3.4, Moderate: 2.5, Low: 1.5, "Very low": 0.9 };

    let svg = `<svg width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}" xmlns="http://www.w3.org/2000/svg" style="font-family:var(--font-sans);display:block;">`;

    const gridTopY = TOP_H - 8;
    const gridBotY = TOP_H + outOrder.length * ROW_H - 4;

    colMeta.forEach((m) => {
      svg += `<line x1="${m.cx}" y1="${gridTopY}" x2="${m.cx}" y2="${gridBotY}" stroke="#EEF2F6" stroke-width="1.2"/>`;
      svg += `<circle cx="${m.cx}" cy="${gridTopY}" r="2.2" fill="#CBD5E1"/>`;

      if (!isTilted) {
        svg += `<text x="${m.cx}" y="${TOP_H - 22}" text-anchor="middle" font-size="13" font-weight="700" font-family="Figtree,sans-serif" fill="#0F172A">${escSvg(m.raw)}</text>`;
      } else {
        const labelX = m.cx - 2;
        const labelY = TOP_H - 18;
        if (m.lines.length === 1) {
          svg += `<text x="${labelX}" y="${labelY}" text-anchor="start" transform="rotate(${TILT_DEG} ${labelX} ${labelY})" font-size="12.5" font-weight="700" font-family="Figtree,sans-serif" fill="#0F172A"><title>${escSvg(m.raw)}</title>${escSvg(m.lines[0])}</text>`;
        } else {
          svg += `<text x="${labelX}" y="${labelY}" text-anchor="start" transform="rotate(${TILT_DEG} ${labelX} ${labelY})" font-size="12" font-weight="700" font-family="Figtree,sans-serif" fill="#0F172A"><title>${escSvg(m.raw)}</title><tspan x="${labelX}" dy="${-LINE_GAP}">${escSvg(m.lines[0])}</tspan><tspan x="${labelX}" dy="${LINE_GAP}" fill="#475569" font-weight="600">${escSvg(m.lines[1])}</tspan></text>`;
        }
      }
    });

    outOrder.forEach((outName, ri) => {
      const cy = TOP_H + ri * ROW_H + ROW_H * 0.5;
      svg += `<line x1="12" y1="${cy}" x2="${W_LEFT + cols.length * COL_W + 16}" y2="${cy}" stroke="#F1F5F9" stroke-width="1"/>`;
      svg += `<text x="${W_LEFT - 16}" y="${cy + 4}" text-anchor="end" font-size="13" font-weight="500" fill="#334155">${escSvg(outName)}</text>`;

      const pMatch = plaRows.find((r) => r.outcome === outName);
      if (pMatch) {
        const cx = W_LEFT + COL_W * 0.5;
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
          const cx = W_LEFT + (idx + 1) * COL_W + COL_W * 0.5;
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

  function buildBubbleCircle(cx, cy, sig, val, k, grade, esStr, paper, outName, compName, gradeStroke) {
    let fill = "#CBD5E1";
    if (sig === "+") fill = Math.abs(val) >= 0.8 ? "#059669" : "#34D399";
    else if (sig === "-") fill = "#EF4444";
    const r = Math.max(8.5, Math.min(16.5, 6.8 + Math.log2(k + 1) * 1.9));
    const sw = gradeStroke[grade] || 1.3;
    const star = sig === "+" || sig === "-" ? `<text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff">*</text>` : "";
    const detailTxt = escSvg(`${compName} → ${outName}: ${esStr} · k = ${k} RCTs · GRADE: ${grade} · Source: ${paper}`).replace(/'/g, "&#39;");
    return `<g style="cursor:pointer;" onclick="showBubbleDetail('${detailTxt}')" onmouseenter="showBubbleDetail('${detailTxt}')">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="#0F172A" stroke-width="${sw}"/>
      ${star}
    </g>`;
  }

  window.showBubbleDetail = function (txt) {
    document.getElementById("bubble-detail").innerHTML = `<strong style="color:var(--brand-600);">Selected Estimate:</strong> ${txt}`;
  };

  // -------------------------------------------------------------------------
  // 6. View 3: BMJ Architectural Grid Forest Plot inside Sleek Modern Card
  // -------------------------------------------------------------------------
  window.updateForestOutcomes = function () {
    const mode = document.getElementById("for-mode").value;
    const sel = document.getElementById("for-outcome");
    const opts = mode === "PLACEBO" ? Array.from(new Set(DB.dedup_placebo_all_tiers.map((r) => r.outcome))) : ["ED", "EA", "PAED"];
    const labels = {
      ED: "Emergence Delirium (ED, incidence)",
      EA: "Emergence Agitation (EA, incidence)",
      PAED: "Delirium / Agitation Severity (PAED & scales)",
    };
    sel.innerHTML = opts.map((o) => `<option value="${o}">${labels[o] || o}</option>`).join("");
  };

  window.renderInteractiveForest = function () {
    const mode = document.getElementById("for-mode").value;
    const out = document.getElementById("for-outcome").value;
    const sortBy = document.getElementById("for-sort").value;

    let items = [];
    if (mode === "PLACEBO") {
      items = DB.dedup_placebo_all_tiers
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
        }));
    } else if (mode === "PRIMARY_MATRIX") {
      items = DB.dedup_primary_matrix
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
          };
        });
    } else {
      items = DB.dedup_active_head2head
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
          };
        });
    }

    if (sortBy === "ES_DESC") items.sort((a, b) => b.val - a.val);
    else if (sortBy === "K_DESC") items.sort((a, b) => b.k - a.k);
    else items.sort((a, b) => a.cls.localeCompare(b.cls) || b.val - a.val);

    const hasWrappedName = items.some((it) => it.name.length > 35);
    const ROW_H = hasWrappedName ? 40 : 34;
    const TOP_H = 44;
    const BOT_H = 54;
    const X_LBL = 12;
    const X_BOX0 = 315;
    const X_BOX1 = 725;
    const svgW = 1170;
    const svgH = TOP_H + Math.max(1, items.length) * ROW_H + BOT_H;

    const minX = Math.min(-0.8, ...items.map((d) => d.lo)) - 0.15;
    const maxX = Math.max(2.0, ...items.map((d) => d.hi)) + 0.15;
    const clampMin = Math.max(-2.0, minX);
    const clampMax = Math.min(3.6, maxX);

    const scaleX = (v) => {
      const vc = Math.max(clampMin, Math.min(clampMax, v));
      return X_BOX0 + ((vc - clampMin) / (clampMax - clampMin)) * (X_BOX1 - X_BOX0);
    };

    let svg = `<svg width="100%" viewBox="0 0 ${svgW} ${svgH}" xmlns="http://www.w3.org/2000/svg" style="font-family:var(--font-sans);max-width:${svgW}px;">`;
    svg += `<text x="${X_LBL}" y="26" font-size="12.5" font-weight="700" font-family="Figtree,sans-serif" fill="#0F172A">Intervention / Comparison</text>`;
    svg += `<text x="${0.5 * (X_BOX0 + X_BOX1)}" y="26" text-anchor="middle" font-size="12.5" font-weight="700" font-family="Figtree,sans-serif" fill="#0F172A">Equivalent Standardised Mean Difference (95% CI)</text>`;
    svg += `<text x="825" y="26" text-anchor="middle" font-size="12.5" font-weight="700" font-family="Figtree,sans-serif" fill="#0F172A">eSMD (95% CI)</text>`;
    svg += `<text x="950" y="26" text-anchor="middle" font-size="12.5" font-weight="700" font-family="Figtree,sans-serif" fill="#0F172A">k · GRADE</text>`;
    svg += `<text x="1075" y="26" text-anchor="middle" font-size="12.5" font-weight="700" font-family="Figtree,sans-serif" fill="#0F172A">Source Review</text>`;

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
      const x1 = scaleX(it.lo);
      const x2 = scaleX(it.hi);
      const xm = scaleX(it.val);

      const nameLines = splitComparisonLines(it.name, 35);
      if (nameLines.length === 1) {
        svg += `<text x="${X_LBL}" y="${yMid + 4.5}" font-size="13" fill="#1E293B" font-weight="${isSig ? "600" : "400"}">${escSvg(nameLines[0])}</text>`;
      } else {
        svg += `<text x="${X_LBL}" y="${yMid - 2.5}" font-size="12.5" fill="#1E293B" font-weight="${isSig ? "600" : "400"}"><tspan x="${X_LBL}" dy="0">${escSvg(nameLines[0])}</tspan><tspan x="${X_LBL}" dy="14.5" fill="#475569">${escSvg(nameLines[1])}</tspan></text>`;
      }
      svg += `<line x1="${x1}" y1="${yMid}" x2="${x2}" y2="${yMid}" stroke="${col}" stroke-width="1.9"/>`;

      if (isSig) {
        svg += `<polygon points="${xm},${yMid - 5.4} ${xm + 5.4},${yMid} ${xm},${yMid + 5.4} ${xm - 5.4},${yMid}" fill="${col}"/>`;
      } else {
        svg += `<rect x="${xm - 4.3}" y="${yMid - 4.3}" width="8.6" height="8.6" fill="${col}"/>`;
      }

      svg += `<text x="825" y="${yMid + 4.5}" text-anchor="middle" font-size="12.5" fill="#1E293B">${it.val.toFixed(2)} (${it.lo.toFixed(2)} to ${it.hi.toFixed(2)})</text>`;
      svg += `<text x="950" y="${yMid + 4.5}" text-anchor="middle" font-size="12" fill="#475569">k=${it.k} · ${escSvg(it.grade)}</text>`;
      svg += `<text x="1075" y="${yMid + 4.5}" text-anchor="middle" font-size="12" fill="#64748B">${escSvg(it.paper)}</text>`;
    });

    [-1.5, -1.0, -0.5, 0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0].forEach((tv) => {
      if (tv >= clampMin && tv <= clampMax) {
        const tx = scaleX(tv);
        svg += `<line x1="${tx}" y1="${TOP_H + boxH}" x2="${tx}" y2="${TOP_H + boxH - 6}" stroke="#64748B" stroke-width="1"/>`;
        svg += `<text x="${tx}" y="${TOP_H + boxH + 18}" text-anchor="middle" font-size="12" fill="#334155">${tv}</text>`;
      }
    });
    svg += `<text x="${0.5 * (X_BOX0 + X_BOX1)}" y="${TOP_H + boxH + 39}" text-anchor="middle" font-size="12.5" fill="#475569">Equivalent standardised mean difference (values &gt; 0 favour intervention)</text>`;
    svg += `</svg>`;

    document.getElementById("forest-svg-wrap").innerHTML = svg;
  };

  // -------------------------------------------------------------------------
  // 7. View 4: Preference-Weighted Shared Clinical Decision Tool
  // -------------------------------------------------------------------------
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
    const byDrug = {};
    DB.dedup_placebo_all_tiers.forEach((r) => {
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
        <td><strong style="color:var(--slate-900);">${it.drug}</strong></td>
        <td style="font-size:12.5px;color:var(--slate-500);">${it.cls}</td>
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
  // 8. View 5: Full 1,149-Row Filterable Database + CSV Export
  // -------------------------------------------------------------------------
  let currentFilteredRows = [];

  function gradePill(g) {
    const key = (g || "").split(" ")[0];
    return `<span class="grade-badge grade-${key}">${g}</span>`;
  }

  window.renderDatabaseTable = function () {
    const q = (document.getElementById("f-q").value || "").trim().toLowerCase();
    const tier = document.getElementById("f-tier").value;
    const comp = document.getElementById("f-comp").value;
    const sub = document.getElementById("f-sub").value;
    const grade = document.getElementById("f-grade").value;

    currentFilteredRows = DB.all_estimates.filter((r) => {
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
      `Showing ${currentFilteredRows.length} of ${DB.all_estimates.length} verified estimates (first 250 rendered; Export CSV downloads all matched)`;

    const tbody = document.getElementById("db-tbody");
    tbody.innerHTML = currentFilteredRows
      .slice(0, 250)
      .map((r) => {
        const sigCls = r.sig === "+" ? "es-pos" : r.sig === "-" ? "es-neg" : "es-ns";
        const doiLink = r.doi && r.doi.startsWith("http") ? `<a href="${r.doi}" target="_blank" rel="noopener" style="font-weight:600;">${r.paper} ↗</a>` : r.paper;
        const ctx = [r.subgroup, r.route !== "Mixed routes" ? r.route : "", r.surgery !== "Mixed surgery" ? r.surgery : ""].filter(Boolean).join(" · ");
        return `<tr>
          <td>${doiLink}</td>
          <td><strong style="color:var(--slate-900);">${r.intervention}</strong></td>
          <td>${r.comparator}</td>
          <td>${r.outcome}</td>
          <td style="font-size:12.5px;color:var(--slate-500);">${ctx}</td>
          <td><strong>${r.k}</strong></td>
          <td class="${sigCls}">${r.es_str}</td>
          <td>${r.ennt}</td>
          <td>${gradePill(r.grade)}</td>
          <td style="font-size:12.5px;">${r.amstar}</td>
        </tr>`;
      })
      .join("");
  };

  window.exportFilteredCSV = function () {
    if (!currentFilteredRows.length) return;
    const cols = ["paper", "doi", "design", "intervention", "comparator", "tier", "outcome", "subgroup", "k", "es_str", "ennt", "grade", "amstar"];
    const lines = [cols.join(",")];
    currentFilteredRows.forEach((r) => {
      lines.push(cols.map((c) => `"${String(r[c] ?? "").replace(/"/g, '""')}"`).join(","));
    });
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `PACE_Hub_EBI_PedED_${currentFilteredRows.length}_estimates.csv`;
    a.click();
  };

  // -------------------------------------------------------------------------
  // 9. View 6: 73-Review AMSTAR-2 Table
  // -------------------------------------------------------------------------
  function renderAmstarTable() {
    const tbody = document.getElementById("amstar-tbody");
    tbody.innerHTML = DB.studies_amstar2
      .map(
        (r, i) => `<tr>
        <td>${i + 1}</td>
        <td><strong style="color:var(--slate-900);">${r.paper}</strong></td>
        <td>${r.design}</td>
        <td>${r.k_studies}</td>
        <td>${Number(r.N_participants).toLocaleString()}</td>
        <td>${r.orig_min_year}–${r.orig_max_year}</td>
        <td><strong>${r.AMSTAR_overall}</strong></td>
        <td>${r.Q2}</td><td>${r.Q4}</td><td>${r.Q7}</td><td>${r.Q9}</td><td>${r.Q11}</td><td>${r.Q13}</td><td>${r.Q15}</td>
      </tr>`
      )
      .join("");
  }

  // Boot
  renderPlatformsTable();
  initBubbleSelect();
  updateForestOutcomes();
  renderInteractiveForest();
  renderSDM();
  renderDatabaseTable();
  renderAmstarTable();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      renderBubbleProfile();
    });
  }
})();
