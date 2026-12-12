"use strict";
const translations = {
  en: {
    skip: "Skip to content",
    navWork: "Projects",
    navPapers: "Research",
    navContact: "Contact",
    role: "M.S. Electrical Engineering, NYCU · AI / ML Engineer",
    heroDescription:
      "I work on LLM compression, knowledge distillation, and inference optimization. My master’s research developed Flow-Aligned Distillation; my ITRI collaboration applied compressed models to semiconductor QA and low-precision inference evaluation.",
    availability: "Available April 2027 · Taipei / Remote",
    workEyebrow: "SELECTED WORK",
    workTitle: "Other projects",
    workIntro:
      "Alongside model research, I develop local inference tools and desktop applications.",
    filterAll: "All projects",
    filterResearch: "Model research",
    filterSystems: "AI systems",
    allRepos: "Explore all repositories on GitHub",
    papersEyebrow: "RESEARCH PAPERS",
    papersTitle: "Research papers",
    papersIntro:
      "Two studies on choosing a sharing structure and recovering computation after compression.",
    icmlStatus: "Submission manuscript",
    icasspStatus: "Submitted",
    fadPaperDescription:
      "Connects FFN allocation, teacher-induced residual geometry, and private low-rank corrections as a capacity-constrained computational recovery problem, examined through conditional theory and cross-task experiments.",
    fadResult:
      "MMLU 5-shot vs. the strongest tested alternative objective<br>Llama-3.2-3B · K=19 · mean over three training seeds",
    clrsPaperDescription:
      "Uses directed full-model replacement costs to select cross-layer FFN sharing under a storage budget. Examines grouping, representative selection, recovery, and storage–accuracy trade-offs after low-bit quantization.",
    clrsResult:
      "Llama-3.1-8B · 25% structural target · INT8<br>56.53% less storage; seven-task macro accuracy within 0.51 pp of teacher",
    readPaper: "Read PDF",
    downloadPaper: "Download paper",
    researchCode: "Research code",
    backgroundTitle: "Education",
    mastersSchool: "National Yang Ming Chiao Tung University",
    mastersDegree: "M.S., Electrical Engineering",
    mastersThesis:
      "Thesis: Information-Theoretic Distillation and Compression via Flow Alignment",
    bachelorsSchool: "National Yang Ming Chiao Tung University (formerly NCTU)",
    bachelorsDegree: "B.S., Industrial Engineering and Management",
    bachelorsDescription:
      "Operations research, statistical data analysis, and linear algebra.",
    skillsTitle: "Skills & tools",
    skillsModels: "Models & training",
    skillsInference: "Inference & evaluation",
    skillsEngineering: "Systems & interfaces",
    contactTitle: "Contact",
    contactText:
      "Available from April 2027 for AI / ML engineering, model optimization, and ML systems roles.",
    caseStudy: "Project details",
    skillsWorkflow: "Experiments & workflow",
    navItri: "ITRI collaboration",
    navResume: "Resume",
    resumePdf: "Resume PDF",
    viewResearch: "Research & papers",
    researchContextTitle: "Research background",
    researchContextIntro:
      "My work connects FFN sharing, post-compression recovery, and domain adaptation with deployment evaluation.",
    path1Title: "Choosing a sharing structure",
    path1:
      "Use full-model replacement costs to identify compatible FFNs and select representatives under a storage budget.",
    path2Title: "Recovering after compression",
    path2:
      "Define distillation through teacher residual geometry, train shared FFNs and private low-rank corrections, and study what limited capacity can recover.",
    path3Title: "Adapting to industrial QA",
    path3:
      "Adapt FAD-compressed models to semiconductor QA using bilingual training and five-fold English evaluation, then examine quantization and adaptive-exit trade-offs.",
    itriResultsLink: "ITRI collaboration & results",
    itriSectionTitle: "Compressed models for semiconductor QA",
    benchmarkTitle: "Experimental results",
    benchmarkSubtitle:
      "Compare student and teacher at 3B / 8B under three precisions.",
    downloadCsv: "Download all 24 configurations (CSV)",
    modelScale: "Model scale",
    inferenceMode: "Inference mode",
    compareMetric: "Compare metric",
    fixedMode: "Fixed depth",
    adaptiveMode: "Adaptive exit",
    accuracyOption: "Micro accuracy (%)",
    p95Option: "Mean P95 latency (ms)",
    tokensOption: "Processed tokens/s",
    energyOption: "Tokens/J",
    protocolTitle: "Protocol & scope",
    protocol1:
      "Bilingual training with group-safe five-fold splits. There are 1,628 English evaluation rows, of which 1,589 support multiple-choice scoring. Micro accuracy uses 1,589; strict accuracy uses all 1,628.",
    protocol2:
      "Checkpoints are selected by the lowest English validation response loss in each fold. These are five-fold validation/evaluation results, rather than a separately untouched test set.",
    protocol3:
      "NVIDIA H100. FP8 is native Hopper W8A8 E4M3; FP4 is bitsandbytes W4A16 with BF16 compute, not native FP4 arithmetic. Throughput measures processed tokens/s for multiple-choice scoring, not autoregressive generation. Each runtime run lasts 300 seconds.",
    protocol4:
      "Adaptive accuracy differences use same-request full-depth results. Legacy fixed-depth scoring uses a different batch size, so those accuracy values are not subtracted directly. None of the 12 adaptive settings improves mean P95 over its fixed-depth runtime.",
    viewSourceTables: "Presentation tables (rounded)",
    viewJson: "Original aggregate JSON",
    historicalTitle:
      "Earlier domain-adaptation experiments (June 2026, separate splits)",
    historicalIntro:
      "This batch evaluates 1,595 English questions. The full FAD student scores 71.16% (1,135 correct), versus 69.59% (1,110) for the LoRA teacher, with 5.77B and 8.03B parameters respectively. These results are separate from the July 1,589-question scored set.",
    historicalMethod: "Method",
    historicalSpeedup: "Mean speedup",
    historicalNote:
      "Sources: June curated analysis and June 30 presentation. Speedups are reported means and do not establish latency gains on the July dataset.",
    resumeTitle: "Resume",
    resumeIntro:
      "A one-page English resume covering education, research, ITRI collaboration, and technical background.",
    resumeFocus:
      "LLM Compression · Knowledge Distillation<br>Domain Adaptation · Inference Evaluation",
    resumePages: "English · 1 page",
    openResume: "Read full resume",
    downloadResume: "Download PDF",
    resumeVersionNote:
      "This is the existing resume, unchanged. Its early-exit speedup belongs to an earlier FAD deployment evaluation; the newer ITRI dataset is reported separately above.",
    demoTitle: "Thesis defense demo: live student–teacher comparison",
    demoDescription:
      "A thesis-defense interface comparing the FAD student and teacher on one GPU, displaying answers, inference latency, exit layers, and VRAM.",
    demoCode: "Demo source code",
    demoSetup: "Startup & deployment",
    demoScope:
      "Earlier K17 defense model; evaluated separately from the ITRI K19/K23 five-fold experiments above.",
    demoCaption:
      "Full interface preview · scroll to explore; no live GPU inference",
    itriSummaryContext: "Llama 3B · FAD K19 + FP8 · NVIDIA H100",
    itriSummaryIntro:
      "Completed semiconductor-domain fine-tuning and inference evaluation for compressed models. Structural compression alone reduces BF16 model state by 20.5%; adding FP8 further reduces model and GPU memory requirements.",
    itriStateLabel: "Smaller model state",
    itriStateDetail: "5.98 to 2.75 GiB<br>BF16 teacher to FAD + FP8 student",
    itriQualityLabel: "Domain QA accuracy",
    itriQualityDetail: "Teacher: 70.67%<br>0.76 percentage-point improvement",
    itriVramLabel: "Less allocated VRAM",
    itriVramDetail: "6.02 to 2.83 GiB<br>Same H100 evaluation environment",
    itriComparisonTitle: "3B model comparison",
    itriModelColumn: "Model",
    itriAccuracyColumn: "Accuracy",
    itriComparisonNote:
      "Same H100 five-fold English evaluation; accuracy uses 1,589 questions. Reductions are relative to the BF16 teacher and combine structural compression with FP8. Allocated and peak VRAM are reported separately.",
    itriContributionTitle: "My work",
    itriContribution1: "Bilingual LoRA domain fine-tuning",
    itriContribution2: "Grouped five-fold evaluation & error analysis",
    itriContribution3: "H100 quantized inference & VRAM measurement",
    itriDetailsToggle: "View all 24 configurations & evaluation protocol",
  },
  zh: {},
};
// Authored Traditional Chinese is the source; new components keep English copy alongside it.
const zh = translations.zh;
document.querySelectorAll("[data-en]").forEach((el, index) => {
  const key = `design${index}`;
  el.dataset.i18n = key;
  translations.en[key] = el.dataset.en;
});
document.querySelectorAll("[data-i18n]").forEach((el) => {
  zh[el.dataset.i18n] = el.innerHTML;
});
let lang = "zh";
try {
  if (localStorage.getItem("portfolio-language") === "en") lang = "en";
} catch {}
let currentFilter = "all";
const projects = [
  {
    id: "fad",
    title: "Flow-Aligned Distillation",
    category: "research",
    type: ["模型壓縮 · 知識蒸餾", "MODEL COMPRESSION · DISTILLATION"],
    status: ["研究實作", "Research artifact"],
    repo: "Flow-Aligned-Distillation",
    tags: ["PyTorch", "Shared FFNs", "Low-rank Recovery"],
    description: [
      "用教師殘差幾何，引導壓縮後的模型恢復。研究結構、輸入與容量如何限制跨任務能力。",
      "Teacher-induced residual geometry guides recovery after structural compression, examining how structure, inputs, and capacity shape cross-task capability.",
    ],
    problem: [
      "當多個深度共享 FFN，有限的私有修正容量應該用來恢復哪些教師計算？",
      "When several depths share FFNs, which teacher computations should limited private correction capacity recover?",
    ],
    implementation: [
      "連結功能替換分組、凍結教師 PCA 座標與層條件尺度，以及共享 FFN、rank-128 私有適配器與輸出縮放的 CE + FAD 訓練。",
      "Connects functional allocation, frozen teacher PCA coordinates and layer-conditioned scales, and CE + FAD training of shared banks, rank-128 private adapters, and output scalars.",
    ],
    evidence: [
      "在固定 K=19 的 Llama-3.2-3B 配置下，FAD 三種子平均 MMLU 0/5-shot 為 47.55 ± 3.84% / 52.09 ± 1.96%，較最強已測替代目標高 2.53 / 3.49 pp。± 為樣本標準差。",
      "At fixed K=19 on Llama-3.2-3B, three-seed mean MMLU 0/5-shot is 47.55 ± 3.84% / 52.09 ± 1.96%, improving by 2.53 / 3.49 pp over the strongest tested alternative objective. ± denotes sample SD.",
    ],
    scope: [
      "跨任務準確率恢復不等於完整語言建模能力保留。三種子比較不宣稱統計顯著性；早退加速屬於另行評估的部署模組。",
      "Cross-task accuracy recovery does not imply full language-modeling preservation. Three seeds do not establish statistical significance. Adaptive-exit speedups belong to a separate deployment evaluation.",
    ],
    image: "papers/fad-architecture.webp",
    imageCaption: [
      "論文架構圖 · 紅藍路徑為示意，非實測軌跡",
      "Manuscript architecture · colored paths are schematic",
    ],
    paper: "papers/flow-aligned-distillation.pdf",
  },
  {
    id: "edge",
    title: "EdgeFlow",
    category: "systems",
    type: ["本地推論 · 效能評估", "LOCAL INFERENCE · EVALUATION"],
    status: ["工程實作", "Engineering implementation"],
    repo: "EdgeFlow",
    tags: ["Python", "FastAPI", "vLLM / llama.cpp"],
    description: [
      "以工作負載為核心，串接本地 LLM 量測、G0–G8 驗證與部署策略。讓最佳化決策有據可查。",
      "Workload-conditioned local LLM measurement, G0–G8 validation, and deployment policies make optimization decisions traceable.",
    ],
    problem: [
      "不同工作負載與執行引擎下，如何避免僅憑單一 benchmark 就推薦部署配置？",
      "How can deployment choices account for workload and runtime differences instead of relying on a single benchmark?",
    ],
    implementation: [
      "以原始逐請求 JSONL、環境指紋、冷啟動與穩態分離，建立驗證管線。整合 PyTorch、torch.compile、llama.cpp、vLLM、FastAPI 本地控制台與 SQLite 證據索引。",
      "Builds a validation pipeline around per-request JSONL, environment fingerprints, and separated cold/steady timing. Integrates PyTorch, torch.compile, llama.cpp, vLLM, a localhost FastAPI console, and SQLite evidence indexing.",
    ],
    evidence: [
      "公開程式包含 G0–G8 驗證引擎、統計檢查、正確性閘門與可回退的 Triton RMSNorm 路徑。",
      "The repository includes G0–G8 validation, statistical checks, correctness gates, and a Triton RMSNorm path with reference fallback.",
    ],
    scope: [
      "完整跨引擎、品質、受控介入與 holdout GPU 實驗尚未完成；不將 demo 或工程測試呈現為效能結論。",
      "Formal cross-runtime, quality, controlled-intervention, and holdout GPU experiments remain outstanding. Demos and engineering tests are not performance conclusions.",
    ],
  },
  {
    id: "sharing",
    title: "Cross-Layer Replacement Sharing",
    category: "research",
    type: ["跨層共享 · 儲存壓縮", "CROSS-LAYER SHARING · COMPRESSION"],
    status: ["ICASSP 2027 已投稿", "Submitted to ICASSP 2027"],
    repo: "Replacement-Guided-Cross-Layer-Sharing",
    tags: ["Llama 3B / 8B", "Functional Replacement", "INT8"],
    description: [
      "以全模型的方向性替換成本，選擇可共享的 FFN。把結構壓縮、能力恢復與儲存成本分開驗證。",
      "Directed full-model replacement costs select compatible FFNs. Structural compression, recovery, and serialized storage are evaluated separately.",
    ],
    problem: [
      "如何在儲存預算內，選出在不同深度仍能保留功能的共享 FFN，而不只比較權重距離？",
      "How can a storage budget select shared FFNs that retain function across depth, beyond weight-distance comparisons?",
    ],
    implementation: [
      "設計具方向性的替換成本、complete-link 分組與代表層選擇，固定結構後再分別評估 Pure、CE、CE+KD 與低位元量化。",
      "Uses directed replacement costs, complete-link grouping, and directional representatives, followed by separately evaluated Pure, CE, CE+KD, and low-bit quantization stages.",
    ],
    evidence: [
      "在 8B 的 25% 結構壓縮目標下，所選 INT8 checkpoint 為 6.50 GiB、七任務 macro accuracy 86.34%；相對 dense teacher 的儲存量降低 56.53%，準確率差 0.51 pp。",
      "At the 8B 25% structural target, the selected INT8 checkpoint is 6.50 GiB with 86.34% seven-task macro accuracy: 56.53% less serialized storage and a 0.51 pp gap from the dense teacher.",
    ],
    scope: [
      "以上為特定 backbone、配置與 checkpoint 的結果。參數共享保留邏輯深度，不直接代表 FLOP 或推論延遲下降；論文為投稿狀態。",
      "Results are scoped to the specified backbone, setting, and checkpoint. Sharing retains logical depth and does not itself establish FLOP or latency reduction. The paper is submitted.",
    ],
    image: "papers/clrs-architecture.webp",
    imageCaption: [
      "研究架構圖 · 方向性替換、分組與代表層選擇",
      "Research architecture · replacement, grouping, representatives",
    ],
    paper: "papers/cross-layer-replacement-sharing.pdf",
  },
  {
    id: "desk",
    title: "Desk Code Agent",
    category: "systems",
    type: ["桌面工具 · 可檢查的 AGENT", "DESKTOP TOOLS · INSPECTABLE AGENTS"],
    status: ["公開版本 v0.2.0", "Public release v0.2.0"],
    repo: "Desk-Code-Agent",
    tags: ["TypeScript", "Tauri", "Typed Events"],
    description: [
      "把儲存庫證據、Agent 活動與機器驗證放進同一個桌面工作台，讓狀態與能力邊界清楚可見。",
      "A desktop workbench brings repository evidence, agent activity, and deterministic verification together with explicit capability boundaries.",
    ],
    problem: [
      "開發者如何分辨真實儲存庫資訊、導覽 demo、模型活動與實際驗證結果？",
      "How can developers distinguish real repository facts, demo fixtures, model activity, and machine verification?",
    ],
    implementation: [
      "以 TypeScript 與 Tauri 建立桌面介面，支援本地資料夾選擇、有限範圍唯讀觀察、具型別的導覽事件、主題、文字縮放與研究封存檢視。",
      "A TypeScript/Tauri desktop interface supports local-folder onboarding, bounded read-only observation, typed guided-tour events, appearance preferences, text scaling, and a read-only research archive.",
    ],
    evidence: [
      "v0.2.0 提供 Windows 安裝包與操作文件；真實儲存庫觀察和 demo fixture 明確區分。",
      "v0.2.0 provides Windows installers and documentation, keeping actual repository observation separate from demo fixtures.",
    ],
    scope: [
      "桌面所選儲存庫尚未接通語意索引與任務執行；自主修改維持停用。此版本不宣稱完整自動程式修復。",
      "Semantic indexing and task execution are not yet connected to desktop-selected repositories. Autonomous mutation remains disabled; this release does not claim autonomous repair.",
    ],
  },
  {
    id: "state",
    title: "Double StateFT",
    category: "research",
    type: ["參數高效微調 · 容量分配", "PARAMETER-EFFICIENT FINE-TUNING"],
    status: ["可測試的研究實作", "Testable research implementation"],
    repo: "Llama-3B-Double-StateFT",
    tags: ["PyTorch", "Llama 3.2", "Adaptive Rank"],
    description: [
      "以凍結模型旁的雙低秩殘差控制，探索如何將固定秩預算分配到不同深度。",
      "Dual low-rank residual controls alongside a frozen model explore adaptive allocation of a fixed rank budget across depth.",
    ],
    problem: [
      "固定的參數高效容量預算，是否能隨表徵與最佳化訊號，分配到更需要容量的層？",
      "Can a fixed parameter-efficient capacity budget follow representation and optimization signals across model depth?",
    ],
    implementation: [
      "在 attention 與 MLP 殘差路徑旁加入可訓練控制；依據內在維度、梯度能量與有效秩等訊號調整 active-rank mask，保留預算上下界。",
      "Adds trainable controls parallel to attention and MLP residual updates, adapting active-rank masks using intrinsic dimension, gradient energy, and effective-rank signals under explicit budget bounds.",
    ],
    evidence: [
      "無需下載模型權重的 tiny-Llama 測試涵蓋初始恆等性、固定預算分配、forward/backward 與 adapter checkpoint round trip。",
      "Weight-free tiny-Llama tests cover initial residual identity, fixed-budget allocation, forward/backward behavior, and adapter checkpoint round trips.",
    ],
    scope: [
      "完整 3B 訓練與下游效能仍需外部模型、資料與 GPU；目前不宣稱 adaptive rank 優於固定 rank。",
      "Full 3B training and downstream evaluation require external weights, data, and a GPU. No adaptive-vs-fixed performance advantage is claimed on main.",
    ],
  },
  {
    id: "signal",
    title: "SignalDesk",
    category: "systems",
    type: ["本地 AGENT · 原生 WINDOWS", "LOCAL AGENTS · NATIVE WINDOWS"],
    status: ["工程預覽", "Engineering preview"],
    repo: "Signal-Desk-Agent",
    tags: ["Python", "WinUI 3", "Local Inference"],
    description: [
      "整合 Gmail 與 Windows 可見通知預覽，透過來源證據與注意力規則，整理可解釋、可行動的收件匣。",
      "Combines Gmail and Windows-visible notification previews into an explainable inbox with source evidence and explicit attention policies.",
    ],
    problem: [
      "如何在本地整合多個訊息來源，整理需要回應的事項，同時保留不完整資訊與使用者控制？",
      "How can a local inbox surface actionable items across sources while preserving incomplete context and user control?",
    ],
    implementation: [
      "使用原生 WinUI 3 介面、Python 本地服務、SQLite 與經驗證的 Qwen JSON 輔助。以來源片段驗證抽取結果，並提供確定性 fallback。",
      "Uses a native WinUI 3 shell, Python local service, SQLite, and validated Qwen JSON assistance. Source spans support extracted claims, with deterministic fallback.",
    ],
    evidence: [
      "公開紀錄包含 41 項通過測試與 300 個虛構情境的 1,800 項 policy checks；屬工程回歸證據。",
      "Recorded engineering verification includes 41 passing tests and 1,800 policy checks over 300 fictional scenarios. These are regression evidence.",
    ],
    scope: [
      "不宣稱真實世界訊息分類準確率。LINE 與 Messenger 新訊息只讀取系統可見預覽；草稿可編輯，不自動傳送。",
      "Real-world triage accuracy is not claimed. New LINE/Messenger content is limited to system-visible previews. Drafts remain editable; no auto-send path exists.",
    ],
  },
];
const suppliedScreenshots = {
  edge: {
    image: "projects/edgeflow-console.png",
    width: 2480,
    height: 1400,
    imageCaption: [
      "EdgeFlow 本地推論控制台",
      "EdgeFlow local inference console",
    ],
  },
  desk: {
    image: "projects/desk-code-agent.png",
    width: 1440,
    height: 900,
    imageCaption: [
      "Desk Code Agent 儲存庫啟動畫面",
      "Desk Code Agent repository onboarding",
    ],
  },
  signal: {
    image: "projects/signaldesk.png",
    width: 1672,
    height: 941,
    imageCaption: [
      "SignalDesk 原生 Windows 介面與 Glance 視窗",
      "SignalDesk native Windows interface and Glance window",
    ],
  },
};
projects.forEach((p) => {
  if (suppliedScreenshots[p.id])
    Object.assign(p, suppliedScreenshots[p.id], { screenshot: true });
});
const displayedProjects = projects.filter(
  (p) => !["fad", "sharing"].includes(p.id),
);
const t = (zhText, enText) => (lang === "zh" ? zhText : enText);
const textOf = (value) => value[lang === "zh" ? 0 : 1];
const codeIcon =
  '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 5 2 10l5 5m6-10 5 5-5 5m-2-13L9 18"/></svg>';
