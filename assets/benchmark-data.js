// OpenRSE §5, Table 2 (tab:audit). Each checkpoint reports the mean
// and standard deviation of the running maximum over three runs.
// Task order matches the paper, not the task selector or the coverage run.
window.RSEStudy = {
  model: 'deepseek-v4.1-flash-1017',
  runs: 3,
  rounds: [2, 4, 6],
  tasks: [
    {id:'tiger', name:'TIGER', dataset:'Amazon Beauty', metric:'NDCG@10',
      baseline:0.0145, means:[0.0178, 0.0185, 0.0185], std:[0.0011, 0.0015, 0.0015]},
    {id:'hstu', name:'HSTU', dataset:'Amazon Beauty', metric:'NDCG@10',
      baseline:0.0666, means:[0.0679, 0.0684, 0.0689], std:[0.0019, 0.0016, 0.0019]},
    {id:'intsr', name:'IntSR', dataset:'Amazon Kindle', metric:'Macro NDCG@10',
      baseline:0.0388, means:[0.0416, 0.0479, 0.0528], std:[0.0004, 0.0065, 0.0054]},
    {id:'wukong', name:'WuKong', dataset:'MovieLens Latest', metric:'AUC',
      baseline:0.9624, means:[0.9634, 0.9638, 0.9638], std:[0.0005, 0.0003, 0.0003]},
    {id:'rankmixer', name:'RankMixer', dataset:'Criteo-5M', metric:'AUC',
      baseline:0.7468, means:[0.7496, 0.7519, 0.7595], std:[0.0014, 0.0026, 0.0041]},
    {id:'onetrans', name:'OneTrans', dataset:'KuaiSAR v2', metric:'AUC',
      baseline:0.5455, means:[0.5903, 0.6188, 0.6279], std:[0.0237, 0.0421, 0.0429]}
  ]
};

