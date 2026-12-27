// Browser port of L3_engines/fluxtide/surface_drive.py for uncoupled hinge axes.
// Unit tests compare the same inertias and load cases against MuJoCo, including the fault.
const PI = Math.PI;
export function model(f, v) {
  const radius = v.r / 1000,
    eta = 0.91,
    ground = f.kind === 'rover',
    air = f.kind === 'fan';
  const load = ground ? 0.45 + f.kg : f.kg;
  let drag = 0;
  if (air)
    for (let j = 1; j < v.profile.length; j++) {
      const a = v.profile[j - 1],
        b = v.profile[j];
      const element = ([r, c]) => (r * 0.001) ** 3 * c * 0.001 * Math.sin(Math.atan(0.145)) ** 2;
      drag += (0.5 * 1.2 * 1.16 * v.count * (b[0] - a[0]) * 0.001 * (element(a) + element(b))) / 2;
    }
  const scale = f.slow ? 0.62 : f.fast ? 1.36 : 1;
  const rate =
    f.speed !== null ? (f.speed * PI) / 30 : scale * (ground ? 0.205 / radius : air ? 60 : PI / 5);
  const travel = ground ? f.range / radius : air ? rate * 3 : 2 * PI * f.turns;
  const bearing = ground
    ? (load * 9.81 * (0.047 + Math.sin((3 * PI) / 180)) * radius) / 2
    : air
      ? 0.00065
      : 0.0012 + 0.012 * load * 9.81 * radius * 0.7;
  const reflected = ground ? (load * radius ** 2) / 2 : air ? 0 : 0.5 * load * radius ** 2;
  const loadNm = bearing + drag * rate ** 2;
  const ramp = Math.min(ground ? 0.44 : air ? 0.68 : 0.78, (travel / rate) * 0.45);
  if (travel / rate > 48 || ramp < 0.035) throw Error('envelope');
  return {
    rate,
    travel,
    bearing,
    drag,
    eta,
    reflected,
    ramp,
    ground,
    air,
    load,
    loadNm,
    required: (loadNm + (ground ? 0.5 * load * 0.55 * radius : (reflected * rate) / ramp)) / eta,
  };
}
export function choose(m, drives) {
  return drives
    .map((d) => {
      const stall = d.kgcm * 0.0980665,
        free = (d.rpm * PI) / 30;
      const available = (stall * (d.stall_A * 0.25 - d.idle_A)) / (d.stall_A - d.idle_A);
      const reserve = Math.min(
        available / m.required,
        (free * Math.max(0, 1 - m.required / stall)) / m.rate,
      );
      return { ...d, free, stall, available, reserve };
    })
    .filter((d) => d.reserve >= 1.15)
    .sort((a, b) => b.reserve - a.reserve);
}
export function simulate(m, motor, inertias) {
  const { travel, rate, ramp, bearing, drag, eta, reflected } = m,
    cruise = travel / rate - ramp,
    dt = 0.0005;
  const n = inertias.length,
    J = inertias.map((j) => j + reflected),
    arr = () => new Float64Array(n);
  if (!n || !inertias.every((i) => Number.isFinite(i) && i > 0) || cruise <= 0) throw Error('inertia');
  const q = arr(),
    w = arr(),
    peak = arr(),
    speed = arr(),
    faultQ = arr(),
    faultV = arr(),
    trace = [];
  const steps = Math.ceil((2 * ramp + cruise + 0.12) / dt);
  const limit = (v) => Math.min(motor.available, motor.stall * Math.max(0, 1 - Math.abs(v) / motor.free));
  function target(t) {
    if (t < ramp) return [(rate * t * t) / (2 * ramp), (rate * t) / ramp];
    if (t < ramp + cruise) return [rate * (t - 0.5 * ramp), rate];
    const u = Math.max(0, 2 * ramp + cruise - t);
    return [travel - (0.5 * rate * u * u) / ramp, (rate * u) / ramp];
  }
  let err = 0;
  for (let i = 0; i < steps; i++) {
    if (i % 30 === 0) trace.push([+(i * dt).toFixed(5), ...q, ...w]);
    const [p, v] = target(i * dt),
      [pn, vn] = target((i + 1) * dt);
    for (let k = 0; k < n; k++) {
      const loss = w[k] > 1e-6 || vn > 0 ? bearing + drag * w[k] ** 2 : 0;
      const tau = (J[k] * ((vn - v) / dt + 90 * (v - w[k]) + 2000 * (p - q[k])) + loss) / eta;
      const max = limit(w[k]),
        drive = Math.min(max, Math.max(-max, tau));
      peak[k] = Math.max(peak[k], Math.abs(drive));
      speed[k] = Math.max(speed[k], Math.abs(w[k]));
      w[k] += ((drive * eta - loss) / J[k]) * dt;
      q[k] += w[k] * dt;
      err = Math.max(err, Math.abs(q[k] - pn));
      if (i < 240) {
        faultV[k] += (((limit(faultV[k]) - 1.1 * motor.available) * eta) / J[k]) * dt;
        faultQ[k] += faultV[k] * dt;
      }
    }
  }
  trace.push([steps * dt, ...q, ...w]);
  const reserve = Math.min(
    ...Array.from(peak, (a, j) =>
      Math.min(motor.available / a, (motor.free * (1 - a / motor.stall)) / speed[j]),
    ),
  );
  const ppm = Math.ceil((err * 1e6) / travel);
  const fault = faultQ.every((v) => v < 0 && Number.isFinite(v));
  const complete =
    fault && Number.isFinite(reserve) && Math.min(...q) >= 0.995 * travel && reserve >= 1.15 && ppm <= 5000;
  return {
    trace,
    steps,
    seconds: steps * dt,
    peak: Math.max(...peak),
    maxSpeed: Math.max(...speed),
    target: travel,
    reserve,
    ppm,
    fault,
    complete,
    end: q[0],
    inertias: J,
  };
}