function visual(p) {
  if (p.screenshot)
    return `<div class="project-visual project-screenshot"><img src="${p.image}" alt="${textOf(p.imageCaption)}" loading="lazy" decoding="async" srcset="assets/previews/${p.image.split("/").pop().replace(".png", "")}-720.webp 720w, assets/previews/${p.image.split("/").pop().replace(".png", "")}-1440.webp 1440w" sizes="(max-width:600px) calc(100vw - 40px), (max-width:1099px) 50vw, 55vw" width="${p.width}" height="${p.height}"></div>`;
  if (p.image)
    return `<div class="project-visual actual-figure"><img src="${p.image}" alt="${textOf(p.imageCaption)}" loading="lazy" width="1000" height="600"><span class="figure-caption">${textOf(p.imageCaption)}</span></div>`;
  const label =
    '<span class="visual-label">' +
    {
      edge: "EDGEFLOW / EVIDENCE PIPELINE",
      desk: "DESK / INSPECTABLE WORKSPACE",
      state: "STATEFT / RESIDUAL CAPACITY",
      signal: "SIGNALDESK / LOCAL-FIRST INBOX",
    }[p.id] +
    "</span>";
  const badge =
    '<span class="concept-label">' +
    t("介面概念示意", "CONCEPTUAL ILLUSTRATION") +
    "</span>";
  if (p.id === "edge")
    return `<div class="project-visual visual-edge" aria-label="Conceptual EdgeFlow evidence pipeline illustration">${label}<div class="pipeline-art"><div><span>WORKLOAD</span><b>Define</b><i>Exact-token inputs</i></div><em>·</em><div><span>G0–G8</span><b>Validate</b><i>Raw evidence</i></div><em>·</em><div><span>POLICY</span><b>Decide</b><i>Eligible runs only</i></div></div>${badge}</div>`;
  if (p.id === "desk")
    return `<div class="project-visual visual-desk" aria-label="Conceptual desktop workspace illustration">${label}<div class="desk-window"><div class="desk-titlebar">DESK CODE AGENT / GUIDED DEMO</div><div class="desk-main"><div>REPOSITORY<br><br>src/<br>tests/<br>README.md</div><div>${[90, 65, 80, 55, 74, 85, 42, 67].map((w) => `<i class="code-line" style="--w:${w}%"></i>`).join("")}</div><div>EVIDENCE<br><br>Source<br>Contract<br>Verification</div></div><span class="desk-demo">ILLUSTRATIVE UI · NOT A LIVE RUN</span></div>${badge}</div>`;
  if (p.id === "state")
    return `<div class="project-visual visual-state" aria-label="Conceptual adaptive rank allocation illustration">${label}<div class="rank-art">${[45, 70, 95, 66, 88, 55, 78, 40].map((h) => `<i class="rank-col" style="--h:${h}%"></i>`).join("")}</div>${badge}</div>`;
  return `<div class="project-visual visual-signal" aria-label="Conceptual local inbox illustration">${label}<div class="inbox-art">${[1, 2, 3].map(() => '<div class="inbox-row"><span class="inbox-icon"></span><span class="inbox-lines"><i></i><i></i></span><span class="inbox-check">✓</span></div>').join("")}</div>${badge}</div>`;
}
function renderProjects() {
  document.getElementById("project-grid").innerHTML = displayedProjects
    .map(
      (p) =>
        `<article class="project" data-category="${p.category}"${currentFilter !== "all" && currentFilter !== p.category ? " hidden" : ""}>${visual(p)}<div class="project-body"><div class="project-category"><span>${textOf(p.type)}</span><span>${textOf(p.status)}</span></div><h3>${p.title}</h3><p>${textOf(p.description)}</p><div class="tags">${p.tags.map((tag) => `<span class="tag">${tag}</span>`).join("")}</div><div class="project-links"><button class="detail-button" data-project="${p.id}" aria-label="${t("查看專案詳情：", "Project details: ")}${p.title}">${t("專案詳情", "Project details")}</button><a class="repo-link" href="https://github.com/hanklin9188/${p.repo}" target="_blank" rel="noopener noreferrer">GitHub ${codeIcon}</a></div></div></article>`,
    )
    .join("");
  updateCount();
}
function updateCount() {
  const n = displayedProjects.filter(
    (p) => currentFilter === "all" || p.category === currentFilter,
  ).length;
  document.getElementById("project-count").textContent =
    `${n} ${t("個專案", "PROJECTS")}`;
}
const dialog = document.getElementById("case-dialog");
let lastProjectButton = null;
document.getElementById("project-grid").addEventListener("click", (e) => {
  const button = e.target.closest("[data-project]");
  if (!button) return;
  const p = projects.find((p) => p.id === button.dataset.project);
  lastProjectButton = button;
  document.getElementById("dialog-content").innerHTML =
    `<h2 id="dialog-title">${p.title}</h2><p>${textOf(p.description)}</p>${p.image ? `<img class="dialog-figure" src="${p.image}" alt="${textOf(p.imageCaption)}"><p class="dialog-caption">${textOf(p.imageCaption)}</p>` : ""}<h3>${t("研究／工程問題", "The question")}</h3><p>${textOf(p.problem)}</p><h3>${t("方法與實作", "The implementation")}</h3><p>${textOf(p.implementation)}</p><h3>${t("目前證據", "The evidence")}</h3><p>${textOf(p.evidence)}</p><h3>${t("結果範圍與專案狀態", "Scope & current status")}</h3><p class="dialog-note">${textOf(p.scope)}</p><div class="dialog-links"><a class="button primary" href="https://github.com/hanklin9188/${p.repo}" target="_blank" rel="noopener noreferrer">${t("檢視原始碼與文件", "Code & documentation")}</a>${p.paper ? `<a class="button secondary" href="${p.paper}" target="_blank" rel="noopener noreferrer">${t("閱讀論文 PDF", "Read paper PDF")}</a>` : ""}</div>`;
  dialog.showModal();
  document.body.style.overflow = "hidden";
  document.getElementById("close-dialog").focus();
});
document
  .getElementById("close-dialog")
  .addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      dialog.close();
  }
});
dialog.addEventListener("close", () => {
  document.body.style.overflow = "";
  lastProjectButton?.focus({ preventScroll: true });
});
document.querySelectorAll("[data-filter]").forEach((button) =>
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    document.querySelectorAll("[data-filter]").forEach((b) => {
      const active = b === button;
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    document
      .querySelectorAll(".project")
      .forEach(
        (p) =>
          (p.hidden =
            currentFilter !== "all" && p.dataset.category !== currentFilter),
      );
    updateCount();
    document.dispatchEvent(new CustomEvent("portfolio:filter"));
  }),
);
function applyLanguage() {
  document.documentElement.lang = lang === "zh" ? "zh-Hant" : "en";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const value = translations[lang][el.dataset.i18n];
    if (value !== undefined) el.innerHTML = value;
  });
  const button = document.getElementById("language");
  button.textContent = lang === "zh" ? "EN" : "中文";
  button.setAttribute(
    "aria-label",
    lang === "zh" ? "EN — Switch to English" : "中文 — 切換至繁體中文",
  );
  document.title =
    lang === "zh"
      ? "Yen-Han Lin — AI / ML 工程與研究"
      : "Yen-Han Lin — AI / ML Engineering";
  renderProjects();
  document
    .getElementById("demo-preview")
    ?.setAttribute(
      "title",
      lang === "zh"
        ? "Adaptive Exit 完整介面預覽"
        : "Adaptive Exit complete interface preview",
    );
  if (dialog.open) dialog.close();
  document.dispatchEvent(new CustomEvent("portfolio:language"));
}
document.getElementById("language").addEventListener("click", () => {
  lang = lang === "zh" ? "en" : "zh";
  try {
    localStorage.setItem("portfolio-language", lang);
  } catch {}
  applyLanguage();
});
applyLanguage();
