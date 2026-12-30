// OpenRSE offline configuration builder. Protocol, model and budget settings come
// from the six upstream configs/tasks templates. No API call or package required.
(function (root) {
  'use strict';

  const tasks = [
    {id: 'tiger', name: 'TIGER', dataset: 'Amazon Beauty', metric: 'NDCG@10', source: 'tiger_beauty.yaml'},
    {id: 'hstu', name: 'HSTU', dataset: 'Amazon Beauty', metric: 'NDCG@10', source: 'hstu_beauty.yaml'},
    {id: 'wukong', name: 'WuKong', dataset: 'MovieLens Latest', metric: 'AUC', source: 'wukong_movielenslatest.yaml'},
    {id: 'rankmixer', name: 'RankMixer', dataset: 'Criteo-5M', metric: 'AUC', source: 'rankmixer_criteo5m.yaml'},
    {id: 'intsr', name: 'IntSR', dataset: 'Amazon Kindle', metric: 'Macro NDCG@10', source: 'intsr_kindle.yaml'},
    {id: 'onetrans', name: 'OneTrans', dataset: 'KuaiSAR v2', metric: 'Click AUC', source: 'onetrans_kuaisar.yaml'}
  ];
  const specs = [
    [3, 'generate_proposals', '生成提案', 'Proposal generation', [
      ['evidence_reasoning', '证据推理', 'Evidence reasoning',
        '结合研究目标和已有证据，提出可验证的改动假设。',
        'Use the research goal and available evidence to form a testable hypothesis about a change.'],
      ['explicit_search', '显式搜索', 'Explicit search',
        '先从代码和证据中构造候选集合，再按固定随机种子抽取方案。',
        'Use the code and evidence to build a pool of proposals, then sample it with a fixed random seed.'],
      ['learned_generation', '学习式生成', 'Learned generation',
        '第一轮先收集观测。第 13 步更新提案评分器，供后续生成使用。',
        'Collect observations in the first round. Step 13 updates the proposal scorer to guide generation in later rounds.']
    ]],
    [4, 'select_proposal', '筛选提案', 'Proposal selection', [
      ['model_estimate', '模型估计', 'Model estimate',
        '由语言模型根据已有证据选择方案，跳过额外试验。',
        'The language model selects a proposal using existing evidence, without extra trials.'],
      ['probe_screening', '短测筛选', 'Short probe screening',
        '每轮用相同预算短测两个候选，选出一个正式评测。短测会增加开销。',
        'Run short trials for two candidates with equal budgets each round. Only the winner gets a full evaluation. Trials add cost.']
    ]],
    [12, 'distill_experience', '经验蒸馏', 'Experience distillation', [
      ['facts_only', '仅记录事实', 'Facts only',
        '保留实测结果及其依据，跳过模型反思。', 'Save measured results and supporting evidence. Skip the model’s reflection step.'],
      ['reflective_summary', '反思总结', 'Reflective summary',
        '根据本轮证据总结经验，写入下一轮可用的上下文。', 'Summarize lessons from this round’s evidence and add them to the next round’s context.'],
      ['reusable_methods', '可复用方法', 'Reusable methods',
        '记录可复用的做法，同时保留适用条件和支持证据。', 'Record reusable methods, when they apply and the evidence behind them.'],
      ['combined', '组合三种方法', 'Combine all three',
        '并行选用事实、反思和可复用方法，合并为同一步的输出。', 'Combine all three methods in one step and merge their outputs.']
    ]]
  ];
  const distillers = ['facts_only', 'reflective_summary', 'reusable_methods'];
  const templates = {
    "tiger": {
      "defaults": {
        "generate_proposals": "evidence_reasoning",
        "select_proposal": "model_estimate",
        "distill_experience": "reflective_summary"
      },
      "methods": {
        "build_plan": "decoding_plan",
        "resolve_scope": "open",
        "retrieve_knowledge": "task_diagnostics",
        "evaluate": "fixed_protocol",
        "analyze_result": [
          "effect_analysis",
          "segment_diagnostics",
          "hypothesis_analysis"
        ]
      },
      "harnesses": {
        "retrieve_knowledge.task_diagnostics": "mini_swe",
        "build_plan.decoding_plan": "direct_llm",
        "analyze_repository.default": "mini_swe",
        "implement_and_check.default": "mini_swe",
        "run_training.default": "mini_swe",
        "analyze_result.hypothesis_analysis": "direct_llm"
      },
      "assigned": [
        "open",
        "task_diagnostics",
        "model_estimate",
        "fixed_protocol",
        "effect_analysis",
        "segment_diagnostics"
      ],
      "count": 1,
      "scenario": "scenario:\n  task_id: tiger-beauty-decoding\n  adapter: tiger\n  goal: Improve TIGER full-catalog Beauty NDCG@10 under the selected training and decoding protocol.\n  source_mode: source\n  repository: ../../tasks/tiger_beauty/source\n  task_manifest: ../../tasks/tiger_beauty/task.json\n  metric: ndcg_at_10\n  direction: max\n  protocol_id: beauty-full-validation/beam30/top10/unprepared\n  seed: 2024\n  command_timeout: 900\n  constraints:\n    - \"Full Beauty public validation, beam=30, ten unique unseen catalog items per user.\"\n    - \"Never read validation targets or test labels in candidate recommendation code. Do not modify the harness or fixed evaluator.\"",
      "runtime": "model:\n  backend: litellm\n  model_name: openai/deepseek-v4.1-flash\n  temperature: null\n  max_tokens: 8192\n  timeout_seconds: 180\nbudget:\n  max_rounds: 2\n  max_calls: 1000\n  max_cost: 5\n  wall_time_seconds: 7200\nagent_step_limit: 80\nagent_timeout: 1200"
    },
    "hstu": {
      "defaults": {
        "generate_proposals": "evidence_reasoning",
        "select_proposal": "model_estimate",
        "distill_experience": "reflective_summary"
      },
      "methods": {
        "retrieve_knowledge": [
          "task_diagnostics",
          "historical_experience"
        ],
        "build_plan": "model_plan",
        "implement_and_check": "intent_verification",
        "run_training": "mechanism_verification",
        "analyze_result": [
          "effect_analysis",
          "hypothesis_analysis"
        ]
      },
      "harnesses": {
        "retrieve_knowledge.task_diagnostics": "mini_swe",
        "build_plan.model_plan": "direct_llm",
        "analyze_repository.default": "mini_swe",
        "implement_and_check.intent_verification": "mini_swe",
        "run_training.mechanism_verification": "mini_swe",
        "analyze_result.hypothesis_analysis": "direct_llm"
      },
      "assigned": [
        "evidence_reasoning",
        "model_plan",
        "intent_verification",
        "mechanism_verification",
        "hypothesis_analysis"
      ],
      "count": 1,
      "scenario": "scenario:\n  task_id: hstu-beauty\n  adapter: hstu\n  goal: Improve full-catalog Beauty NDCG@10 with the HSTU model under the same validation protocol.\n  source_mode: source\n  repository: ../../tasks/hstu/source\n  task_manifest: ../../tasks/hstu/task.json\n  metric: ndcg_at_10\n  direction: max\n  protocol_id: autorse-public-v2-hstu-full\n  command_timeout: 43200",
      "runtime": "model:\n  backend: litellm\n  model_name: openai/deepseek-v4.1-flash\n  temperature: null\n  max_tokens: 8192\n  timeout_seconds: 180\nbudget:\n  max_rounds: 2\n  wall_time_seconds: 172800"
    },
    "wukong": {
      "defaults": {
        "generate_proposals": "explicit_search",
        "select_proposal": "probe_screening",
        "distill_experience": "reflective_summary"
      },
      "methods": {
        "retrieve_knowledge": [
          "task_diagnostics",
          "historical_experience"
        ],
        "build_plan": "training_plan",
        "apply_update": [
          "context_memory",
          "selection_statistics"
        ]
      },
      "harnesses": {
        "retrieve_knowledge.task_diagnostics": "mini_swe",
        "build_plan.training_plan": "direct_llm",
        "analyze_repository.default": "mini_swe",
        "implement_and_check.default": "mini_swe",
        "run_training.default": "mini_swe",
        "analyze_result.hypothesis_analysis": "direct_llm"
      },
      "assigned": [
        "explicit_search",
        "probe_screening",
        "training_plan",
        "selection_statistics"
      ],
      "count": 2,
      "scenario": "scenario:\n  task_id: wukong-movielenslatest\n  adapter: wukong\n  goal: Improve WuKong validation AUC on MovieLens Latest under the fixed data split.\n  source_mode: source\n  repository: ../../tasks/wukong/source\n  task_manifest: ../../tasks/wukong/task.json\n  metric: auc\n  direction: max\n  protocol_id: autorse-public-v2-wukong-full\n  seed: 2024\n  command_timeout: 43200",
      "runtime": "model:\n  backend: litellm\n  model_name: openai/deepseek-v4.1-flash\n  temperature: null\n  max_tokens: 8192\n  timeout_seconds: 180\nbudget:\n  max_rounds: 2\n  wall_time_seconds: 172800"
    },
    "rankmixer": {
      "defaults": {
        "generate_proposals": "explicit_search",
        "select_proposal": "model_estimate",
        "distill_experience": "combined"
      },
      "methods": {
        "retrieve_knowledge": [
          "historical_experience",
          "task_diagnostics"
        ],
        "apply_update": "context_memory"
      },
      "harnesses": {
        "retrieve_knowledge.task_diagnostics": "mini_swe",
        "build_plan.training_plan": "direct_llm",
        "analyze_repository.default": "mini_swe",
        "implement_and_check.default": "mini_swe",
        "run_training.default": "mini_swe",
        "analyze_result.hypothesis_analysis": "direct_llm"
      },
      "assigned": [
        "historical_experience",
        "facts_only",
        "reflective_summary",
        "reusable_methods",
        "context_memory"
      ],
      "count": 2,
      "scenario": "scenario:\n  task_id: rankmixer-criteo5m\n  adapter: rankmixer\n  goal: Improve RankMixer validation AUC on the fixed Criteo-5M split.\n  source_mode: source\n  repository: ../../tasks/rankmixer/source\n  task_manifest: ../../tasks/rankmixer/task.json\n  metric: auc\n  direction: max\n  protocol_id: autorse-public-v2-rankmixer-full\n  seed: 2024\n  command_timeout: 43200\n  # Framework validation budget; fixed scoring still uses the full validation split.\n  execution:\n    max_optimizer_steps: 400",
      "runtime": "model:\n  backend: litellm\n  model_name: openai/deepseek-v4.1-flash\n  temperature: null\n  max_tokens: 8192\n  timeout_seconds: 180\nbudget:\n  max_rounds: 2\n  wall_time_seconds: 172800"
    },
    "intsr": {
      "defaults": {
        "generate_proposals": "explicit_search",
        "select_proposal": "model_estimate",
        "distill_experience": "reflective_summary"
      },
      "methods": {
        "build_plan": "feature_plan",
        "resolve_scope": "constrained",
        "retrieve_knowledge": [
          "paper_retrieval",
          "task_diagnostics"
        ],
        "select_evidence": [
          "result_feedback",
          "process_feedback"
        ]
      },
      "harnesses": {
        "retrieve_knowledge.task_diagnostics": "mini_swe",
        "build_plan.feature_plan": "direct_llm",
        "analyze_repository.default": "mini_swe",
        "implement_and_check.default": "mini_swe",
        "run_training.default": "mini_swe",
        "analyze_result.hypothesis_analysis": "direct_llm"
      },
      "assigned": [
        "constrained",
        "paper_retrieval",
        "feature_plan",
        "result_feedback",
        "process_feedback"
      ],
      "count": 1,
      "scenario": "scenario:\n  task_id: intsr-kindle\n  adapter: intsr\n  goal: Improve the equal-weight mean of recommendation and search NDCG@10 on Kindle under the fixed candidate protocol.\n  source_mode: source\n  repository: ../../tasks/intsr/source\n  task_manifest: ../../tasks/intsr/task.json\n  metric: macro_ndcg_at_10\n  direction: max\n  protocol_id: autorse-public-v2-intsr-fixed100\n  seed: 2024\n  command_timeout: 43200\n  # Joint training is bounded in complete recommendation/search update cycles.\n  execution:\n    max_optimizer_steps: 1500\n  knowledge_paths:\n    - ../../sources/papers/intsr/intsr_2509.21179.md\n    - ../../sources/papers/intsr/unifiedssr_2310.13921.md\n    - ../../sources/papers/intsr/unisar_2404.09520.md\n  constraints:\n    - Preserve the fixed candidate sets and evaluate recommendation and search separately.\n    - Rank using only information available at prediction time and report their equal-weight Macro NDCG@10.",
      "runtime": "model:\n  backend: litellm\n  model_name: openai/deepseek-v4.1-flash\n  temperature: null\n  max_tokens: 8192\n  timeout_seconds: 180\nbudget:\n  max_rounds: 2\n  wall_time_seconds: 172800"
    },
    "onetrans": {
      "defaults": {
        "generate_proposals": "learned_generation",
        "select_proposal": "model_estimate",
        "distill_experience": "reflective_summary"
      },
      "methods": {
        "retrieve_knowledge": [
          "task_diagnostics",
          "historical_experience"
        ],
        "apply_update": [
          "context_memory",
          "research_model",
          "research_tools"
        ]
      },
      "harnesses": {
        "retrieve_knowledge.task_diagnostics": "mini_swe",
        "build_plan.training_plan": "direct_llm",
        "analyze_repository.default": "mini_swe",
        "implement_and_check.default": "mini_swe",
        "run_training.default": "mini_swe",
        "analyze_result.hypothesis_analysis": "direct_llm"
      },
      "assigned": [
        "learned_generation",
        "research_tools",
        "research_model"
      ],
      "count": 1,
      "scenario": "scenario:\n  task_id: onetrans-kuaisar\n  adapter: onetrans\n  goal: Improve OneTrans click AUC on the first 204800 KuaiSAR validation samples.\n  source_mode: source\n  repository: ../../tasks/onetrans/source\n  task_manifest: ../../tasks/onetrans/task.json\n  metric: auc\n  direction: max\n  protocol_id: autorse-public-v2-onetrans-first204800\n  seed: 2024\n  command_timeout: 43200\n  # Each update includes eight accumulated microbatches; fixed scoring is unchanged.\n  execution:\n    max_optimizer_steps: 40",
      "runtime": "model:\n  backend: litellm\n  model_name: openai/deepseek-v4.1-flash\n  temperature: null\n  max_tokens: 8192\n  timeout_seconds: 180\nbudget:\n  max_rounds: 2\n  wall_time_seconds: 172800"
    }
  };

  function template(id) {
    if (typeof id !== 'string' || !Object.prototype.hasOwnProperty.call(templates,id)) {
      throw new Error('Unknown OpenRSE task');
    }
    return templates[id];
  }

  function defaults(id) {
    return {...template(id).defaults};
  }

  function controls(id, language = 'zh') {
    const initial = defaults(id);
    const en = language === 'en' || language.startsWith('en-');
    return specs.map(([step,key,zhLabel,enLabel,options]) => ({
      step, key, label: en ? enLabel : zhLabel, default: initial[key],
      options: options.map(([value,zh,enName,help,enHelp]) => ({
        value, label: en ? enName : zh, help: en ? enHelp : help
      }))
    }));
  }

  // Reject arbitrary keys and values. Only registered methods can reach YAML.
  function resolve(id, overrides = {}) {
    const selected = defaults(id);
    if (overrides === null || typeof overrides !== 'object' || Array.isArray(overrides)) {
      throw new Error('Expected a map of OpenRSE methods');
    }
    for (const [key, value] of Object.entries(overrides)) {
      const spec = specs.find(s => s[1] === key);
      if (!spec || !spec[4].some(entry => entry[0] === value)) {
        throw new Error('Unsupported OpenRSE control or option: ' + key);
      }
      selected[key] = value;
    }
    return selected;
  }

  function filename(id) {
    template(id);
    return id + '_playground.yaml';
  }
  const path = id => 'configs/tasks/' + filename(id);
  const runCommand = id => 'openrse run --config ' + path(id);
  const command = id => runCommand(id) + ' --plan';
  const yamlValue = v => Array.isArray(v) ? '[' + v.join(', ') + ']' : v;
  const lines = o => Object.entries(o).map(([k,v]) => '  ' + k + ': ' + yamlValue(v));
  const list = v => Array.isArray(v) ? v : [v];

  function selectedMethods(base, selected) {
    const distill = selected.distill_experience === 'combined' ? distillers : selected.distill_experience;
    const methods = {...selected, distill_experience: distill, ...base.methods};
    const updates = list(methods.apply_update || 'context_memory');
    if (selected.generate_proposals === 'learned_generation' && !updates.includes('research_model')) {
      methods.apply_update = [...updates, 'research_model'];
    }
    return methods;
  }

  // Resolve implicit registry defaults for the diagram without adding them to the YAML.
  function workflow(id, values = {}) {
    const methods = selectedMethods(template(id), resolve(id, values));
    return {
      resolve_scope:'open', build_plan:'training_plan', analyze_repository:'default', implement_and_check:'default',
      run_training:'default', evaluate:'fixed_protocol', analyze_result:['effect_analysis','hypothesis_analysis'],
      select_evidence:['result_feedback','process_feedback'],
      apply_update:'context_memory', ...methods
    };
  }

  function generate(id, values = {}) {
    const base = template(id);
    const selected = resolve(id, values);
    const methods = selectedMethods(base, selected);
    const gen = selected.generate_proposals;
    const probe = selected.select_proposal === 'probe_screening';
    const distill = methods.distill_experience;
    const harnesses = {...base.harnesses};
    harnesses['generate_proposals.' + gen] = 'direct_llm';
    if (!probe) harnesses['select_proposal.model_estimate'] = 'direct_llm';
    for (const method of list(distill)) {
      if (method !== 'facts_only') harnesses['distill_experience.' + method] = 'direct_llm';
    }

    // Retain upstream acceptance checks, replacing only methods that changed.
    const assigned = new Set(base.assigned);
    if (gen !== base.defaults.generate_proposals) {
      assigned.delete(base.defaults.generate_proposals);
      assigned.add(gen);
    }
    if (selected.select_proposal !== base.defaults.select_proposal) {
      assigned.delete(base.defaults.select_proposal);
      assigned.add(selected.select_proposal);
    }
    if (selected.distill_experience !== base.defaults.distill_experience) {
      for (const method of distillers) assigned.delete(method);
      for (const method of list(distill)) assigned.add(method);
    }
    if (gen === 'learned_generation' && !list(base.methods.apply_update).includes('research_model')) assigned.add('research_model');
    return [
      '# ' + path(id),
      'methods:', ...lines(methods),
      'proposal_count: ' + (probe ? 2 : base.count),
      ...(probe ? ['probe_selection: implementation'] : []),
      'prepare_root: ../..', 'run_root: ../../runs', base.scenario,
      'harnesses:', ...lines(harnesses),
      'acceptance:', '  assigned:', ...Array.from(assigned, m => '    - ' + m),
      base.runtime, ''
    ].join('\n');
  }
  root.RSEConfig = {tasks, controls, defaults, workflow, generate, filename, path, command, runCommand};
})(window);
