const fs = require("node:fs");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const window = {};
vm.runInNewContext(fs.readFileSync(process.argv[2] || __dirname + "/../assets/config-data.js", "utf8"), {window});
const c = window.RSEConfig;
vm.runInNewContext(fs.readFileSync(__dirname + "/../assets/step-data.js", "utf8"), {window});
assert.equal(c.tasks.length,6);
assert.throws(()=>c.generate("__proto__"));
assert.throws(()=>c.generate("hstu",{generate_proposals:"\nhacked: true"}));
assert.throws(()=>c.generate("hstu",{other:"facts_only"}));
const cases=[];
for (const task of c.tasks) {
  const id = task.id;
  const controls = c.controls(id);
  const defs = c.defaults(id);
  for (const p of controls) {
    assert.ok(p.options.some(o => o.value===defs[p.key]));
    for(const o of p.options) assert.ok(o.label && o.help);
  }
  assert.equal(c.generate(id), c.generate(id,defs));
  const [a,b,d] = controls;
  for(const x of a.options) for(const y of b.options) for(const z of d.options) {
    const vals = {[a.key]:x.value,[b.key]:y.value,[d.key]:z.value};
    const yaml = c.generate(id,vals);
    const workflow=c.workflow(id,vals);
    for(const step of window.RSESteps){
      for(const key of [workflow[step.key]].flat()){
        assert.ok(step.methods.some(m=>m.value===key),id+' '+step.key+' '+key);
      }
    }
    cases.push({id,source:task.source,filename:c.filename(id),command:c.command(id),yaml,vals,workflow,defaults:yaml===c.generate(id)});
  }
  assert.equal(cases.filter(e=>e.id===id && e.defaults).length,1);
}
assert.equal(cases.length,144);
process.stdout.write(JSON.stringify(cases));
