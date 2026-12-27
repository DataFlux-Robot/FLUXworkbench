// FluxFind. Each tab owns its work. No upload endpoint, remote inference, credentials or machine queue.
(() => {
  'use strict';
  const base = new URL('.', document.currentScript.src),
    tool = base.pathname.split('/').filter(Boolean).at(-1);
  const path = (n) => new URL(n, base).href;
  const svg = (s) =>
    `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
  const addImage = svg(
    '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m4 18 5-5 3 3 4-5 5 6"/>',
  );
  const arrow = svg('<path d="M4 12h15m-6-6 6 6-6 6"/>');
  const phases = [
    'FluxDemand',
    'FluxFormal',
    'FluxKernel',
    'FluxTide',
    'PRSI Seed',
    'FluxEasel',
    'DataFlux Builds',
  ];
  const types = {
    rover: ['双轮机器人', 'Two-wheel robot'],
    fan: ['桌面风扇', 'Desk fan'],
    table: ['电动转台', 'Turntable'],
    tray: ['双轮托运车', 'Tray rover'],
  };
  const extra = {
    intelligence: ['感知与控制策略', 'Sensing and control'],
    noise: ['风量和噪声', 'Airflow and acoustics'],
    light: ['灯光与电路', 'Lighting and electronics'],
    extra: ['附加机构与联动', 'Additional motion'],
    safety: ['环境和使用安全', 'Safety and environmental protection'],
    energy: ['电源和续航', 'Power and endurance'],
    price: ['预算与报价', 'Budget and price'],
    measure: ['其他尺寸或性能指标', 'Other measures'],
    photo: ['图片中的内部机构和真实尺寸', 'Hidden mechanisms and physical scale'],
  };
  const reasons = {
    intent: ['请写一句需求，或添加一张产品图片。', 'Enter a request or choose a photo.'],
    contrast: [
      '没有分离出清晰的主体。请换一张背景简单、轮廓完整的照片，也可以只用文字。',
      'No clear foreground. Use a photo with a plain background, or enter text only.',
    ],
    photo: [
      '请选择 10 MB 以内的 JPG、PNG 或 WebP 静态图片。',
      'Choose a still JPG, PNG or WebP up to 10 MB.',
    ],
    blades: ['当前叶轮支持 3 至 9 片叶片，请调整片数。', 'Choose an impeller with 3–9 blades.'],
    scope: ['这个用途无法进入消费级硬件设计流程。', 'This request is outside consumer hardware review.'],
    domain: [
      '这项需求还没有可验证的运动模型。当前可计算双轮直行、叶轮旋转和转台承载。请描述其中一项，或保留原需求继续修改。',
      'No verified motion model for this request. The current solver supports wheeled travel, fan rotation and turntables.',
    ],
    conflict: [
      '选择的机构与文字要求有冲突。请重新选择运动形式，或调整描述。',
      'The selected mechanism conflicts with the request. Adjust the motion type or text.',
    ],
    size: [
      '尺寸超出当前装配范围。支持盘面直径 100–210 mm、叶轮直径 76–158 mm、轮径 34–48 mm。',
      'Supported diameters are 100–210 mm for platters, 76–158 mm for impellers and 34–48 mm for wheels.',
    ],
    envelope: [
      '这组负载、速度或行程超出当前验证范围。请降低负载或调整运动参数。',
      'Load, speed or travel is outside the supported range. Adjust your motion parameters.',
    ],
    drive: [
      '没有电机能同时满足负载、转速和 15% 的设计余量。请降低负载或转速。',
      'No motor meets the load and speed with a 15% design margin. Try a lower load or speed.',
    ],
    motion: [
      '动力学仿真未达到所需行程或安全余量。请减小负载或转速。',
      'The simulated travel or reserve fell short. Try reducing load or speed.',
    ],
    clearance: [
      '旋转件和支架的间隙不足。请调整直径或个性化程度。',
      'Insufficient clearance. Change the diameter or customization level.',
    ],
    cell: [
      '虚拟工位没有覆盖全部零件，未生成完成记录。',
      'The virtual cell did not cover the full assembly.',
    ],
    bed: [
      '打印件超出虚拟工作台范围，请减小尺寸。',
      'The part exceeds the virtual print bed. Try smaller dimensions.',
    ],
    slice: [
      '有零件未能形成有效切层。请调整尺寸再试。',
      'A part could not be sliced. Adjust the dimensions and try again.',
    ],
    render: [
      '当前浏览器无法完成三维渲染。请启用 WebGL 2 或换用新版浏览器。',
      'Unable to render. Enable WebGL 2 or try a current browser.',
    ],
    assets: [
      '组件资源加载失败。请检查连接后重试。',
      'Component assets were not loaded. Check your connection and retry.',
    ],
    gone: [
      '这个设计只在创建它的标签页中可用。你可以在这里新建设计。',
      'Designs belong to the tab that created them. You can start a new one here.',
    ],
    failed: [
      '本次计算未通过完整性检查。请重新提交，或修改需求后再试。',
      'The calculation could not be verified. Retry or revise your request.',
    ],
  };
  const sessionKey = 'df-design-inputs-1';
  let memory = [],
    active = null,
    draft = null;
  try {
    const previous = JSON.parse(sessionStorage.getItem(sessionKey) || '[]');
    if (Array.isArray(previous))
      memory = previous
        .filter(
          (v) =>
            typeof v?.id === 'string' &&
            /^[a-f0-9]{20}$/.test(v.id) &&
            typeof v?.text === 'string' &&
            v.text.length <= 420 &&
            Number.isInteger(v.level) &&
            v.level >= 0 &&
            v.level <= 100 &&
            ['auto', 'rover', 'table', 'fan'].includes(v.choice),
        )
        .slice(0, 5);
  } catch {}
  function stash() {
    try {
      sessionStorage.setItem(sessionKey, JSON.stringify(memory));
    } catch {}
  }
  const key = () => /^#design-([a-f0-9]{20})$/.exec(location.hash)?.[1];
  const local = (t) => (a) => t(...a);
  const rid = () =>
    Array.from(crypto.getRandomValues(new Uint8Array(10)), (v) => v.toString(16).padStart(2, '0')).join('');
  const go = (g, id, replace = false) => {
    const url = new URL(location.href);
    url.searchParams.delete('product');
    url.hash = id ? 'design-' + id : '';
    history[replace ? 'replaceState' : 'pushState']({ ...history.state, dfProduct: null }, '', url);
    window.scrollTo(0, 0);
    g.render();
  };
  const pack = (entry, out, media) => {
    const { M, report: r } = out;
    if (
      r.revision !== M.revision ||
      r.production !== 'HOLD' ||
      r.purchasable !== false ||
      !r.shots.assembly ||
      !r.shots.exploded
    )
      throw Error('review');
    return {
      id: entry.id,
      entry,
      mine: true,
      report: r,
      media,
      geometry: M,
      model: r.model,
      dims: r.dims,
      air: r.kind === 'fan',
      table: r.kind === 'table',
      copies: M.axes,
      parts: M.parts.length,
      groups: Object.keys(M.groups).length,
      revision: r.revision,
    };
  };
  function current(g) {
    if (!active || active.id !== key()) return;
    const p = active,
      t = g.t,
      r = p.report;
    p.caption = local(t)(types[r.tray ? 'tray' : r.kind]);
    p.name = p.english = p.caption;
    const diameter =
      r.kind === 'table'
        ? t('盘面', 'Platter')
        : r.kind === 'fan'
          ? t('叶轮', 'Impeller')
          : t('轮径', 'Wheels');
    p.brief = `${diameter} Ø ${r.diameter} mm · ${+r.nominalRpm.toFixed(1)} rpm · ${t('个性化', 'Customization')} ${r.level}%`;
    if (r.payload > 0) p.brief += ' · ' + t('负载 ', 'Load ') + Math.round(1000 * r.payload) + ' g';
    return p;
  }
  function download(src, filename) {
    const a = document.createElement('a');
    a.href = src;
    a.download = filename;
    a.click();
  }
  function review(g, p) {
    const t = g.t,
      r = p.report,
      $ = g.$,
      entry = p.entry;
    const change = () => {
      draft = entry;
      go(g, '');
    };
    const bar = $('.switch');
    bar.innerHTML = `<button type="button" class="go-home">← ${t('展示厅', 'Gallery')}</button><div><button type="button" class="revise">${t('修改需求', 'Edit request')}</button><button type="button" class="save-picture">${t('保存小图', 'Save image')} ↓</button></div>`;
    $('.go-home').onclick = () => {
      draft = null;
      active = null;
      go(g, '');
    };
    $('.revise').onclick = change;
    $('.save-picture').onclick = () =>
      download(p.media.assembly, 'FluxFind-' + r.revision.slice(0, 8) + '.webp');
    const after = $('.layout'),
      text = entry.text.trim() || t('根据参考图生成的设计', 'Design based on an image');
    $('.status').textContent = t(
      '数字样机 · 未完成实物验收，不能直接生产。',
      'Digital prototype · Physical acceptance pending. No production release.',
    );
    const list = r.pending.map((k) => local(t)(extra[k])).join(t('、', ', '));
    const format = (n) => n.toLocaleString(g.en ? 'en' : 'zh-CN');
    const outcome = document.createElement('section');
    outcome.className = 'outcome';
    outcome.innerHTML = `<div class="outHead"><div><div class="eyebrow">FLUXFORMAL　/　${r.revision.slice(0, 10).toUpperCase()}</div><h2>${t('这次设计验证了什么？', 'What did we check?')}</h2></div><button class="save-review">${t('保存计算记录', 'Save report')} ↓</button></div>
  <p class="quote"></p><div class="reports">
  <section><b>FluxKernel</b><p>${t(`${r.variants} 组参数参与选型，装配包含 ${r.parts} 个实体。校核的轴端最小间隙为 ${r.clearance.toFixed(2)} mm。`, `${r.variants} parameter sets, ${r.parts} solids. Minimum checked shaft clearance ${r.clearance.toFixed(2)} mm.`)}</p></section>
  <section><b>FluxTide</b><p>${t(`仿真 ${format(r.sim.steps)} 步，峰值扭矩 ${(r.sim.peak * 1000).toFixed(2)} mN·m，驱动余量 ${r.sim.reserve.toFixed(2)} 倍。110% 过载反例已拒绝。`, `${format(r.sim.steps)} steps. Peak torque ${(r.sim.peak * 1000).toFixed(2)} mN·m. Drive margin ${r.sim.reserve.toFixed(2)}×. Rejected 110% overload.`)}</p></section>
  <section><b>PRSI Seed</b><p>${t(`已完成 20 次虚拟试装。${r.build.printed} 个打印件共 ${format(r.build.layers)} 层，层高 0.2 mm。其余部件按采购或切割分配。`, `20 synthetic fit trials. ${r.build.printed} printed parts, ${format(r.build.layers)} layers at 0.2 mm. Other parts assigned to stock or cutting.`)}</p></section></div>
  <p class="limits">${t('核验范围为轴端间隙、独立轴运动、切层与工位覆盖。试装使用模拟量规，不能推断良率。尚未验证完整碰撞、电路、强度及实际使用效果。', 'Checks cover shaft clearances, independent axes, slicing and station coverage. Synthetic gauges cannot predict yield. Full collisions, electronics, strength and physical performance remain unverified.')} ${list ? t('另待验证 · ', 'Also unverified · ') + list : ''}</p>`;
    outcome.querySelector('.quote').textContent = text;
    outcome.querySelector('.save-review').onclick = () => {
      const href = URL.createObjectURL(
        new Blob([JSON.stringify(r, null, 2)], { type: 'application/json' }),
      );
      download(href, 'FluxFind-' + r.revision.slice(0, 8) + '.json');
      setTimeout(() => URL.revokeObjectURL(href), 1000);
    };
    after.after(outcome);
    const details = document.createElement('p');
    details.className = 'readback';
    details.textContent =
      (r.kind === 'rover'
        ? t('目标行程 ', 'Travel ') + Math.round(r.range * 1000) + ' mm'
        : r.kind === 'fan'
          ? r.n + t(' 片叶轮', ' blades')
          : t('目标转角 ', 'Travel ') + Math.round((r.sim.target * 180) / Math.PI) + '°') +
      ' · ' +
      t('仿真时长 ', 'Simulation ') +
      r.sim.seconds.toFixed(2) +
      ' s';
    $('aside .specs').before(details);
    if (list) {
      const pending = document.createElement('p');
      pending.className = 'pending';
      pending.textContent = t('待验证 · ', 'Unverified · ') + list;
      $('aside .status').before(pending);
    }
    const save = document.createElement('a');
    save.className = 'save-view';
    save.textContent = t('保存小图 ↓', 'Save image ↓');
    $('dialog').append(save);
    g.all('[data-photo]').forEach((el) =>
      el.addEventListener('click', () => {
        save.href = p.media[el.dataset.photo];
        save.download = 'FluxFind-' + r.revision.slice(0, 8) + '-' + el.dataset.photo + '.webp';
      }),
    );
  }

  function mount(g) {
    const t = g.t,
      $ = g.$,
      l = local(t),
      direct = location.pathname.endsWith('/fluxfind/');
    const item = memory.find((v) => v.id === key()),
      edit = item || draft;
    if (direct) document.title = 'FluxFind · DataFlux Dynamics';
    const intro = $('.intro');
    intro.className = 'intro withStudio';
    intro.innerHTML = `<div><div class="eyebrow"><a href="${g.en ? '/en' : ''}/fluxfind/">FLUXFIND</a></div><h1>${direct ? t('设计你的产品', 'Design a product') : t('展示厅', 'Gallery')}</h1></div>
    <p>${t('从一张图片，或一句想法开始。', 'Start with a photo or a few words.')}</p>`;
    const form = document.createElement('form');
    form.className = 'find';
    const choices = [
      ['auto', t('自动判断', 'Automatic')],
      ...Object.entries(types)
        .slice(0, 3)
        .map(([k, v]) => [k, l(v)]),
    ];
    const samples = g.en
      ? [
          'A mint turntable, 160 mm diameter, 6 rpm',
          'Compact blue fan with 7 blades',
          'An orange rover with a delivery tray',
        ]
      : ['薄荷绿摄影转台，直径 160 mm，每分钟 6 转', '小巧的蓝色七叶风扇', '能送咖啡的橙色双轮小车'];
    form.innerHTML = `<fieldset>
    <div class="prompt">
      <div class="reference" hidden><img alt="${t('参考图', 'Reference')}"><button type="button" title="${t('移除图片', 'Remove photo')}" aria-label="${t('移除图片', 'Remove photo')}">×</button></div>
      <textarea maxlength="420" rows="2" spellcheck="false" autocomplete="off" aria-label="${t('产品需求', 'Product request')}" placeholder="${t('你想做一件什么产品？', 'What would you like to make?')}"></textarea>
    </div>
    <div class="actions">
      <input id="photo" type="file" accept="image/jpeg,image/png,image/webp" hidden>
      <button type="button" class="upload">${addImage}<span>${t('上传图片', 'Add photo')}</span></button>
      <select id="mechanism" aria-label="${t('运动形式', 'Motion type')}">${choices.map(([k, name]) => `<option value="${k}">${name}</option>`).join('')}</select>
      <div class="level">
        <label for="depth">${t('个性化程度', 'Customization')}</label>
        <input type="range" id="depth" min="0" max="100" step="1" value="55">
        <output for="depth" class="value">55%</output>
      </div>
      <button class="submit" type="submit">${t('开始设计', 'Create design')} ${arrow}</button>
    </div>
    <div class="meta"><span class="hintPhoto"></span><span class="hintLevel"></span></div>
    </fieldset>
    <div class="run" hidden><div><div class="row"><strong role="status" aria-live="polite"></strong><button type="button" class="cancel">${t('取消', 'Cancel')}</button></div><progress max="7" value="0"></progress></div></div>
    <p class="problem" role="alert" hidden></p>
    <div class="samples"><span>${t('试一试', 'Try')}</span>${samples.map((a, i) => `<button type="button" data-sample="${i}">${a}</button>`).join('')}</div>
    <p class="privacy">${t('图片只在浏览器内分析，不上传服务器。最近 5 次需求和轮廓仅保留在本标签页。', 'Photos stay on this device. The last five briefs and image profiles are kept in this tab only.')}</p>
    <div class="history" hidden></div>`;
    intro.after(form);
    $('.products').insertAdjacentHTML(
      'beforebegin',
      `<div class="collection row"><h2>${t('探索产品', 'Explore designs')}</h2><span>${t('整机 · 爆炸图 · 运动仿真', 'Assembly · Parts · Motion')}</span></div>`,
    );
    const range = $('#depth'),
      text = $('textarea'),
      select = $('#mechanism'),
      photo = $('#photo'),
      error = $('.problem'),
      run = $('.run'),
      preview = $('.reference');
    const recent = $('.history');
    function saved() {
      recent.hidden = !memory.length;
      recent.replaceChildren();
      if (!memory.length) return;
      const head = document.createElement('div');
      head.className = 'row';
      head.innerHTML = `<b>${t('本次设计', 'Recent designs')}</b><button type="button">${t('清除', 'Clear')}</button>`;
      head.querySelector('button').onclick = () => {
        memory = [];
        active = draft = null;
        stash();
        saved();
        text.value = '';
        remove();
        select.value = 'auto';
        range.value = 55;
        level();
        if (key()) go(g, '', true);
      };
      recent.append(head);
      for (const entry of memory) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'recall';
        b.textContent =
          (entry.text || t('图片设计', 'From photo')).slice(0, 36) + ' · ' + entry.level + '% ↗';
        b.onclick = () => go(g, entry.id);
        recent.append(b);
      }
    }
    function level() {
      const k = Number(range.value);
      $('.value').textContent = k + '%';
      const summary =
        k < 25
          ? t('贴近参考', 'Close match')
          : k < 70
            ? t('平衡探索', 'Balanced')
            : t('自由探索', 'More variation');
      $('.hintLevel').textContent =
        summary +
        ' · ' +
        t(`探索 ${1 + Math.ceil(k / 10)} 组参数`, `${1 + Math.ceil(k / 10)} parameter sets`);
      range.setAttribute('aria-valuetext', k + '% ' + summary);
    }
    let features = edit?.photo || null,
      worker = null,
      loading = false,
      token = 0,
      thumb = null,
      generation = 0,
      dead = false,
      timer = 0;
    const message = (code) => {
      error.hidden = !code;
      error.textContent = code ? l(Object.hasOwn(reasons, code) ? reasons[code] : reasons.failed) : '';
    };
    function photoInfo() {
      if (!features) {
        $('.hintPhoto').textContent = t('可拖入图片 · JPG / PNG / WebP', 'Drop a photo · JPG / PNG / WebP');
        return;
      }
      const hint = Object.hasOwn(types, features.kind) ? l(types[features.kind]) : '';
      $('.hintPhoto').textContent =
        t('已提取轮廓和配色 · 图片推测为', 'Shape and palette · Image suggests ') +
        hint +
        t('，可手动选择', ' · Adjust above');
    }
    function remove() {
      generation++;
      loading = false;
      $('.submit').disabled = false;
      features = null;
      preview.hidden = true;
      preview.querySelector('span')?.remove();
      preview.querySelector('img').hidden = false;
      if (thumb) URL.revokeObjectURL(thumb);
      thumb = null;
      preview.querySelector('img').removeAttribute('src');
      photo.value = '';
      photoInfo();
      message('');
    }
    function stop() {
      clearTimeout(timer);
      token++;
      worker?.terminate();
      worker = null;
      run.hidden = true;
      $('fieldset').disabled = false;
      $('.samples').hidden = false;
      recent.hidden = !memory.length;
    }
    g.cancelDesign = () => {
      dead = true;
      generation++;
      stop();
      if (thumb) URL.revokeObjectURL(thumb);
    };
    async function readFile(file) {
      if (!file || worker) return;
      remove();
      const id = ++generation;
      if (
        !['image/png', 'image/webp', 'image/jpeg'].includes(file.type) ||
        file.size > 10 * 1024 * 1024 ||
        file.size < 16
      ) {
        message('photo');
        return;
      }
      loading = true;
      $('.submit').disabled = true;
      $('.hintPhoto').textContent = t('正在提取图片轮廓…', 'Reading the silhouette…');
      let image;
      try {
        const sig = new Uint8Array(await file.slice(0, 12).arrayBuffer());
        if (
          !(
            (sig[0] === 255 && sig[1] === 216 && sig[2] === 255) ||
            (sig[0] === 137 && sig[1] === 80 && sig[2] === 78 && sig[3] === 71) ||
            String.fromCharCode(...sig.slice(8, 12)) === 'WEBP'
          )
        )
          throw Error('photo');
        image = await createImageBitmap(file, { imageOrientation: 'from-image' });
        if (image.width * image.height > 42e6 || Math.min(image.width, image.height) < 24)
          throw Error('photo');
        const c = document.createElement('canvas'),
          scale = Math.min(1, 216 / Math.max(image.width, image.height));
        c.width = Math.round(image.width * scale);
        c.height = Math.round(image.height * scale);
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(image, 0, 0, c.width, c.height);
        const { sight } = await import(path('demand.mjs'));
        const data = sight(ctx.getImageData(0, 0, c.width, c.height));
        if (generation !== id || dead) return;
        features = data;
        preview.hidden = false;
        thumb = URL.createObjectURL(file);
        preview.querySelector('img').src = thumb;
        photoInfo();
      } catch (e) {
        if (generation === id && !dead) {
          photoInfo();
          message(e.message === 'contrast' ? 'contrast' : 'photo');
        }
      } finally {
        image?.close();
        if (id === generation) {
          loading = false;
          $('.submit').disabled = false;
        }
      }
    }
    const show = (job, phase) => {
      if (dead || token !== job) return;
      const at = phases.indexOf(phase);
      if (at < 0) return;
      const notes = g.en
        ? [
            'Reading the request',
            'Checking design rules',
            'Building the assembly',
            'Simulating motion',
            'Slicing and rehearsing',
            'Rendering views',
            'Preparing your model',
          ]
        : ['提取需求', '核对约束', '合成装配', '计算运动', '切片与虚拟装配', '生成小图', '打开模型'];
      $('.run strong').textContent = phase + ' · ' + notes[at];
      $('progress').value = at + 1;
    };
    function generate(entry, restoring = false) {
      if (worker || loading || dead) return;
      if (!entry.text.trim() && !entry.photo) {
        message('intent');
        return;
      }
      const job = ++token,
        live = () => !dead && job === token && g.isConnected;
      message('');
      $('fieldset').disabled = true;
      $('.samples').hidden = recent.hidden = true;
      run.hidden = false;
      const fail = (code) => {
        if (!live()) return;
        stop();
        message(code);
      };
      show(job, phases[0]);
      try {
        worker = new Worker(path('worker.mjs'), { type: 'module', name: 'FluxFind' });
        timer = setTimeout(() => fail('failed'), 90000);
        worker.onerror = (e) => {
          e.preventDefault();
          fail('assets');
        };
        worker.onmessage = async ({ data }) => {
          if (!live()) return;
          if (data.phase) {
            show(job, data.phase);
            return;
          }
          if (data.error) {
            fail(data.error);
            return;
          }
          try {
            show(job, 'FluxEasel');
            const media = await window.FluxEasel.render(data.M, data.report, live);
            if (!live()) return;
            show(job, 'DataFlux Builds');
            active = pack(entry, data, media);
            memory = [entry, ...memory.filter((v) => v.id !== entry.id)].slice(0, 5);
            stash();
            draft = null;
            stop();
            go(g, entry.id, restoring);
          } catch {
            fail('render');
          }
        };
        worker.postMessage({
          text: entry.text,
          photo: entry.photo,
          choice: entry.choice,
          level: entry.level,
          tool,
        });
      } catch {
        fail('assets');
      }
    }
    $('form').onsubmit = (e) => {
      e.preventDefault();
      if (loading) return;
      generate({
        id: rid(),
        text: text.value.trim(),
        photo: features,
        choice: select.value,
        level: +range.value,
      });
    };
    $('.cancel').onclick = () => stop();
    $('.upload').onclick = () => photo.click();
    photo.onchange = () => readFile(photo.files[0]);
    $('.reference button').onclick = remove;
    form.ondragover = (e) => {
      e.preventDefault();
      form.classList.add('drag');
    };
    form.ondragleave = () => form.classList.remove('drag');
    form.ondrop = (e) => {
      e.preventDefault();
      form.classList.remove('drag');
      readFile(e.dataTransfer.files[0]);
    };
    text.onpaste = (e) => {
      if (e.clipboardData.files.length) {
        e.preventDefault();
        readFile(e.clipboardData.files[0]);
      }
    };
    text.onkeydown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        form.requestSubmit();
      }
    };
    range.oninput = level;
    g.all('[data-sample]').forEach(
      (b) =>
        (b.onclick = () => {
          text.value = samples[+b.dataset.sample];
          select.value = 'auto';
          message('');
          text.focus();
        }),
    );
    if (edit) {
      text.value = edit.text;
      select.value = edit.choice;
      range.value = edit.level;
      if (features) {
        preview.hidden = false;
        preview.querySelector('img').hidden = true;
        preview.classList.add('profile');
        const swatch = document.createElement('span');
        swatch.textContent = t('轮廓', 'Shape');
        preview.prepend(swatch);
      }
    }
    level();
    photoInfo();
    saved();
    if (item) {
      active = null;
      generate(item, true);
    } else if (key()) message('gone');
  }
  window.FluxFind = {
    style: path('creator.css'),
    mount,
    current,
    review,
    leave: () => {
      active = draft = null;
    },
  };
})();
