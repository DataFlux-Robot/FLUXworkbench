/* A single gallery for FluxFind, DataFlux Builds and the bilingual public website. */
(()=>{
'use strict';
const root=new URL(document.currentScript.dataset.root||'.',document.currentScript.src||location.href);
const asset=name=>window.DFOffline?.[name]||new URL(name,root).href;
const products=window.DFProducts;
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const productById=id=>products.find(p=>p.id===id);
const icons={
  cube:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10"/>',
  split:'<path d="m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  tide:'<path d="M1 13h4l3-9 5 16 3-10 2 3h5"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
  close:'<path d="M5 5l14 14M19 5 5 19"/>',
  reset:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/>',
  expand:'<path d="M4 10V4h6M14 4h6v6M4 14v6h6M20 14v6h-6"/>',
  arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',back:'<path d="M20 12H4m6-6-6 6 6 6"/>',
  play:'<path fill="currentColor" d="m7 4 12 8-12 8Z"/>',pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
  eye:'<path d="M2 12c4-9 16-9 20 0-4 9-16 9-20 0Z"/><circle cx="12" cy="12" r="3"/>',
  hand:'<path d="M3 8c2-4 16-4 18 0 2 5-5 7-9 7m3-3-3 3 3 3M3 8l4 3M3 8l3-3"/>'
};
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[k]}</svg>`;
const groups={drive:'Gearmotors',output:'Rotating assembly',wire:'Wiring',mount:'Motor mounts',pcb:'Control board',radio:'Radio module',energy:'Battery',deck:'Base',fasteners:'Fasteners',posts:'Standoffs',neck:'Support',case:'Housing',hood:'Upper shell',visor:'Front panel',pod:'Side housings',detail:'Details',support:'Passive support',guard:'Shroud',grille:'Front grille'};
const pic=(p,name='assembly')=>p.media?.[name]||asset(`items/${p.id}/${name}.webp`);
const route=id=>{const url=new URL(location.href); if(id)url.searchParams.set('product',id);else url.searchParams.delete('product');return url.href};
class Gallery extends HTMLElement{
  constructor(){super();this.attachShadow({mode:'open'});this.version=0;this.route=()=>this.render()}
  connectedCallback(){
    this.en=this.lang==='en';
    this.t=(cn,en)=>this.en?en:cn;
    this.ff=this.getAttribute('variant')==='find';
    this.site=this.getAttribute('variant')==='site';
    this.classList.toggle('df-route',this.site);
    this.shadowRoot.innerHTML=`<link rel="stylesheet" href="${asset('gallery.css')}">${this.site&&window.FluxFind?'<link rel="stylesheet" href="'+window.FluxFind.style+'">':''}<main></main>`;
    this.el=this.shadowRoot.querySelector('main');
    this.$=s=>this.el.querySelector(s);
    this.all=s=>[...this.el.querySelectorAll(s)];
    if(!this.ff)window.addEventListener('popstate',this.route);
    this.render()
  }
  disconnectedCallback(){window.removeEventListener('popstate',this.route);this.dispose()}
  dispose(){
    this.cancelDesign?.();this.cancelDesign=null;
    this.version++;this.stop?.();this.stop=null;
    this.view?.destroy();this.view=null;this.el?.classList.remove('expanded')
  }
  name(p){if(p.mine)return esc(p.caption);return this.en?esc(p.english):`${esc(p.name)} <span>${esc(p.english)}</span>`}
  kind(p){if(p.mine)return this.t("我的设计","My design");return p.air?this.t('桌面循环扇','Desktop fan'):this.t('双轮桌面机器人','Two-wheel desktop robot')}
  line(p){
    if(p.mine)return esc(p.brief);
    if(p.air)return this.t(`${p.periods} 片扭转扇叶，电池和控制板藏在底座里。`,`${p.periods} twisted blades with battery and controller in the base.`);
    if(p.groups===16)return this.t(`浅蓝双眼，圆弧轮罩，机身高 ${p.dims[2]} 毫米。`,`Twin blue eyes and curved wheel covers, ${p.dims[2]} mm tall.`);
    return this.t('左右轮独立驱动，靠两侧的转速差转向。','Independent wheel drives steer by varying their speeds.')
  }
  render(){
    this.dispose();
    const t=this.t,id=this.getAttribute('product')||new URL(location.href).searchParams.get('product');
    const studio=this.site?window.FluxFind:undefined;
    const p=productById(id)||studio?.current?.(this);
    if(!this.ff)document.title=`${p?(this.en?p.english:p.name):t('展示厅','Gallery')} · ${this.site?'DataFlux Dynamics':'DataFlux Builds'}`;
    if(!p){
      this.el.innerHTML=`<div class="intro"><div><div class="eyebrow">${this.site?'FLUXFIND':'DATAFLUX DYNAMICS'}</div>
        <h1>${t('展示厅','Gallery')}</h1></div><p>${t('选一款产品，转动整机、拆开零件，或回放它的运动。','Pick a design to rotate it, explore its parts or replay its motion.')}</p></div>
        <div class="products">${products.map(p=>`<a class="card" href="${esc(route(p.id))}" data-id="${p.id}"><div class="thumb"><img src="${pic(p)}" alt="${esc(p.name)}" width="635" height="600"><span>${icon('cube')}3D</span></div>
        <div class="row"><h2>${this.name(p)}</h2>${icon('arrow')}</div><p>${this.kind(p)} <i></i> ${p.parts} ${t('个模型实体','model solids')}</p></a>`).join('')}</div>
        <div class="fine"><span>${t('数字模型 · 尚未完成实物验收','Digital models · Physical validation pending')}</span><span>DataFlux Builds　/　FluxTide</span></div>`;
      studio?.mount?.(this);
    }else {this.open(p);if(p.mine)studio?.review(this,p)}
    this.all('a[data-id]').forEach(a=>a.onclick=e=>{
      if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;e.preventDefault();
      if(this.site)window.FluxFind?.leave?.();
      if(this.ff){location.hash='item/'+a.dataset.id;return}
      history.pushState({...history.state,dfProduct:a.dataset.id},'',a.href);window.scrollTo(0,0);this.render()
    });
  }
  open(p){
    const t=this.t,id=p.id;
    const tool=(action,label,i)=>`<button type="button" data-tool="${action}" aria-label="${label}" title="${label}">${icon(i)}</button>`;
    this.el.innerHTML=`<div class="switch">${this.ff?'':`<a href="${esc(route(''))}" data-id="">${icon('back')}${t('展示厅','Gallery')}</a>`}
        <div>${products.map(q=>`<a href="${esc(route(q.id))}" data-id="${q.id}" ${q===p?'aria-current="page"':''}>${esc(this.en?q.english:q.name)}</a>`).join('')}</div></div>
      <div class="layout">
      <section class="stage">
      <div class="modes">${[['whole','cube',t('整机','Assembly')],['split','split',t('爆炸图','Exploded')],['motion','tide',t('运动仿真','Motion')]].map(([k,i,l])=>`<button type="button" data-mode="${k}" aria-pressed="${k==='whole'}">${icon(i)}${l}</button>`).join('')}</div>
      <div class="screen"><div class="ground"></div>
      <img class="poster" src="${pic(p)}" alt="${esc(p.name)}">
      <canvas tabindex="0" hidden aria-label="${t('拖动或用方向键旋转，滚轮或双指缩放，点选零件。','Drag or use arrow keys to orbit. Pinch or scroll to zoom. Select a part.')}"></canvas>
      <div class="tools" hidden>${tool('expand',t('放大视图','Expand'),'expand')}${tool('reset',t('复位视角','Reset view'),'reset')}${tool('in',t('放大','Zoom in'),'plus')}${tool('out',t('缩小','Zoom out'),'minus')}</div>
      <div class="note" role="status">${t('正在加载三维装配…','Loading assembly…')}</div>
      </div>
      <div class="controls">
        <div data-panel="whole"><span class="hint">${icon('hand')}${t('拖动旋转 · 点选零件','Drag to rotate · Select a part')}</span><button type="button" class="cut">${t('隐藏外壳','Hide shell')}</button></div>
        <div data-panel="split" hidden><label for="explode">${t('拆解程度','Separation')}</label><input id="explode" type="range" min="0" max="100" value="100"><output id="pct">100%</output></div>
        <div data-panel="motion" hidden><button type="button" class="play" aria-label="${t('播放','Play')}">${icon('play')}</button><input aria-label="${t('仿真进度','Simulation time')}" id="time" type="range" min="0" step="any" value="0"><output id="clock"></output><select class="speed" aria-label="${t('播放速度','Playback speed')}"><option value="0.25">¼×</option><option value=".5">½×</option><option value="1">1×</option></select></div>
      </div>
      </section>
      <aside><div class="eyebrow">${t('数字模型','Digital model')}　/　${this.kind(p)}</div>
      <h1>${this.name(p)}</h1><p>${this.line(p)}</p>
      <dl class="specs"><div><dt>${t('整机尺寸','Dimensions')}</dt><dd>${p.dims.join(' × ')} mm</dd></div><div><dt>${t('驱动电机','Drive')}</dt><dd>${esc(p.model)} × ${p.copies}</dd></div><div><dt>${t('装配分组','Assembly')}</dt><dd>${p.groups} ${t('组','groups')} · ${p.parts} ${t('个实体','solids')}</dd></div></dl>
      <div class="parts" hidden><div class="row"><label for="group">${t('查看组件','Inspect group')}</label><button type="button" disabled class="solo">${t('单独查看','Isolate')}</button></div>
      <select id="group"></select><div class="selection" role="status"></div></div>
      <div class="metrics" hidden><div class="row"><b>FluxTide</b><span>${t('仿真回放','Replay')}</span></div><div class="values"></div><p></p></div>
      <p class="status">${t('虚拟装配 · 尚未完成实物验收','Virtual assembly · Physical validation pending')}</p>
      </aside></div>
      <div class="details"><div class="row"><h2>${t('零件特写','Component views')}</h2><span>FluxEasel</span></div>
      <div class="strip">${[['kit',p.mine?t('整机','Assembly'):t('零件总览','Parts')],['drive',t('减速电机','Gearmotor')],['output',p.table?t('转盘','Platter'):p.air?t('叶轮','Impeller'):t('轮组','Wheels')],['board',t('控制板','Controller')],['loom',p.mine?t('电池组','Battery'):t('电源与线束','Wiring')],['exploded',t('爆炸图','Exploded')]].map(([k,l])=>`<button type="button" data-photo="${k}"><img alt="" loading="lazy" src="${pic(p,k)}"><span>${l}</span></button>`).join('')}</div></div>
      <dialog><div class="row"><b></b>${tool('close',t('关闭','Close'),'close')}</div><img alt=""></dialog>`;
    this.all('[data-photo]').forEach(button=>button.onclick=()=>{
      const d=this.$('dialog');d.querySelector('b').textContent=button.textContent;d.querySelector('img').src=button.querySelector('img').src;d.showModal()
    });
    this.$('dialog button').onclick=()=>this.$('dialog').close();
    this.$('dialog').onclick=e=>{if(e.target===this.$('dialog'))e.target.close()};
    const current=this.version;
    const renderer=window.DFRenderer;
    let wanted="whole";
    this.all('[data-mode]').forEach(b=>b.onclick=()=>{wanted=b.dataset.mode;this.$('.note').textContent=t('正在加载三维装配…','Loading assembly…')});
    (p.mine?Promise.resolve(p.geometry):renderer.fetchModel(asset('items/'+id+'/view.js'),p)).then(m=>{
      if(this.version!==current||!this.isConnected)return;
      this.interactive(m,p,wanted)
    }).catch(err=>{
      if(this.version!==current)return;
      console.warn('DataFlux Builds',err.message);
      this.$('.note').textContent=t('三维视图不可用，请启用 WebGL 2 后重试。','3D unavailable. Enable WebGL 2 and retry.');
      this.$('.poster').hidden=false;this.$('canvas').hidden=true;
      this.$('.controls').hidden=true;this.$('.modes').hidden=true;
      const retry=document.createElement('button');retry.textContent=t('重试','Retry');retry.onclick=()=>this.render();
      this.$('.note').append(retry)
    })
  }
  interactive(M,p,wanted){
    const t=this.t,$=this.$,all=this.all,canvas=$('canvas'),R=window.DFRenderer;
    canvas.hidden=false;
    const view=this.view=R.attach(canvas,M,i=>choose(i,'')),s=view.state;
    $('.poster').hidden=$('.note').hidden=true;$('.tools').hidden=false;
    const tick=$('#time'),speed=$('.speed'),end=M.trace.at(-1)[0];
    tick.max=end;speed.value=p.air?'0.25':'.5';
    const group=$('#group'),solo=$('.solo'),play=$('.play');
    const label=k=>this.en?groups[k]||k:M.groups[k];
    group.innerHTML=`<option value="">${t('全部零件','All parts')}</option>`+Object.keys(M.groups).map(k=>`<option value="${esc(k)}">${esc(label(k))}</option>`).join('');
    let mode,animation=0,started=0,last=0,transition=0;
    const signal=()=>this.dispatchEvent(new CustomEvent('df-try',{bubbles:true,composed:true,detail:{id:p.id,mode}}));
    function choose(i=-1,k=''){
      if(mode==='motion')return;
      s.selected=i;s.group=k;s.solo=false;group.value=i>=0?M.parts[i].group:k;
      solo.disabled=i<0&&!k;solo.textContent=t('单独查看','Isolate');
      $('.selection').textContent=i>=0?label(group.value)+' · '+String(i+1).padStart(3,'0')+' / '+p.parts:k?M.parts.filter(a=>a.group===k).length+t(' 个模型实体',' model solids'):'';
      view.request()
    }
    group.onchange=()=>choose(-1,group.value);
    solo.onclick=()=>{s.solo=!s.solo;solo.textContent=s.solo?t('显示全部','Show all'):t('单独查看','Isolate');view.reset()};
    function update(){
      const a=R.sample(M,s.time);
      const qty=(a[1]*M.radius).toFixed(0);
      const rpm=(a[1+M.axes]*30/Math.PI).toFixed(0);
      $('#clock').textContent=s.time.toFixed(2)+' / '+end.toFixed(2)+' s';
      tick.value=s.time;
      $('.values').innerHTML=`<div><b>${rpm}</b> rpm<small>${p.air?t('叶轮转速','Impeller speed'):t('轮轴转速','Wheel speed')}</small></div><div><b>${p.air?(a[1]/(2*Math.PI)).toFixed(1):qty}</b> ${p.air?t('圈','rev'):'mm'}<small>${p.air?t('累计旋转','Total turns'):t('无滑移行程','No-slip travel')}</small></div>`;
      $('.metrics p').textContent=p.air?t('叶素阻力模型，仅回放转轴运动，风量与噪声待实测。','Blade drag model. Airflow and noise have not been measured.'):t('镜头跟随机身。按无滑移约束由轮轴转角换算行程，未验证转向与打滑。','Body tracking view. Travel assumes straight rolling without slip. Steering was not simulated.');
      if(p.table){
        $('.values').innerHTML=`<div><b>${(a[1+M.axes]*30/Math.PI).toFixed(1)}</b> rpm<small>${t('台面转速','Platter speed')}</small></div><div><b>${(a[1]*180/Math.PI).toFixed(1)}</b>°<small>${t('累计转角','Angle')}</small></div>`;
        $('.metrics p').textContent=t('中心均布负载，按转台惯量与支承摩擦求解。未验证偏心和抗倾覆。','Centered, distributed load. Includes support friction and inertia. Eccentricity and tipping are untested.');
      }
      view.draw()
    }
    function pause(){
      cancelAnimationFrame(animation);animation=0;
      play.innerHTML=icon('play');play.setAttribute('aria-label',t('播放','Play'))
    }
    function start(){
      if(s.time>=end-0.0005)s.time=0;
      started=s.time;last=performance.now();play.innerHTML=icon('pause');play.setAttribute('aria-label',t('暂停','Pause'));
      const step=now=>{
        s.time=Math.min(end,started+Math.max(0,now-last)*.001*Number(speed.value));
        update();if(s.time>=end)pause();else animation=requestAnimationFrame(step)
      };
      animation=requestAnimationFrame(step)
    }
    const cut=$('.cut');
    function skin(v){s.skin=v;cut.textContent=v?t('隐藏外壳','Hide shell'):t('显示外壳','Show shell');view.request()}
    cut.onclick=()=>skin(!s.skin);
    play.onclick=()=>animation?pause():start();
    speed.onchange=()=>{if(animation){pause();start()}};
    tick.oninput=()=>{pause();s.time=+tick.value;update()};
    $('#explode').oninput=e=>{cancelAnimationFrame(transition);s.split=+e.target.value/100;$('#pct').textContent=e.target.value+'%';view.request()};
    function switchTo(next){
      pause();cancelAnimationFrame(transition);mode=next;canvas.dataset.mode=mode;
      const motion=mode==='motion',split=mode==='split';
      all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
      all('[data-panel]').forEach(b=>b.hidden=b.dataset.panel!==mode);
      $('.metrics').hidden=!motion;$('.parts').hidden=motion;
      s.solo=false;s.selected=-1;s.group='';s.time=0;skin(true);choose();view.reset();
      if(motion){s.split=0;s.az=p.air?.39:.91;update();if(!matchMedia('(prefers-reduced-motion:reduce)').matches)start()}
      else{
        const from=s.split,to=split?1:0,when=performance.now();
        if(split){s.az=p.air?.94:.48;s.el=.37}
        const step=now=>{
          const k=matchMedia('(prefers-reduced-motion:reduce)').matches?1:Math.max(0,Math.min(1,(now-when)/460));
          s.split=from+(to-from)*k*k*(3-2*k);
          $('#explode').value=Math.round(s.split*100);$('#pct').textContent=$('#explode').value+'%';view.draw();
          if(k<1)transition=requestAnimationFrame(step)
        };
        step(when)
      }
      if(next!=='whole')signal()
    }
    all('[data-mode]').forEach(b=>b.onclick=()=>switchTo(b.dataset.mode));
    const expand=$('[data-tool=expand]');
    const toggle=()=>{
      const isFull=this.el.classList.toggle('expanded');
      expand.innerHTML=icon(isFull?'close':'expand');
      expand.setAttribute('aria-label',isFull?t('退出放大','Collapse'):t('放大视图','Expand'));
      view.request()
    };
    const key=e=>{if(e.key==='Escape'&&this.el.classList.contains('expanded'))toggle()};
    const hide=()=>{if(document.hidden)pause()};
    window.addEventListener('keydown',key);document.addEventListener('visibilitychange',hide);
    this.stop=()=>{pause();cancelAnimationFrame(transition);window.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',hide)};
    expand.onclick=toggle;
    $('[data-tool=in]').onclick=()=>view.zoom(1.18);
    $('[data-tool=out]').onclick=()=>view.zoom(1/1.18);
    $('[data-tool=reset]').onclick=()=>{view.reset();choose()};
    switchTo(wanted)
  }
}
customElements.define('df-gallery',Gallery)
})();
