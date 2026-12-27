// FluxKernel. A job has one in-memory FCAD assembly graph. All consumers read its projection.
import { policy, policyId } from './rules.mjs';
const C = Math.cos,
  S = Math.sin,
  TAU = 2 * Math.PI;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const digest = async (o) =>
  Array.from(
    new Uint8Array(
      await crypto.subtle.digest(
        'SHA-256',
        o instanceof ArrayBuffer ? o : new TextEncoder().encode(JSON.stringify(o)),
      ),
    ),
  )
    .map((n) => n.toString(16).padStart(2, '0'))
    .join('');
export async function library() {
  const get = async (file) => {
    const res = await fetch(new URL(file, import.meta.url), { credentials: 'omit' });
    if (!res.ok) throw Error('assets');
    return res;
  };
  const [meta, packet] = await Promise.all([get('stock.json').then((x) => x.json()), get('stock.bin')]);
  const raw = await new Response(packet.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  if ((await digest(raw)) !== meta.digest) throw Error('assets');
  return readStock(meta, raw);
}
export function readStock(meta, raw) {
  let i = 0;
  const parts = meta.parts.map(([unit, group, n, k, hex, metal, rough]) => {
    const xyz = new Int16Array(raw, i, 3 * n);
    i += 6 * n;
    const faces = new Uint16Array(raw, i, k);
    i += 2 * k;
    return { unit, group, xyz, faces, hex, metal, rough };
  });
  if (i !== raw.byteLength) throw Error('assets');
  return { ...meta, parts };
}
const bearing = { z: [0, 0, 1], front: [0, -1, 0], left: [-1, 0, 0], right: [1, 0, 0] };
const add = (p, v, k) => p.map((x, i) => x + v[i] * k);
const asUnit = (v) => v.map((n) => n / Math.hypot(...v));
export function candidates(f) {
  const { kind: k, budget: b, photo: p } = f,
    scale = b.level / 100;
  const ratio = clamp(p?.aspect || 1, 0.48, 2),
    direction = f.compact ? -1 : f.large ? 1 : ratio >= 1 ? 1 : -1;
  const size = f.compact ? 0.85 : f.large ? 1.19 : 1;
  const target = { table: 140, fan: 108, rover: 38 }[k] * size * (1 + (ratio - 1) * 0.08);
  return Array.from({ length: b.variants }, (_, i) => {
    const v = i / Math.max(1, b.variants - 1),
      d = direction * b.span_pct * 0.01 * v;
    const r =
      (f.diameter ||
        clamp(
          Math.round(target * (1 + d)),
          k === 'rover' ? 34 : k === 'table' ? 100 : 76,
          k === 'rover' ? 48 : k === 'table' ? 210 : 158,
        )) / 2;
    const rounded =
      f.pitch ?? clamp(((p?.profile[0] ?? 0.5) * -0.7 + 1) * 0.85 + scale * v * 0.22, 0.14, 1);
    const depth = clamp(Math.round(70 * size + (ratio - 1) * 9 + v * scale * 13), 68, 104);
    const h = clamp(Math.round(32 * size + (1 / ratio - 1) * 15 + scale * v * 14), 26, 62);
    const count = f.n || clamp(Math.round(5 + (p ? p.components % 3 : 0) + 2 * v * scale), 3, 9);
    const collar = +(10 + Math.min(3, scale * v * 3)).toFixed(2);
    const twist = 0.1 + scale * (0.25 + 0.22 * v);
    const profile = Array.from({ length: 7 }, (_, j) => {
      const q = j / 6,
        t = collar + (r - collar - 1) * q;
      const chord =
        Math.min(((TAU * t) / count) * 0.62, r * 0.55) * (0.78 + 0.22 * (p?.profile[2 + j] ?? 0.85));
      return [t, chord, q * q * twist * 0.55, 3.2 * Math.sin(q * 2.45 - 0.65)];
    });
    const gap = Math.min(...profile.map(([a, c]) => (TAU * a) / count - c));
    const merit =
      Math.abs(v - 0.8) * scale +
      Math.abs(r * 2 - (f.diameter || target * (1 + direction * scale * 0.094))) / target +
      Math.max(0, 0.5 - gap);
    return { r, depth, h, rounded, count, collar, profile, gap, v, d, merit, i };
  }).sort((a, b) => a.merit - b.merit || a.i - b.i);
}
export function graph(f, variant, motor, stock, subject) {
  const { kind: k, color: accent, budget: b, photo } = f,
    { r, depth, h, rounded, count, collar, profile, v } = variant;
  const parts = [],
    axes = [],
    stages = [];
  const ice = 'E5E7E5',
    ink = '202A37',
    coal = '344254',
    silver = 'A9B5BC',
    pure = 'F6F7F4',
    light = '99E9FA';
  const painted = b.level > 58 || photo || !['4986D6', '79BCA9', 'BC8D5F'].includes(accent);
  const shell = painted ? accent : ice;
  const shade = accent === shell ? ice : accent;
  const put = (group, op, p, props = {}, axis = 'z', stage = 0, shift = [0, 0, 0], route = 'FDM') => {
    parts.push({ id: parts.length, group, op, p, axis, stage, shift, route, ...props });
  };
  const shape = (g, p, w, d, z, corner, hex, shift, opt = {}) => {
    const {
      wall = 0,
      axis = 'z',
      stage = 0,
      route = 'FDM',
      bevel = Math.min(0.85, z * 0.22),
      ...rest
    } = opt;
    put(
      g,
      'loft',
      p,
      { w, d, z, corner: Math.min(corner, w / 2, d / 2), hex, wall, bevel, ...rest },
      axis,
      stage,
      shift,
      route,
    );
  };
  const disc = (g, p, r, h, hex, off, params = {}) => shape(g, p, 2 * r, 2 * r, h, r, hex, off, params);
  const sub = (name, p, off, dir = 'z', offset = [0, 0, 0]) =>
    stock.parts.forEach((a, j) => {
      if (a.unit === name) put(a.group, 'stock', p, { ref: j, offset }, dir, 0, off, 'stock');
    });
  function drive(at, axis, spread) {
    const n = bearing[axis],
      stage = axes.length + 1;
    axes.push({ id: stage, axis, n, datum: at, model: motor.id, output: policy.interfaces[k][stage - 1] });
    stages.push([0, stage - 1, axis === 'right' ? -1 : 1, at, n]);
    sub('motor', at, spread, axis);
    sub('mount', at, add(spread, n, 14), axis);
    return { stage, a: (o) => add(at, n, o), explode: (o) => add(spread, n, o) };
  }
  const trim = (x, y, z, off) =>
    disc('fasteners', [x, y, z], 1.48, 0.8, silver, off, { route: 'purchased' });
  function board(p, pack) {
    sub('board', p, [0, 0, 45]);
    sub('pack', pack, [0, 48, 15]);
  }
  // Leads follow the segment's true basis. No inferred electrical connection is certified.
  function cable(points, off) {
    for (let j = 1; j < points.length; j++) {
      const a = points[j - 1],
        b = points[j],
        d = b.map((x, i) => x - a[i]);
      if (Math.hypot(...d) > 0.1)
        put(
          'wire',
          'loom',
          a,
          { z: Math.hypot(...d), normal: asUnit(d), hex: j % 2 ? 'B95A47' : ink },
          'z',
          0,
          off,
          'cut',
        );
    }
  }
  if (k === 'rover') {
    const width = policy.driveDatum * 2,
      ay = -15,
      dz = r - 17,
      top = r + 29,
      roof = top + 1.1,
      fold = 5 + rounded * 8;
    const body = [0, 0, (r - 8.5 + top) / 2];
    shape('deck', [0, 0, r - 9.55], width - 1, depth - 1, 1.8, fold, coal, [0, 0, -44]);
    // A split chassis leaves the wheel shaft ports unobstructed.
    for (const side of [-1, 1]) {
      const x = (side * width) / 2,
        axis = side < 0 ? 'left' : 'right',
        ax = [x, ay, r];
      const { stage, a, explode } = drive(ax, axis, [side * 24, 0, 0]);
      const opt = { axis, stage };
      disc('output', a(8.1), r - 3.25, 10.4, coal, explode(39), { ...opt, wall: r - 4.95 });
      disc('output', a(8.1), r, 11.2, ink, explode(46), { ...opt, wall: 3, route: 'purchased' });
      disc('output', a(13.76), r - 3.35, 0.8, shade, explode(57), opt);
      disc('output', a(14.5), r - 5, 0.65, coal, explode(64), opt);
      disc('output', a(15.24), 4.15, 0.8, accent, explode(72), opt);
      for (let j = 0; j < 8; j++) {
        const t = (TAU * j) / 8;
        disc(
          'fasteners',
          add(add(a(15.1), [0, 1, 0], (r - 8) * C(t)), [0, 0, 1], (r - 8) * S(t)),
          1,
          0.5,
          silver,
          explode(68),
          { ...opt, route: 'purchased' },
        );
      }
      // Two lower returns and a bridge leave the datum and its bracket unobstructed.
      for (const [a0, a1] of [
        [-depth / 2 + 3, ay - 11],
        [ay + 11, depth / 2 - 3],
      ]) {
        if (a1 - a0 > 1)
          shape('case', [side * 36, (a0 + a1) / 2, body[2]], 2.4, a1 - a0, 36.8, 1.1, shell, [
            side * 42,
            Math.sign(a0 + a1) * 18,
            6,
          ]);
      }
      shape('case', [side * 36, ay, r + 18.8], 2.4, 21.9, 17.8, 1, shell, [side * 42, 0, 19]);
      disc(
        'support',
        [side * 20, depth * 0.29, (r - 10.45) / 2],
        4.4,
        r - 10.45,
        ink,
        [side * 24, 10, -67],
        { route: 'purchased' },
      );
      cable(
        [
          [side * 8, -15, r],
          [side * 3, -23, r + 6],
          [side * 16, -16, r + 16],
        ],
        [side * 10, -37, 30],
      );
    }
    board([0, 0, 30 + dz], [0, 14, 14 + dz]);
    for (const sign of [-1, 1])
      shape('case', [0, sign * (depth / 2 - 1.6), body[2]], width - 3, 2.8, 37, 1.3, shell, [
        0,
        sign * 56,
        0,
      ]);
    shape('hood', [0, 0, top], width - 1, depth, 2.7, fold, shell, [0, 0, 76]);
    shape('visor', [0, -depth / 2 - 1, body[2]], 32, 8, 2, 3, ink, [0, -64, 0], { axis: 'front' });
    shape('detail', [0, -depth / 2 - 2.25, body[2]], 18, 1.8, 0.5, 0.8, light, [0, -75, 0], {
      axis: 'front',
      lit: true,
      route: 'purchased',
    });
    if (f.tray) {
      const w = width + 4 + b.level * 0.17,
        length = depth + 6,
        tt = 12 + b.level * 0.06;
      shape('deck', [0, 0, roof + 1.5], w, length, 2.8, fold, shade, [0, 0, 89]);
      shape('guard', [0, 0, roof + 3 + tt * 0.5], w, length, tt, fold, shell, [0, 0, 107], { wall: 2.15 });
      shape('detail', [0, 0, roof + 3.35], w - 6, length - 6, 0.8, fold - 2, ink, [0, 0, 97], {
        route: 'cut',
      });
    } else {
      const w = 60 + rounded * 4 + v * 7 + (photo ? (photo.profile[2] - 0.8) * 9 : 0),
        d = 40 + v * 4,
        deck = roof + 9,
        eye = deck + h * 0.51;
      disc('neck', [0, 0, roof + 4.5], 14, 8.6, ink, [0, 0, 87]);
      disc('detail', [0, 0, roof + 5.6], 15, 2.9, shade, [0, 0, 94]);
      shape('hood', [0, 0, deck + h * 0.5], w, d, h, w * 0.32 * rounded, shell, [0, 0, 117], {
        bevel: Math.min(6, h * 0.17),
      });
      shape('visor', [0, -d / 2 - 0.85, eye], w * 0.75, h * 0.72, 2.4, h * 0.31, ink, [0, -70, 117], {
        axis: 'front',
      });
      for (const t of [-1, 1]) {
        const pos = [t * w * 0.163, -d / 2 - 2.6, eye],
          e = [t * 8, -82, 117];
        disc('detail', pos, h * 0.132, 1.45, light, e, { axis: 'front', lit: true, route: 'purchased' });
        disc('detail', [t * (w / 2 + 0.3), 0, eye], h * 0.24, 1.65, shade, [t * 28, 0, 117], {
          axis: t > 0 ? 'right' : 'left',
        });
      }
      for (let i = 0; i < 3 + b.trim_options; i++)
        shape(
          'detail',
          [(i - (2 + b.trim_options) / 2) * 4, 2, deck + h + 0.15],
          2,
          10,
          0.32,
          0.8,
          ink,
          [0, 0, 130],
          { route: 'cut' },
        );
    }
  } else if (k === 'fan') {
    const base = 84 + Math.round(12 * v + (photo ? (photo.profile[11] - 0.68) * 8 : 0)),
      arm = clamp(42 + h * 0.88, 60, 105),
      z = r + arm + 28;
    shape('deck', [0, 0, 2], base + 5, 79, 4, 30, coal, [0, 0, -55]);
    shape('case', [0, 0, 13.5], base + 5, 79, 19, 30, shell, [0, 0, -30], { wall: 2.3 });
    shape('hood', [0, 0, 24.5], base + 5, 79, 3, 30, shell, [0, 0, 34]);
    board([0, -10, 11], [0, 21, 4.8]);
    disc('detail', [0, -26, 27.2], 8, 2.4, ink, [0, -37, 35], { route: 'purchased' });
    disc('detail', [0, -26, 28.55], 4, 0.42, light, [0, -41, 41], { route: 'purchased', lit: true });
    disc('neck', [0, 24, (25 + z) / 2], 8.3, z - 25, silver, [22, 56, 0], { route: 'cut' });
    disc('neck', [0, 24, 30], 11.7, 8, shade, [12, 51, -21]);
    const motorAt = [0, 15, z],
      { stage, a, explode } = drive(motorAt, 'front', [0, 50, 0]);
    disc('pod', [0, 31, z], 16, 35, shell, [0, 92, 0], { axis: 'front', wall: 2.1 });
    disc('pod', [0, 49, z], 16, 2, coal, [0, 108, 0], { axis: 'front' });
    disc('output', a(8.25), collar, 11.7, shade, explode(108), {
      axis: 'front',
      stage,
      wall: collar - 1.65,
    });
    for (let i = 0; i < count; i++) {
      const angle = (i * TAU) / count;
      put('output', 'blade', a(8.5), { angle, profile, hex: i === 0 ? accent : shade }, 'front', stage, [
        C(angle) * 16,
        -72,
        S(angle) * 16,
      ]);
    }
    const shellR = r + 5;
    disc('guard', a(8), shellR, 26, shell, [0, 14, 0], { wall: 2.7, axis: 'front' });
    for (const side of [-1, 1]) {
      const offset = side < 0 ? -5.5 : 21.6;
      for (let j = 0; j < (side < 0 ? 8 : 32); j++) {
        const turn = (TAU * j) / (side < 0 ? 8 : 32),
          mid = (shellR + 12) / 2;
        shape(
          'grille',
          add(a(offset), [C(turn), 0, S(turn)], mid),
          shellR - 13,
          side < 0 ? 2.8 : 1.8,
          1.1,
          0.5,
          shell,
          [0, side * -107, 0],
          { axis: 'front', turn },
        );
      }
    }
    disc('grille', a(22), shellR, 1.6, shell, [0, -107, 0], { wall: 2.2, axis: 'front' });
    disc('detail', a(22), 14.5, 2.1, coal, [0, -112, 0], { axis: 'front' });
    disc('detail', a(23.3), 8.4, 0.9, shade, [0, -120, 0], { axis: 'front' });
    cable(
      [
        [0, -6, 14],
        [0, 23, 20],
        [0, 24, z - 13],
        [0, 42, z - 5],
      ],
      [44, 33, 0],
    );
  } else {
    const outer = Math.max(54, r * 0.88),
      z = 47 + h * 0.25 + (photo ? (photo.profile[6] - 0.8) * 8 : 0),
      rad = Math.max(9, r * 0.128);
    disc('deck', [0, 0, 2], outer - 1.8, 4, ink, [0, 0, -65]);
    disc('case', [0, 0, z / 2 + 1], outer, z - 5, painted ? shell : coal, [0, 0, -26], { wall: 2.6 });
    disc('detail', [0, 0, z - 1.2], outer + 0.2, 1.4, shade, [0, 0, 22], { wall: 2.8 });
    disc('hood', [0, 0, z + 0.5], outer - 0.4, 1.85, coal, [0, 0, 48], { wall: outer - 13 });
    board([0, -31, 11], [0, 28, 5]);
    const { stage, a, explode } = drive([0, 0, z], 'z', [0, 0, 26]);
    disc('output', a(7.1), rad, 9.2, coal, explode(39), { stage, wall: rad - 1.65 });
    disc('output', a(14), r, 4, painted ? accent : ice, explode(65), { stage, route: 'cut' });
    disc('output', a(16.7), r - 3, 1.3, shade, explode(76), { stage, route: 'cut' });
    disc('output', a(17.55), r - 6, 0.5, painted ? accent : ice, explode(84), { stage, route: 'cut' });
    for (let j = 0; j < (b.trim_options + 1) * 4; j++) {
      const angle = (TAU * j) / ((b.trim_options + 1) * 4);
      shape(
        'output',
        [(r - 9) * C(angle), (r - 9) * S(angle), z + 17.96],
        j ? 3.5 : 7,
        1.3,
        0.32,
        0.45,
        j ? coal : accent,
        explode(91),
        { stage, turn: angle, route: 'cut' },
      );
    }
    for (let j = 0; j < 3; j++) {
      const q = (TAU * j) / 3,
        x = (outer - 10) * C(q),
        y = (outer - 10) * S(q);
      disc('support', [x, y, z + 6.7], 4, 10.4, silver, [x * 0.6, y * 0.6, 54], { route: 'purchased' });
      disc('support', [x, y, 0], 5, 1.4, ink, [x * 0.6, y * 0.6, -74], { route: 'purchased' });
    }
    shape('visor', [0, -outer - 0.1, z * 0.54], 43, 14, 2.3, 6.9, ink, [0, -54, 0], { axis: 'front' });
    for (let j = -1; j <= 1; j++)
      disc('detail', [j * 11, -outer - 1.7, z * 0.54], j ? 1.65 : 3.4, 0.8, j ? ice : light, [0, -63, 0], {
        axis: 'front',
        lit: true,
        route: 'purchased',
      });
    cable(
      [
        [0, -33, 14],
        [0, -16, 14],
        [0, -8, z - 27],
      ],
      [28, -36, 10],
    );
  }
  if (f.light) {
    const radius = k === 'fan' ? 14 : k === 'table' ? Math.max(54, r * 0.88) + 0.65 : 13.7;
    disc(
      'detail',
      k === 'rover' ? [0, 0, r + 32] : k === 'fan' ? [0, -26, 27.4] : [0, 0, 12],
      radius,
      1.3,
      light,
      [0, -27, -24],
      { lit: true, wall: 1.05, route: 'purchased' },
    );
  }
  if (k === 'rover') for (const x of [-29, 29]) for (const y of [-23, 23]) trim(x, y, r + 30.7, [x, y, 82]);
  return {
    schema: policy.schema,
    subject,
    policyId,
    permissions: { ...policy.permit },
    parts,
    axes,
    stages,
    variant,
    kind: k,
    source: stock.revision,
  };
}
export function fcad(g) {
  return (
    'namespace FluxFind\ndef assemblyGraph : String := ' +
    JSON.stringify(JSON.stringify(g)) +
    '\nend FluxFind'
  );
}
export function readAssembly(doc) {
  return JSON.parse(JSON.parse(doc.split('\n')[1].split(' := ')[1]));
}
