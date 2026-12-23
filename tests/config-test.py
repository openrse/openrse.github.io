"""Offline test, run with OpenRSE's Python. No API, training or credentials."""
import sys,json,subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
repo=Path(sys.argv[1]).resolve()
sys.path.insert(0,str(repo/'src'))
from openrse.config import load_task_yaml,load_config
from openrse.methods import build_registry
from openrse.tasks.acceptance import preview_task
cases=json.loads(subprocess.check_output(['node',str(Path(__file__).with_suffix('.cjs')),*sys.argv[2:]]))
base=repo/'configs/tasks'
registry=build_registry()
verified=[]
with TemporaryDirectory(dir=Path(__file__).parent) as tmp:
    for case in cases:
        path=Path(tmp)/case['filename']
        assert case['command']==f'openrse run --config configs/tasks/{path.name} --plan'
        path.write_text(case['yaml'])
        cfg=load_task_yaml(path,base=base)
        baseline=load_config(base/case['source'])
        assert cfg.scenario==baseline.scenario
        assert cfg.model==baseline.model and cfg.budget==baseline.budget
        assert cfg.scenario.adapter==case['id']
        if case['vals']['select_proposal']=='probe_screening':
            assert cfg.proposal_count==2
        for key,method in case['vals'].items():
            assert getattr(cfg.methods,key)==(method if method!='combined' else ['facts_only','reflective_summary','reusable_methods'])
        result=preview_task(cfg)
        assert len(registry.selected(cfg))==len(result['phases'][0]['methods'])==13
        # Compare all marked methods, including implicit defaults and composite steps.
        for group in result['phases'][0]['methods']:
            shown = case['workflow'][group['step']]
            expected = [entry['method_id'] for entry in group['components']] or [group['method_id']]
            assert expected == (shown if isinstance(shown, list) else [shown]), (case['id'], group['step'], expected, shown)
        if case['defaults']:
            defaults=preview_task(baseline)
            assert cfg.acceptance==baseline.acceptance and cfg.harnesses==baseline.harnesses
            def methods(section):
                return [(group['step'],group['method_id']) for group in section if not group['components']]+[item for group in section for item in methods(group['components'])]
            assert sorted(methods(result['phases'][0]['methods']))==sorted(methods(defaults['phases'][0]['methods']))
            verified.append(case['id'])
print(len(cases), 'configurations passed OpenRSE parser, registry and preview_task. Defaults match original templates:',verified)
