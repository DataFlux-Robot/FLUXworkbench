// FluxMeta projection. Close every exterior and bore before evaluating its mesh.
const C = Math.cos,
  S = Math.sin,
  TAU = 2 * Math.PI;
const groups = {
  drive: '减速电机',
  output: '旋转组件',
  wire: '线束',
  mount: '电机支架',
  pcb: '控制板',
  radio: '无线模组',
  energy: '电池组',
  deck: '底板',
  fasteners: '紧固件',
  posts: '支柱',
  neck: '支撑轴',
  case: '机壳',
  hood: '外罩',
  visor: '面板',
  pod: '后盖',
  grille: '格栅',
  guard: '护边',
  detail: '饰件与指示灯',
  support: '支撑件',
};
const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function frame(axis, u, v, z) {
  switch (axis) {
    case 'right':
      return [z, u, v];
    case 'left':
      return [-z, -u, v];
    case 'front':
      return [u, -z, v];
    case 'z':
      return [u, v, z];
    default:
      throw Error('axis');
  }
}
function part(spec, stock) {
  let { w, d, z, corner, wall = 0, turn = 0, bevel = 0, op, axis } = spec;
  const vertices = [],
    indices = [];
  function at(q) {
    for (let i = 0; i < 3; i++) {
      const n = Math.round((q[i] + spec.p[i]) * 100);
      if (!Number.isFinite(n) || Math.abs(n) > 32767) throw Error('geometry');
      vertices.push(n);
    }
  }
  if (op === 'stock') {
    const item = stock.parts[spec.ref];
    if (!item || item.group !== spec.group) throw Error('binding');
    const a = item.xyz,
      drive = ['motor', 'mount'].includes(item.unit);
    for (let j = 0; j < a.length; j += 3) {
      const x = a[j] / 100,
        y = a[j + 1] / 100,
        z = a[j + 2] / 100;
      at(drive ? frame(axis, y, z, x) : [x, y, z]);
    }
    return { vertices, indices: item.faces, style: item };
  }
  const ring = (points) => {
    const start = vertices.length / 3;
    points.forEach(at);
    return [start, points.length];
  };
  function join([a, n], [b, m]) {
    if (n !== m) throw Error('loft');
    for (let i = 0; i < n; i++) {
      let j = (i + 1) % n;
      indices.push(a + i, a + j, b + i, b + i, a + j, b + j);
    }
  }
  function close([a, n], rev) {
    for (let i = 1; i < n - 1; i++) indices.push(a, a + i + (rev ? 1 : 0), a + i + (rev ? 0 : 1));
  }
  function stack(rings, inside = null) {
    for (let j = 1; j < rings.length; j++) join(rings[j - 1], rings[j]);
    if (inside) {
      join(rings.at(-1), inside[1]);
      join(inside[1], inside[0]);
      join(inside[0], rings[0]);
    } else {
      close(rings[0], true);
      close(rings.at(-1), false);
    }
  }
  if (op === 'blade') {
    const rings = spec.profile.map(([r, chord, twist, shift]) => {
      const a = spec.angle + twist;
      return ring(
        Array.from({ length: 16 }, (_, i) => {
          const u = (i * TAU) / 16,
            offset = chord * 0.5 * C(u),
            t = offset / r;
          // Spanwise sections use a cambered airfoil with a finite trailing edge.
          return frame(axis, r * C(a + t), r * S(a + t), shift + offset * 0.145 + 0.84 * S(u));
        }),
      );
    });
    stack(rings);
  } else if (op === 'loom') {
    const n = spec.normal,
      a = cross(n, Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]),
      u = a.map((x) => x / Math.hypot(...a)),
      v = cross(n, u);
    stack(
      [0, z].map((x) =>
        ring(
          Array.from({ length: 12 }, (_, i) =>
            n.map((b, j) => b * x + 0.64 * (u[j] * C((i * TAU) / 12) + v[j] * S((i * TAU) / 12))),
          ),
        ),
      ),
    );
  } else if (op === 'loft') {
    const round = Math.abs(w - d) < 0.01 && Math.abs(2 * corner - w) < 0.01;
    const n = round ? (w > 56 ? 96 : 48) : 7;
    const rim = (shrink, h) => {
      const a = w / 2 - shrink,
        b = d / 2 - shrink,
        rad = Math.min(a, b, Math.max(0.21, corner - shrink)),
        loop = [];
      if (!(a > 0 && b > 0)) throw Error('geometry');
      const add = (x, y) => loop.push(frame(axis, x * C(turn) - y * S(turn), x * S(turn) + y * C(turn), h));
      if (round) for (let j = 0; j < n; j++) add(a * C((j * TAU) / n), a * S((j * TAU) / n));
      else
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < n; j++) {
            let t = ((i + j / (n - 1)) * TAU) / 4;
            add(
              (a - rad) * (i === 0 || i === 3 ? 1 : -1) + rad * C(t),
              (b - rad) * (i < 2 ? 1 : -1) + rad * S(t),
            );
          }
      return ring(loop);
    };
    const q = Math.min(bevel, z * 0.45, w * 0.19, d * 0.19, wall ? wall * 0.38 : Infinity);
    const rims =
      q >= 0.09
        ? [
            rim(q, -z / 2),
            rim(q * 0.24, -z / 2 + q * 0.33),
            rim(0, -z / 2 + q),
            rim(0, z / 2 - q),
            rim(q * 0.24, z / 2 - q * 0.33),
            rim(q, z / 2),
          ]
        : [rim(0, -z / 2), rim(0, z / 2)];
    stack(rims, wall ? [rim(wall, -z / 2), rim(wall, z / 2)] : null);
  } else throw Error('geometry');
  return { vertices, indices, style: spec };
}
// Signed tetrahedra, density in kg/m³, dimensions in mm. Project covariance onto the shaft normal.
function massProps(v, f, axis, density) {
  const p = axis.datum,
    n = axis.n;
  const vec = (i) => [v[3 * i] * 0.01 - p[0], v[3 * i + 1] * 0.01 - p[1], v[3 * i + 2] * 0.01 - p[2]];
  const perpendicular = (a) => dot(a, a) - dot(a, n) ** 2;
  let volume = 0,
    J = 0;
  for (let j = 0; j < f.length; j += 3) {
    const a = vec(f[j]),
      b = vec(f[j + 1]),
      c = vec(f[j + 2]),
      sum = a.map((x, i) => x + b[i] + c[i]);
    const dv = dot(a, cross(b, c)) / 6;
    volume += dv;
    J += (dv / 20) * (perpendicular(a) + perpendicular(b) + perpendicular(c) + perpendicular(sum));
  }
  if (!(Math.abs(volume) > 0.001 && Number.isFinite(J) && J * volume > 0)) throw Error('inertia');
  return Math.abs(J) * density * 1e-15;
}
export function project(g, stock) {
  const parts = [],
    pts = [],
    faces = [],
    inertias = g.axes.map(() => 0),
    names = {};
  const seen = new Set();
  for (const spec of g.parts) {
    const { vertices: v, indices: f, style } = part(spec, stock);
    const { group, stage, shift, route } = spec,
      lo = [Infinity, Infinity, Infinity],
      hi = lo.map(() => -Infinity);
    if (
      seen.has(spec.id) ||
      !groups[group] ||
      (!g.stages[stage - 1] && stage !== 0) ||
      !v.length ||
      f.length % 3
    )
      throw Error('binding');
    seen.add(spec.id);
    names[group] = groups[group];
    const offset = pts.length / 3,
      start = faces.length * 4;
    for (let i = 0; i < v.length; i++) {
      const x = v[i] / 100,
        j = i % 3;
      lo[j] = Math.min(lo[j], x);
      hi[j] = Math.max(hi[j], x);
      pts.push(v[i]);
    }
    for (const k of f) {
      if (k < 0 || k >= v.length / 3) throw Error('geometry');
      faces.push(offset + k);
    }
    if (stage)
      inertias[stage - 1] += massProps(v, f, g.axes[stage - 1], route === 'purchased' ? 1150 : 1040);
    const rgb = style.hex.match(/../g).map((x) => parseInt(x, 16) / 255);
    parts.push({
      index: spec.id,
      group,
      stage,
      route,
      shift,
      start,
      len: f.length,
      lo,
      hi,
      rgb,
      metal: style.metal ?? (group === 'fasteners' ? 0.86 : 0.12),
      rough: style.rough ?? 0.48,
      lit: !!spec.lit,
    });
  }
  const dims = [0, 1, 2].map(
    (j) => +(Math.max(...parts.map((a) => a.hi[j])) - Math.min(...parts.map((a) => a.lo[j]))).toFixed(1),
  );
  return {
    parts,
    groups: names,
    points: new Int16Array(pts),
    triangles: new Uint32Array(faces),
    inertias,
    dims,
    axes: g.axes.length,
    stages: g.stages,
    radius: g.variant.r,
  };
}
