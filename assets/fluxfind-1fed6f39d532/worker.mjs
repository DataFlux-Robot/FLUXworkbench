import { freeze } from './demand.mjs';
import { policy, policyId } from './rules.mjs';
import { digest, library, candidates, graph, fcad, readAssembly } from './kernel.mjs';
import { model, choose, simulate } from './tide.mjs';
import { project } from './projection.mjs';
import { cell, inspect, verify } from './seed.mjs';

export async function run(input, load = library, status = () => {}) {
  status('FluxDemand');
  const f = freeze(input);
  const subject = await digest({ input, policyId, purpose: 'browser_virtual_review' });
  status('FluxFormal');
  const stock = await load();
  const bank = candidates(f),
    valid = [];
  let why = 'drive';
  for (const v of bank) {
    const m = model(f, v),
      options = choose(m, stock.drives);
    for (const motor of options) valid.push({ v, m, motor });
  }
  if (!valid.length) throw Error(why);
  status('FluxKernel');
  for (const { m, motor, v } of valid) {
    // A changed feature or input invalidates the document and all downstream evidence.
    const doc = fcad(graph(f, v, motor, stock, subject)),
      g = readAssembly(doc);
    const revision = await digest([doc, stock.digest, stock.drives, policyId, input.tool]);
    const M = project(g, stock);
    M.revision = revision;
    let screen;
    try {
      screen = inspect(g, M, stock);
    } catch (e) {
      if (e.message !== 'clearance') throw e;
      why = 'clearance';
      continue;
    }
    status('FluxTide');
    const sim = simulate(m, motor, M.inertias);
    if (!sim.complete) {
      why = 'motion';
      continue;
    }
    sim.revision = revision;
    M.trace = sim.trace;
    status('PRSI Seed');
    let build;
    try {
      build = cell(g, M, revision);
    } catch (e) {
      if (!['slice', 'bed'].includes(e.message)) throw e;
      why = e.message;
      continue;
    }
    const evidence = verify({ g, M, sim, build, screen, revision });
    const report = {
      subject,
      revision,
      policyId,
      purpose: 'browser_virtual_review',
      tool: input.tool,
      kind: f.kind,
      tray: f.tray,
      tint: f.color,
      level: f.budget.level,
      variants: bank.length,
      selected: v.i + 1,
      clearance: screen.gap,
      n: v.count,
      ports: M.axes,
      dims: M.dims,
      model: motor.id,
      source: motor.source,
      payload: f.kg,
      parts: M.parts.length,
      diameter: v.r * 2,
      nominalRpm: (m.rate * 30) / Math.PI,
      range: f.range,
      pending: f.pending,
      profile: f.photo?.profile,
      surface: screen.row,
      evidence,
      sim: { ...sim, trace: undefined },
      build,
      ...policy.permit,
    };
    report.projection = await digest([
      await digest(M.points.buffer),
      await digest(M.triangles.buffer),
      M.stages,
      M.trace,
      M.parts,
    ]);
    return { M, report };
  }
  throw Error(why);
}
if (typeof self !== 'undefined' && typeof self.postMessage === 'function' && !self.document) {
  self.onmessage = async ({ data }) => {
    try {
      const out = await run(data, library, (phase) => self.postMessage({ phase }));
      self.postMessage(out, [out.M.points.buffer, out.M.triangles.buffer]);
    } catch (e) {
      self.postMessage({ error: String(e.message) });
    }
  };
}