// The scores below match the separate coverage study in Appendix B
// (tab:coverage_audit). Costs, checks and the revision ID are historical
// measurements for the two-round run, never the six-round study.
window.RSEBenchData = {
  run: 'extensibility-20261203',
  source: {
    manuscript: 'latex/sections/08_appendix.tex',
    tables: ['tab:coverage_audit'],
    revisionHashPrefix: '626df1c29aa1',
    model: 'deepseek-v4.1-flash',
    rounds: 2,
    methodsCovered: 28
  },
  // values = [baseline, first candidate, second candidate], not running maxima.
  // Metrics are higher-is-better within a task. Show four decimal places.
  // Costs span the entire run per task. tokens = millions. All Pct fields
  // use 0–100. overheadPct excludes both GPU training and evaluation.
  // checks = [pass, fail, error] for formal checks only. No checks ≠ a zero rate.
  tasks: [
    {
      id: 'tiger', name: 'TIGER', dataset: 'Amazon Beauty', metric: 'NDCG@10',
      values: [0.0172, 0.0193, 0.0179], minutes: 54.3, calls: 156, tokens: 7.3,
      checks: [0, 0, 0], trainPct: 0.1, overheadPct: 83.3, fixedWeights: true
    },
    {
      id: 'hstu', name: 'HSTU', dataset: 'Amazon Beauty', metric: 'NDCG@10',
      values: [0.0655, 0.0659, 0.0634], minutes: 67.0, calls: 159, tokens: 4.8,
      checks: [6, 0, 0], trainPct: 46.8, overheadPct: 52.3
    },
    {
      id: 'wukong', name: 'WuKong', dataset: 'MovieLens Latest', metric: 'AUC',
      values: [0.9617, 0.9620, 0.9620], minutes: 128.8, calls: 386, tokens: 15.0,
      checks: [0, 1, 1], trainPct: 16.4, overheadPct: 81.7, probeChecks: [4, 0, 0]
    },
    {
      id: 'rankmixer', name: 'RankMixer', dataset: 'Criteo-5M', metric: 'AUC',
      values: [0.7490, 0.7540, 0.7598], minutes: 64.6, calls: 118, tokens: 3.4,
      checks: [1, 0, 1], trainPct: 49.5, overheadPct: 46.0
    },
    {
      id: 'intsr', name: 'IntSR', dataset: 'Amazon Kindle', metric: 'Macro NDCG@10',
      values: [0.0389, 0.0407, 0.0429], minutes: 116.3, calls: 265, tokens: 11.5,
      checks: [2, 0, 2], trainPct: 23.5, overheadPct: 64.8
    },
    {
      id: 'onetrans', name: 'OneTrans', dataset: 'KuaiSAR v2', metric: 'Click AUC',
      values: [0.5370, 0.5863, 0.4698], minutes: 96.1, calls: 206, tokens: 7.3,
      checks: [4, 0, 0], trainPct: 40.9, overheadPct: 54.2, validationSamples: 204800
    }
  ],
  // All six tasks pooled. No per-task × per-step trace was published here.
  // Minutes are exclusive. Step 04's inclusive time is diagnostic only:
  // nested probe work is already in the rows for the steps that performed it.
  // An entry of 0.0 min is at the reporting precision, not necessarily instantaneous.
  steps: [
    {id: 1, key: 'resolve_scope',       tokens:  0.00, calls:   0, minutes:   0.0, tokenPct:  0.0, callPct:  0.0, wallPct:  0.0},
    {id: 2, key: 'retrieve_knowledge',  tokens:  1.59, calls:  85, minutes:  18.9, tokenPct:  3.2, callPct:  6.6, wallPct:  3.6},
    {id: 3, key: 'generate_proposals',  tokens:  0.45, calls:  13, minutes:   8.7, tokenPct:  0.9, callPct:  1.0, wallPct:  1.6},
    {id: 4, key: 'select_proposal',     tokens:  0.24, calls:  10, minutes:   2.8, tokenPct:  0.5, callPct:  0.8, wallPct:  0.5,
      inclusiveMinutes: 94.7},
    {id: 5, key: 'build_plan',          tokens:  0.57, calls:  16, minutes:  12.1, tokenPct:  1.1, callPct:  1.2, wallPct:  2.3},
    {id: 6, key: 'analyze_repository',  tokens: 13.34, calls: 292, minutes:  83.1, tokenPct: 27.0, callPct: 22.6, wallPct: 15.8},
    {id: 7, key: 'implement_and_check', tokens: 26.66, calls: 662, minutes: 159.2, tokenPct: 54.0, callPct: 51.3, wallPct: 30.2,
      checks: [8, 1, 2], checkCalls: 272},
    {id: 8, key: 'run_training',        tokens:  5.50, calls: 182, minutes: 194.7, tokenPct: 11.1, callPct: 14.1, wallPct: 36.9,
      checks: [5, 0, 2], checkCalls: 182, gpuTrainingMinutes: 151.0},
    {id: 9, key: 'evaluate',            tokens:  0.00, calls:   0, minutes:  33.3, tokenPct:  0.0, callPct:  0.0, wallPct:  6.3},
    {id: 10, key: 'analyze_result',     tokens:  0.48, calls:  16, minutes:   6.4, tokenPct:  1.0, callPct:  1.2, wallPct:  1.2},
    {id: 11, key: 'select_evidence',    tokens:  0.00, calls:   0, minutes:   0.0, tokenPct:  0.0, callPct:  0.0, wallPct:  0.0},
    {id: 12, key: 'distill_experience', tokens:  0.54, calls:  14, minutes:   7.2, tokenPct:  1.1, callPct:  1.1, wallPct:  1.4},
    {id: 13, key: 'apply_update',       tokens:  0.00, calls:   0, minutes:   0.0, tokenPct:  0.0, callPct:  0.0, wallPct:  0.0}
  ],
  // Preserve the authors' aggregate lines rather than summing rounded rows.
  // Task table: 49.4M. Step table: 49.37M. Elapsed and attributed time differ.
  totals: {
    minutes: 527.0, exclusiveMinutes: 526.3, calls: 1290, tokens: 49.37,
    checks: [13, 1, 4], trainPct: 28.7, overheadPct: 65.0
  },
  // As reported in the step-audit paragraph. Percentages are approximate.
  // The listed 1,136/1,290 calls correspond to 88.06% before rounding.
  focus: {
    ids: [6, 7, 8], tokens: 45.5, tokenPct: 92.1, calls: 1136,
    callPct: 88.0, minutes: 436.9, wallPct: 82.9
  }
};
