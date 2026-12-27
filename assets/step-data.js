// OpenRSE Fig. 3 and the built-in methods table. "key" belongs under YAML methods.
// “papers” records the figure’s literature mapping, not implementation dependencies.
// Step 05 maps to task examples instead. Shared executors and TIGER decoding are uncounted.
window.RSESteps = [
  {
    id: 1, title: "划定研究范围", en: "Scope Resolution",
    description: "先确认本轮要改进哪个推荐任务，并保留任务已有的约束。后续提案都要遵守这些边界。",
    descEn: "Set the task and carry its constraints into the round. Every proposal must stay within these bounds.",
    input: "ScopeInput", output: "ScopeSpec", key: "resolve_scope", composable: false,
    methods: [
      {name: "Open Exploration", value: "open", note: "保留已给出的约束，允许在其余方向自由探索。", noteEn: "Explore any direction that respects the task’s existing constraints.", papers: ["EvoRec", "RecEvolve", "E2E-SER", "Self-EvolveRec"], counted: true},
      {name: "Explicit Constraints", value: "constrained", note: "要求任务明确列出约束。约束为空时停止，避免无边界搜索。", noteEn: "Require an explicit list of constraints before starting the search.", papers: ["AgentX", "Astar", "RecHarness", "RecRSI"], counted: true}
    ]
  },
  {
    id: 2, title: "检索研究依据", en: "Knowledge Retrieval",
    description: "收集能解释当前模型表现的材料。论文摘录、任务诊断和历史实验可以一起使用，方便追溯每个想法的来源。",
    descEn: "Gather evidence about the current model. Combine paper excerpts, task diagnostics and prior experiments while keeping their sources traceable.",
    input: "KnowledgeInput", output: "KnowledgeBundle", key: "retrieve_knowledge", composable: true,
    methods: [
      {name: "Paper Retrieval", value: "paper_retrieval", note: "读取本地 Markdown 或纯文本论文摘录，记录文件指纹。", noteEn: "Read local Markdown or plain-text excerpts and record file hashes.", papers: ["AgentX"], counted: true},
      {name: "Task Diagnostics", value: "task_diagnostics", note: "结合源码和基线测量结果诊断问题，分开记录观察与推测。", noteEn: "Use source code and baseline measurements to diagnose problems. Keep observations separate from hypotheses.", papers: ["Self-EvolveRec", "RecHarness"], counted: true},
      {name: "Historical Experience", value: "historical_experience", note: "找出同一任务中仍有效的历史记录，并保留原始实验出处。", noteEn: "Retrieve relevant records for this task, excluding retracted memories.", papers: ["VirtualMLE", "EvoRec", "RecEvolve", "Auto-RecSys"], counted: true}
    ]
  },
  {
    id: 3, title: "生成候选提案", en: "Proposal Generation",
    description: "把研究依据变成一批可验证的提案。每个提案说明准备改什么、为什么可能有效，以及如何验证。",
    descEn: "Turn evidence into testable proposals. Each names a change, explains why it might help and describes how to verify it.",
    input: "GenerateInput", output: "ProposalBatch", key: "generate_proposals", composable: false,
    methods: [
      {name: "Evidence Reasoning", value: "evidence_reasoning", note: "根据已有证据推理，提出具体的改进假设。", noteEn: "Reason from the available evidence to propose concrete changes.", papers: ["AgentX", "EvoRec", "VirtualMLE", "Self-EvolveRec"], counted: true},
      {name: "Explicit Search", value: "explicit_search", note: "先从源码确定可搜索的候选范围，再用给定的随机种子搜索。", noteEn: "Define a candidate space from the source code and search it with a fixed seed.", papers: ["RecHarness", "RecRSI", "DualEvolve"], counted: true},
      {name: "Learned Generation", value: "learned_generation", note: "用学到的评分模型引导已有方案变化，生成新提案。", noteEn: "Use a learned scorer to guide mutations of seed proposals.", papers: ["Astar"], counted: true}
    ]
  },
  {
    id: 4, title: "筛选实验提案", en: "Proposal Selection",
    description: "从本轮候选中选出一个进入正式实验。可以直接根据证据判断，也可以先让多个候选用相同的小额预算试跑。",
    descEn: "Select one candidate for a formal experiment. Estimate its potential from existing evidence or compare several candidates in short trials.",
    input: "SelectInput", output: "Selection", key: "select_proposal", composable: false,
    methods: [
      {name: "Model Estimate", value: "model_estimate", note: "由模型结合研究目标、已有证据与历史表现选择方案，省去试跑。", noteEn: "Use the research goal, evidence and past results to choose a proposal without running trials.", papers: ["RecHarness", "Astar", "E2E-SER"], counted: true},
      {name: "Short Probe Screening", value: "probe_screening", note: "比较等预算短实验的实测分数。胜出方案的代码可用于正式重训。", noteEn: "Compare equal-budget probes. The winning source snapshot can carry over into formal retraining.", papers: ["Try Before You Evolve", "DualEvolve"], counted: true}
    ]
  },
  {
    id: 5, title: "制定实验计划", en: "Experiment Planning",
    description: "在修改源码前确定实验预算、修改内容、观察目标和通过标准。框架把这些细节与选中的提案和基线一起写入实验计划。",
    descEn: "Fix the budget, planned edits, observations and pass criteria before changing code. The framework binds these details to the selected proposal and parent model.",
    input: "PlanInput", output: "PlanDetails", key: "build_plan", composable: false,
    methods: [
      {name: "Feature Plan", value: "feature_plan", note: "规划输入特征的改动，确保训练和推理时的处理一致。", noteEn: "Keep feature processing consistent across training and inference.", papers: [], counted: true},
      {name: "Model Plan", value: "model_plan", note: "规划模型结构和模块改动，并安排维度与权重检查。", noteEn: "Plan architectural changes and check tensor shapes and checkpoints.", papers: [], counted: true},
      {name: "Training Plan", value: "training_plan", note: "规划优化器、采样或训练日程。", noteEn: "Specify the optimizer, sampling or schedule.", papers: [], counted: true},
      {name: "Decoding Plan", value: "decoding_plan", note: "保持模型权重不变，规划如何调整解码策略。", noteEn: "Plan changes to the decoding strategy while keeping the model weights fixed.", papers: [], counted: false}
    ]
  },
  {
    id: 6, title: "分析代码仓库", en: "Repository Analysis",
    description: "把实验计划对应到具体的源码文件，检查哪些地方能改、哪些条件会阻碍执行。这一步由所有任务共用。",
    descEn: "Map the plan to source files and check whether it can run as written. All tasks share this step.",
    input: "RepositoryInput", output: "AgentTaskResult", key: "analyze_repository", composable: false,
    methods: [
      {name: "Codebase & Feasibility Analyzer", value: "default", note: "定位代码和执行入口，用文件证据说明计划能否按原样执行。", noteEn: "Locate code and entry points, then cite files that establish feasibility or reveal blockers.", papers: [], counted: false}
    ]
  },
  {
    id: 7, title: "实现与意图检查", en: "Implementation & Intent Check",
    description: "在独立工作区实现改动并运行基础检查。启用意图验证时，还会检查代码行为是否符合提案中的预期。",
    descEn: "Apply edits in an isolated workspace and run basic checks. Optional intent verification tests whether the code behaves as the proposal specifies.",
    input: "ImplementationInput", output: "ImplementationResult", key: "implement_and_check", composable: false,
    methods: [
      {name: "Intent Verification", value: "intent_verification", note: "按预先约定的标准检查改动，验证代码是否实现了研究意图。", noteEn: "Test the implementation against the criteria set before editing.", papers: ["AgentX", "RecRSI"], counted: true},
      {name: "Standard Implementation", value: "default", note: "共享执行器按计划修改允许编辑的文件，保留代码版本和检查日志。", noteEn: "Edit permitted files and retain the code version and check logs.", papers: [], counted: false}
    ]
  },
  {
    id: 8, title: "训练与机制检查", en: "Training & Mechanism Check",
    description: "按任务协议训练候选模型，或为固定权重任务复用已有模型。启用机制验证时，用运行证据判断新机制是否真正生效。",
    descEn: "Train the candidate or reuse a fixed checkpoint as the task requires. Optional mechanism checks examine whether the proposed behavior is active at runtime.",
    input: "TrainingInput", output: "TrainingResult", key: "run_training", composable: false,
    methods: [
      {name: "Mechanism Verification", value: "mechanism_verification", note: "结合训练产物检查预期行为，单独保存检查结果，便于区分机制失效和检查出错。", noteEn: "Inspect training artifacts and record check outcomes separately so checker errors remain distinguishable from negative findings.", papers: ["AgentX"], counted: true},
      {name: "Standard Training", value: "default", note: "按任务要求训练并保存模型，或复用已有的固定权重。", noteEn: "Train and save the model or reuse a fixed checkpoint, as specified by the task.", papers: [], counted: false}
    ]
  },
  {
    id: 9, title: "固定协议评测", en: "Fixed-Protocol Evaluation",
    description: "在同一任务内锁定验证数据和评分规则，让不同研究策略可以直接比较。正式分数与前两步的检查结果分开记录。",
    descEn: "Keep validation data and scoring rules fixed within a task. The formal score is recorded separately from the two preceding checks.",
    input: "EvaluationInput", output: "dict[str, float]", key: "evaluate", composable: false,
    methods: [
      {name: "Fixed-Protocol Evaluator", value: "fixed_protocol", note: "由任务适配器按固定的公开验证协议打分，返回指标名称和数值。", noteEn: "Use the task adapter’s public validation protocol to return named metric values.", papers: ["AutoRSE"], counted: true}
    ]
  },
  {
    id: 10, title: "分析实验结果", en: "Result Analysis",
    description: "比较候选方案与本轮基线的得分。还可按用户群体分析差异，或检查结果是否支持原假设。",
    descEn: "Compare the candidate with the baseline. Optionally inspect user segments or check whether the results support the hypothesis.",
    input: "AnalysisInput", output: "ResultAnalysis", key: "analyze_result", composable: true,
    methods: [
      {name: "Effect Analysis", value: "effect_analysis", note: "直接计算候选相对基线的指标变化，不推断变化原因。", noteEn: "Compute metric changes against the parent without attributing causes.", papers: ["RecHarness", "Astar", "Try Before You Evolve", "E2E-SER", "AgentX"], counted: true},
      {name: "Segment Diagnostics", value: "segment_diagnostics", note: "按任务支持的用户或物品分组检查表现，例如按用户历史长度比较。", noteEn: "Inspect task-specific user or item groups, such as users grouped by history length.", papers: ["Try Before You Evolve", "DualEvolve", "AgentX"], counted: true},
      {name: "Hypothesis Analysis", value: "hypothesis_analysis", note: "回看提案中的假设，结合测量结果判断证据是否充分。", noteEn: "Assess the original proposal against the measured evidence.", papers: ["AgentX", "RecRSI"], counted: true}
    ]
  },
  {
    id: 11, title: "选取反馈证据", en: "Evidence Selection",
    description: "决定本轮哪些信息值得带到下一轮。可以选最终结果，也可以保留中途失败、修复或跳过步骤的记录。",
    descEn: "Choose which signals to carry forward. These can include final outcomes and records of failed, retried or skipped steps.",
    input: "EvidenceInput", output: "EvidenceBundle", key: "select_evidence", composable: true,
    methods: [
      {name: "Result Feedback", value: "result_feedback", note: "汇集实验状态、指标、检查摘要和已有分析，附上结果文件出处。", noteEn: "Collect status, scores, check summaries and available analyses with a reference to the result file.", papers: ["RecHarness", "Astar", "VirtualMLE", "EvoRec", "RecEvolve"], counted: true},
      {name: "Process Feedback", value: "process_feedback", note: "从执行记录中选取成功、失败或跳过的事件，保留可追溯的线索。", noteEn: "Select traceable execution events, including successes, failures and skipped steps.", papers: ["AgentX", "Auto-RecSys", "DualEvolve", "EvoRec"], counted: true}
    ]
  },
  {
    id: 12, title: "提炼实验经验", en: "Experience Distillation",
    description: "把选中的证据整理成可复用的经验。实测事实、对结果的解释和下次可尝试的做法可以分别保存。",
    descEn: "Turn the selected evidence into reusable knowledge. Keep measured facts, interpretations and suggested procedures separate.",
    input: "DistillInput", output: "DistilledExperience", key: "distill_experience", composable: true,
    methods: [
      {name: "Factual State", value: "facts_only", note: "只保留可核对的实验事实，避免把解释写成测量结果。", noteEn: "Retain verifiable experiment facts without adding interpretations.", papers: ["RecRSI", "RecEvolve", "E2E-SER", "Self-EvolveRec"], counted: true},
      {name: "Reflective Summary", value: "reflective_summary", note: "根据证据解释本轮表现，写下适用条件与后续建议。", noteEn: "Interpret the evidence and record conditions and recommendations for future rounds.", papers: ["AgentX", "VirtualMLE", "RecHarness"], counted: true},
      {name: "Reusable Methods", value: "reusable_methods", note: "提取下次可以复用的做法，并检查支撑证据和适用条件。", noteEn: "Extract reusable procedures and check their supporting evidence and applicability.", papers: ["EvoRec", "Auto-RecSys", "RecHarness"], counted: true}
    ]
  },
  {
    id: 13, title: "更新研究能力", en: "Capability Update",
    description: "用实验经验和原始证据更新 Harness 的研究状态，并保存新版本，指导下一轮提出和筛选方案。基线模型由单独的评分规则决定。",
    descEn: "Use the experimental evidence to update the harness’s versioned research state and guide future proposals and selection. A separate scoring rule determines whether the candidate becomes the new baseline.",
    input: "UpdateInput", output: "UpdateReceipt", key: "apply_update", composable: true,
    methods: [
      {name: "Context Memory", value: "context_memory", note: "将事实、反思或可复用做法存为带来源的记忆，供后续检索。", noteEn: "Store facts, reflections or procedures with their sources for future retrieval.", papers: ["VirtualMLE", "EvoRec", "RecHarness"], counted: true},
      {name: "Selection Policy Stats", value: "selection_statistics", note: "按协议、基线和改进方向统计有效测量次数、失败次数与累计收益。", noteEn: "Track measured trials, failures and cumulative gains by protocol, parent and action.", papers: ["RecHarness", "DualEvolve"], counted: true},
      {name: "Research Rules", value: "research_tools", note: "把历史反馈写成研究规则，例如降低无收益方向的优先级或要求先检查失败原因。", noteEn: "Turn outcomes into rules that lower a direction’s priority or require checks after a failure.", papers: ["AgentX", "Self-EvolveRec", "DualEvolve"], counted: true},
      {name: "Proposal Scorer", value: "research_model", note: "结合提案特征和已测收益更新评分模型，帮助下一轮生成候选。", noteEn: "Update the proposal scorer from proposal features and measured gains.", papers: ["Astar"], counted: true}
    ]
  }
];
