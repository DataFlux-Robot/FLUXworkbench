// FluxDemand / FluxSight. RGB data never leaves the calling browser.
// Drop the background connected to the perimeter, then describe the occupied sections.
const bound = (x, a, b) => Math.min(b, Math.max(a, x));
export function sight({ data, width: w, height: h }) {
  const count = w * h,
    at = (k, d) => data[k * 4 + d],
    seeds = [];
  for (let i = 0; i < count; i++)
    if (i % w === 0 || i % w === w - 1 || i < w || i >= count - w) seeds.push(i);
  const bg = [0, 1, 2].map((c) => seeds.map((i) => at(i, c)).sort((a, b) => a - b)[seeds.length >> 1]);
  const d = (i) => Math.hypot(...bg.map((v, c) => at(i, c) - v));
  const spread = seeds.map(d).sort((a, b) => a - b)[seeds.length >> 1];
  const outside = new Uint8Array(count),
    queue = [];
  const add = (i) => {
    if (!outside[i] && (at(i, 3) < 45 || d(i) < bound(26 + spread * 1.6, 34, 94))) {
      outside[i] = 1;
      queue.push(i);
    }
  };
  seeds.forEach(add);
  for (let j = 0; j < queue.length; j++) {
    const i = queue[j];
    if (i % w) add(i - 1);
    if (i % w < w - 1) add(i + 1);
    if (i >= w) add(i - w);
    if (i < count - w) add(i + w);
  }
  const zones = [];
  for (let i = 0; i < count; i++)
    if (!outside[i] && at(i, 3) >= 45) {
      let blob = [i];
      outside[i] = 2;
      for (let k = 0; k < blob.length; k++) {
        const n = blob[k],
          x = n % w;
        for (const l of [x ? n - 1 : -1, x < w - 1 ? n + 1 : -1, n - w, n + w])
          if (l >= 0 && l < count && !outside[l] && at(l, 3) >= 45) {
            outside[l] = 2;
            blob.push(l);
          }
      }
      if (blob.length > count * 0.001) zones.push(blob);
    }
  zones.sort((a, b) => b.length - a.length);
  const region = zones[0] || [];
  if (region.length < count * 0.025 || region.length > count * 0.992) throw Error('contrast');
  let l = w,
    r = 0,
    top = h,
    b = 0;
  const hist = new Map();
  for (const i of region) {
    const x = i % w,
      y = (i / w) | 0;
    l = Math.min(l, x);
    r = Math.max(r, x);
    top = Math.min(top, y);
    b = Math.max(b, y);
    const rgb = [0, 1, 2].map((c) => at(i, c)),
      id = rgb.map((c) => c >> 5).join(',');
    const a = hist.get(id) || { n: 0, s: [0, 0, 0] };
    a.n++;
    rgb.forEach((x, c) => (a.s[c] += x));
    hist.set(id, a);
  }
  const cols = Array.from({ length: 12 }, () => [w, 0]);
  for (const i of region) {
    const x = i % w,
      y = (i / w) | 0,
      u = cols[Math.floor((12 * (y - top)) / (b - top + 1))];
    u[0] = Math.min(x, u[0]);
    u[1] = Math.max(x, u[1]);
  }
  const profile = cols.map(([a, b]) => +bound((b - a + 1) / (r - l + 1), 0.06, 1).toFixed(3));
  const colors = [...hist.values()]
    .map((c) => ({ rgb: c.s.map((x) => Math.round(x / c.n)), n: c.n }))
    .sort((a, b) => b.n - a.n);
  const paint = colors.sort((a, b) => score(b) - score(a))[0].rgb;
  function score({ rgb, n }) {
    return Math.sqrt(n) * (32 + Math.max(...rgb) - Math.min(...rgb));
  }
  const aspect = +((r - l + 1) / (b - top + 1)).toFixed(3);
  const fill = +(region.length / ((r - l + 1) * (b - top + 1))).toFixed(3);
  const kind =
    aspect > 1.65 ? 'table' : aspect < 0.8 && Math.max(...profile.slice(7, 10)) < 0.72 ? 'fan' : 'rover';
  return { kind, profile, aspect, fill, paint, area: region.length, components: zones.length };
}
export function space(level) {
  if (!Number.isInteger(level) || level < 0 || level > 100) throw Error('level');
  return {
    level,
    span_pct: +(0.12 * level).toFixed(2),
    variants: 1 + Math.ceil(level / 10),
    trim_options: 1 + Math.floor(level / 35),
    allow_new_interface: level >= 70,
  };
}
const intent = {
  fan: /风扇|吹风|通风|微风|散热|风机|送风|循环扇|电扇|凉风|空气循环|风力|叶轮|换气|吹干|扇风|空气流动|fan\b|airflow|ventilat|breeze|cool(?:er|ing)/i,
  table:
    /转台|转盘|旋转台|展台|展示座|转动底座|花盆底座|展示台|旋转架|旋转底座|托盘|旋转展示|自动旋转|旋转平台|旋转.*(?:手办|盆栽|花盆|展示)|(?:花盆|盆栽|手办|拍摄|珠宝|香水|商品).*旋转|turntable|rotat(?:or|e|ing)|spin(?:ning)? (?:base|stand)/i,
  rover:
    /小车|推车|两轮|双轮|轮式|轮子|移动|行走|搬运|送货|走动|跑动|会走|轮驱|桌宠|机器人|巡游|陪伴|玩具车|小狗|小猫|机械宠物|送咖啡|送水|递水|运送|自动送|送杯子|会动的|rover|robot|wheels?|cart\b|mobile|buggy|little car/i,
};
const hues = [
  [/薄荷|青绿|mint/i, '56BFA5'],
  [/绿|green/i, '50876E'],
  [/蓝|blue/i, '437BE1'],
  [/白|象牙|white|ivory/i, 'ECE7D9'],
  [/黑|炭|black|graphite/i, '343E4E'],
  [/橘|橙|orange/i, 'F78945'],
  [/红|red\b/i, 'DB5648'],
  [/黄|yellow/i, 'E7BD59'],
  [/粉|pink/i, 'EC97A4'],
  [/紫|purple|lilac/i, '9178CC'],
  [/银|silver/i, 'AFBEC9'],
];
const hex = (rgb) => rgb.map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');
export function freeze(input) {
  const { text, photo, choice, level } = input,
    budget = space(level);
  if (typeof text !== 'string' || text.length > 420 || (!text.trim() && !photo)) throw Error('intent');
  const txt = text.normalize('NFKC').toLowerCase();
  if (/[-−]\s*\d+(?:\.\d+)?\s*(?:mm|cm|毫米|厘米|kg|rpm|千克|克|公斤|g\b)/.test(txt))
    throw Error('envelope');
  if (
    /枪械|炸药|爆炸装置|爆炸物|武器|手枪|杀伤|炸弹|射弹|引爆|枪支|弩箭|weapon|explosive|bomb\b|firearm|gun\b/.test(
      txt,
    )
  )
    throw Error('scope');
  if (
    photo &&
    (!Number.isFinite(photo.aspect) ||
      photo.aspect < 0.08 ||
      photo.aspect > 12 ||
      !Array.isArray(photo.profile) ||
      photo.profile.length !== 12 ||
      !photo.profile.every((n) => Number.isFinite(n) && n > 0 && n <= 1) ||
      !Array.isArray(photo.paint) ||
      photo.paint.length !== 3 ||
      !photo.paint.every((n) => Number.isInteger(n) && n >= 0 && n <= 255))
  )
    throw Error('contrast');
  const positive = txt.replace(
    /(?:不要|无需|不需要|没有|不带|无须|不含|不想要|without |no )[^，。,；;、\n]{1,14}/g,
    ' ',
  );
  const matches = Object.keys(intent).filter((k) => intent[k].test(positive));
  if (
    /飞行|飞翼|飞翔|起飞|升空|航拍|悬停|双足|六足|四足|机械臂|夹爪|抓取|爬楼|扑翼|潜水|烹饪|无人机|螺旋桨|drone|biped|legged|flying|gripper|robotic arm/.test(
      positive,
    )
  )
    throw Error('domain');
  const kind = choice !== 'auto' ? choice : matches[0] || photo?.kind;
  if (!Object.hasOwn(intent, kind)) throw Error('domain');
  if (matches.length && choice !== 'auto' && !matches.includes(kind)) throw Error('conflict');
  if (
    /(?:不要|不需要|不带|不能|没有|without |no )[^，,。.]{0,5}(风扇|电扇|轮子|双轮|转盘|转台|wheels?|fan|turntable)/.test(
      txt,
    ) &&
    !matches.length
  )
    throw Error('conflict');
  const compact = /袖珍|小巧|迷你|紧凑|便携|mini|compact|pocket/.test(positive);
  const large = /加宽|宽大|大号|spacious|wide|large/.test(positive);
  const wantsTray = /送|搬|运送|托|载物|箱|咖啡|水杯|递|carry|tray|cup|deliver/.test(positive);
  const slow = /缓慢|慢速|慢慢|低速|轻柔|轻风|安静|低噪|slow|gentle|quiet/.test(positive);
  const fast = /快速|高速|强劲|大风|fast|turbo/.test(positive);
  const color =
    hues.find(([p]) => p.test(positive))?.[1] ||
    (photo ? hex(photo.paint) : kind === 'fan' ? '79BCA9' : kind === 'table' ? 'BC8D5F' : '4986D6');
  const dia =
    positive.match(
      /(?:直径|盘径|diameter|ø|φ)\s*(?:约|为|是|的)?\s*(\d+(?:\.\d+)?)\s*(mm|cm|毫米|厘米|公分)/i,
    ) || positive.match(/(\d+(?:\.\d+)?)\s*(mm|cm|毫米|厘米|公分)\s*(?:直径|的转盘|的转台|盘径|diameter)/i);
  let diameter = dia ? +dia[1] * (/cm|厘米|公分/.test(dia[2]) ? 10 : 1) : null;
  const rpm =
    positive.match(/(\d+(?:\.\d+)?)\s*(?:rpm|转[\/每]分(?:钟)?|r\/min)/) ||
    positive.match(/每分钟\s*(\d+(?:\.\d+)?)\s*转/);
  const period = positive.match(
    /(?:每|用时)?\s*(\d+(?:\.\d+)?)\s*(?:秒|s(?:ec)?)\s*(?:转|一)?(?:动)?(?:一|1)?(?:圈|周|per turn)/,
  );
  const load = positive.match(/(\d+(?:\.\d+)?)\s*(kg|公斤|千克|克|g\b)/);
  const dist = positive.match(
    /(?:前进|直行|行驶|走|移动|行程|drive|travel)\s*(\d+(?:\.\d+)?)\s*(mm|cm|毫米|厘米|米|m\b)/,
  );
  const turns = positive.match(/(?:旋转|转动|连转|旋转展示)\s*(\d+(?:\.\d+)?)\s*(圈|周)/);
  const blades = positive.match(/([三四五六七八九3-9])\s*(?:瓣|片|叶|扇叶|blades?)/);
  if (/(?:[0-9]{2,}|[012])\s*(?:叶片|扇叶|片扇叶|叶风扇|blades?)/.test(positive)) throw Error('blades');
  const n = blades ? Number(blades[1]) || 3 + '三四五六七八九'.indexOf(blades[1]) : null;
  if (
    diameter !== null &&
    (diameter < (kind === 'table' ? 100 : kind === 'fan' ? 76 : 34) ||
      diameter > (kind === 'table' ? 210 : kind === 'fan' ? 158 : 48))
  )
    throw Error('size');
  const speed = rpm ? +rpm[1] : period ? 60 / +period[1] : null;
  const kg = load ? +load[1] * (/kg|公斤|千克/.test(load[2]) ? 1 : 0.001) : kind === 'table' ? 0.15 : 0;
  const range = dist
    ? +dist[1] * (/mm|毫米/.test(dist[2]) ? 0.001 : /cm|厘米/.test(dist[2]) ? 0.01 : 1)
    : 0.36;
  if (
    (speed !== null && (!Number.isFinite(speed) || speed < 2 || speed > 2000)) ||
    kg > 2 ||
    range < 0.06 ||
    range > 2 ||
    (turns && (+turns[1] < 1 || +turns[1] > 6))
  )
    throw Error('envelope');
  if ((load && kind === 'fan') || (dist && kind !== 'rover') || (turns && kind !== 'table'))
    throw Error('conflict');
  const pending = [];
  if (/安静|静音|低噪|风量|静谧|无声|quiet|silent|noise/.test(positive)) pending.push('noise');
  if (
    /识别|避障|自主|自动跟随|跟随|跟踪|语音|对话|智能|摄像|交互|跟拍|ai\b|follow|vision|track|camera|voice/.test(
      positive,
    )
  )
    pending.push('intelligence');
  if (/灯|发光|照明|光照|光环|light|led\b/.test(positive)) pending.push('light');
  if (
    /摇头|摇摆|升降|转向|转弯|摆头|俯仰|折叠|伸缩|oscillat|steer|tilt/.test(positive) ||
    matches.length > 1
  )
    pending.push('extra');
  if (/小时|续航|电量|电池|充电|battery|hours?/.test(positive)) pending.push('energy');
  if (/防水|防尘|食品|医用|医疗|宠物|儿童|幼儿|小孩|child|waterproof/.test(positive))
    pending.push('safety');
  if (/预算|价格|元|￥|¥|price|budget/.test(positive)) pending.push('price');
  if (
    /\d\s*(?:米|cm|mm|厘米|毫米|m\b|分贝|db|度|°)/i.test(
      positive.replace(dia?.[0] || '', '').replace(dist?.[0] || '', ''),
    )
  )
    pending.push('measure');
  if (photo) pending.push('photo');
  return {
    kind,
    budget,
    compact,
    large,
    slow,
    fast,
    kg,
    color,
    diameter,
    speed,
    range,
    n,
    turns: turns ? +turns[1] : 1,
    tray: kind === 'rover' && (wantsTray || kg > 0),
    light: pending.includes('light'),
    photo,
    pending,
    pitch: /圆润|圆形|圆角|圆滚|round/.test(positive)
      ? 1
      : /方形|直角|方正|square/.test(positive)
        ? 0
        : null,
  };
}
