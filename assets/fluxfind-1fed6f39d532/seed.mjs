// PRSI Seed — a synthetic lot, independent of order or production authority. Intersect printable faces with every 0.2 mm layer.
// This compiles a digital build plan only. No machine control or physical release path.
import { policy, surfaceReview, parallelReview } from './rules.mjs';
function slice(p, M) {
  const { points: v, triangles: f } = M,
    step = policy.layer;
  const size = p.hi.map((n, j) => n - p.lo[j]);
  if (!size.every((x, i) => x > 0 && x <= policy.workcell[i])) throw Error('bed');
  const n = Math.ceil(size[2] / step - 1e-8),
    lines = new Uint32Array(n),
    length = new Float64Array(n);
  const x = (i) => v[3 * i],
    y = (i) => v[3 * i + 1],
    z = (i) => v[3 * i + 2],
    start = p.start / 4,
    base = p.lo[2] * 100;
  const planes = Array.from(
    { length: n },
    (_, i) => Math.min((i + 0.5) * step * 100, size[2] * 100 - 0.2) + base + 0.001,
  );
  for (let j = start; j < start + p.len; j += 3) {
    const a = f[j],
      b = f[j + 1],
      c = f[j + 2];
    const lo = Math.min(z(a), z(b), z(c)),
      hi = Math.max(z(a), z(b), z(c));
    if (lo === hi) continue;
    const low = Math.max(0, Math.floor((lo - base) / (step * 100)) - 1),
      high = Math.min(n - 1, Math.ceil((hi - base) / (step * 100)));
    for (let k = low; k <= high; k++) {
      const h = planes[k];
      if (h <= lo || h >= hi) continue;
      let first;
      const edge = (s, t) => {
        if (z(s) < h === z(t) < h) return;
        const u = (h - z(s)) / (z(t) - z(s)),
          px = x(s) + (x(t) - x(s)) * u,
          py = y(s) + (y(t) - y(s)) * u;
        if (!first) first = [px, py];
        else {
          length[k] += Math.hypot(px - first[0], py - first[1]) / 100;
          lines[k]++;
        }
      };
      edge(a, b);
      edge(b, c);
      edge(c, a);
    }
  }
  if (!n || lines.some((x) => x < 3) || length.some((x) => !(x > 0))) throw Error('slice');
  return { part: p.index, layers: n, length: length.reduce((a, b) => a + b, 0) };
}
// PRSI Seed branch_cell.py synthetic dry gauges. Physical probes and machine motion are out of scope.
export function attempt(state, error, force, collision = false, dry = true) {
  if (!dry || ![error, force].every(Number.isFinite) || force < 0) throw Error('cell');
  if (collision || state.locked) {
    state.locked = true;
    return 'lock';
  }
  if (Math.abs(error) < 0.075 && force < 10) {
    state.retries = state.scraps = 0;
    return 'ok';
  }
  if (state.retries < 3) {
    state.retries++;
    return 'retry';
  }
  state.retries = 0;
  if (++state.scraps >= 2) {
    state.locked = true;
    return 'lock';
  }
  return 'rebuild';
}
function exercise(g, revision) {
  const ports = g.axes.map((a) => {
    const hub = g.parts.find((p) => p.stage === a.id && p.op === 'loft' && p.wall > 0);
    if (!hub || !(hub.w - 2 * hub.wall > 0)) throw Error('cell');
    return { axis: a.id, bore: +(hub.w - 2 * hub.wall).toFixed(2) };
  });
  // The nominal synthetic window and force range match the engineering rehearsal.
  let x = Number.parseInt(revision.slice(0, 8), 16) >>> 0;
  const uniform = () => {
    x = (Math.imul(1664525, x) + 1013904223) >>> 0;
    return x / 4294967296;
  };
  const init = () => ({ retries: 0, scraps: 0, locked: false });
  const units = Array.from({ length: 20 }, () =>
    ports.map((p) => {
      const err = uniform() * 0.084 - 0.042,
        F = 1.5 + uniform() * 3.7;
      return [p.axis, +(p.bore + err).toFixed(4), +F.toFixed(4), attempt(init(), err, F)];
    }),
  );
  const negative = init();
  let noSolder = false;
  try {
    attempt(negative, 0, 3, false, false);
  } catch {
    noSolder = true;
  }
  const faults = {
    noSolder,
    retry: attempt(negative, 0.18, 12) === 'retry',
    recovery: attempt(negative, 0.01, 3) === 'ok',
    collision: attempt(negative, 0, 3, true) === 'lock',
    latched: attempt(negative, 0, 3) === 'lock',
  };
  if (!Object.values(faults).every(Boolean)) throw Error('cell');
  return {
    planned: units.length,
    complete: units.filter((v) => v.every((r) => r[3] === 'ok')).length,
    ports,
    units,
    faults,
    cellRevision: policy.cellRevision,
  };
}
export function cell(g, M, revision) {
  const jobs = [],
    slices = [],
    routes = {},
    covered = new Set();
  if (M.revision !== revision || !revision || M.parts.length !== g.parts.length || g.parts.length < 1)
    throw Error('revision');
  for (const p of M.parts) {
    const spec = g.parts[p.index];
    if (
      covered.has(p.index) ||
      !spec ||
      spec.route !== p.route ||
      p.stage !== spec.stage ||
      p.group !== spec.group ||
      !policy.processes.includes(p.route) ||
      p.hi.some((h, i) => !(h > p.lo[i] && Number.isFinite(h)))
    )
      throw Error('binding');
    if (p.route === 'FDM') slices.push(slice(p, M));
    routes[p.route] = (routes[p.route] || 0) + 1;
    jobs.push([p.index, p.route]);
    covered.add(p.index);
  }
  const stations = [
    'deck',
    'posts',
    'mount',
    'drive',
    'energy',
    'pcb',
    'radio',
    'wire',
    'support',
    'fasteners',
    'neck',
    'pod',
    'output',
    'case',
    'hood',
    'visor',
    'grille',
    'guard',
    'detail',
  ];
  const sequence = stations.flatMap((s) => M.parts.filter((p) => p.group === s).map((p) => p.index));
  const ok =
    sequence.length === jobs.length &&
    sequence.every((i) => covered.has(i)) &&
    slices.length === routes.FDM;
  if (!ok || !slices.length || !routes.stock) throw Error('cell');
  return {
    revision,
    ...exercise(g, revision),
    layers: slices.reduce((n, s) => n + s.layers, 0),
    printed: slices.length,
    contour: slices.reduce((n, s) => n + s.length, 0) / 1000,
    routes,
    covered: sequence.length,
    ...policy.permit,
  };
}
// Inspect the running interfaces independently from the parameter search.
export function inspect(g, M, stock) {
  if (
    g.axes.length !== policy.interfaces[g.kind].length ||
    g.stages.length !== g.axes.length ||
    !Object.entries(policy.permit).every(([k, v]) => g.permissions[k] === v)
  )
    throw Error('binding');
  const motors = g.parts.filter((x) => x.group === 'drive' && stock.parts[x.ref]?.unit === 'motor');
  const mounts = g.parts.filter((x) => x.group === 'mount' && stock.parts[x.ref]?.unit === 'mount');
  let gap = Infinity;
  for (const [i, a] of g.axes.entries()) {
    const at = (p) => p.axis === a.axis && a.datum.every((x, j) => x === p.p[j]);
    const u = g.stages[i];
    if (
      a.id !== i + 1 ||
      a.output !== policy.interfaces[g.kind][i] ||
      !stock.drives.some((m) => m.id === a.model) ||
      !motors.some(at) ||
      !mounts.some(at) ||
      !u ||
      u[1] !== i ||
      u[0] !== 0 ||
      Math.abs(Math.hypot(...u[4]) - 1) > 1e-7 ||
      !g.parts.some((p) => p.stage === i + 1 && p.group === 'output') ||
      !(M.inertias[i] > 0)
    )
      throw Error('binding');
    const driveFaces = g.parts.filter((p) => p.stage === i + 1);
    const left = driveFaces
      .filter((p) => p.op === 'loft')
      .map((p) => p.p.reduce((s, x, j) => s + (x - a.datum[j]) * a.n[j], 0) - p.z * 0.5);
    const clampEnd = M.parts[mounts.find(at).id];
    const offset = clampEnd.lo.reduce(
      (s, x, j) => s + Math.max((x - a.datum[j]) * a.n[j], (clampEnd.hi[j] - a.datum[j]) * a.n[j]),
      0,
    );
    gap = Math.min(gap, Math.min(...left) - offset);
  }
  if (g.kind === 'fan') {
    const guard = g.parts.find((p) => p.group === 'guard');
    if (!guard || !g.parts.some((p) => p.group === 'grille')) throw Error('binding');
    gap = Math.min(
      gap,
      guard.w / 2 - guard.wall - Math.max(...g.variant.profile.map((p) => p[0])),
      g.variant.gap,
    );
  }
  const row = [
    mounts.length,
    g.axes.length,
    g.variant.profile.length,
    Math.floor(gap * 1000),
    motors.length,
    0,
    0,
  ];
  if (!surfaceReview(row) || surfaceReview(row.with(3, 349)) || surfaceReview(row.with(6, 1)))
    throw Error('clearance');
  return { gap, row };
}
export function verify(job) {
  const { g, M, sim, build, screen, revision } = job;
  if (
    !revision ||
    revision !== M.revision ||
    revision !== build.revision ||
    revision !== sim.revision ||
    !sim.complete ||
    !sim.fault ||
    !surfaceReview(screen.row) ||
    !Object.entries(policy.permit).every(([k, v]) => g.permissions[k] === v && build[k] === v) ||
    build.units.length !== 20 ||
    build.complete !==
      build.units.filter((a) => a.length === M.axes && a.every((e) => e[3] === 'ok')).length ||
    !Object.values(build.faults).every(Boolean) ||
    build.covered !== g.parts.length ||
    !M.trace.length ||
    !M.trace.every(
      (x, i, t) => x.length === 1 + M.axes * 2 && x.every(Number.isFinite) && (!i || x[0] > t[i - 1][0]),
    ) ||
    M.trace
      .at(-1)
      .slice(1, 1 + M.axes)
      .some((n) => Math.abs(n - sim.target) > 0.005 * sim.target)
  )
    throw Error('revision');
  const row = [
    g.parts.length,
    M.parts.length,
    0,
    Math.floor(sim.reserve * 1e6),
    sim.ppm,
    build.planned,
    build.complete,
    build.printed,
    build.planned - build.complete,
  ];
  if (
    !parallelReview(row) ||
    parallelReview(row.with(1, 0)) ||
    parallelReview(row.with(3, 1149999)) ||
    parallelReview(row.with(6, 0)) ||
    parallelReview(row.with(7, 0))
  )
    throw Error('review');
  return row;
}
