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
    this.shadowRoot.innerHTML="<style>/* 数瀚衍动 / DataFlux Dynamics · product visual guide, proposed v1.0\n   Keep fonts/ beside this file. Set data-df-theme=\"dark\" on a dark section.\n   This file does not restyle elements. Use the --df-* variables in components. */\n@font-face {\n  font-family: \"Hanken Grotesk Variable\";\n  src: url(\"/assets/builds-3ce070e085d0/identity/fonts/hanken-grotesk-latin-wght-normal-CaVRRdDk.woff2\") format(\"woff2\");\n  font-weight: 100 900;\n  font-display: swap;\n}\n@font-face {\n  font-family: \"IBM Plex Mono\";\n  src: url(\"/assets/builds-3ce070e085d0/identity/fonts/ibm-plex-mono-latin-400-normal-DMJ8VG8y.woff2\") format(\"woff2\");\n  font-weight: 400;\n  font-display: swap;\n}\n:root {\n  --df-brand: #0033A0;\n  --df-navy: #14233C;\n  --df-white: #FFFFFF;\n  --df-black: #000000;\n  --df-font: \"Hanken Grotesk Variable\", \"Noto Sans CJK SC\", \"Source Han Sans SC\", \"PingFang SC\", \"Microsoft YaHei\", sans-serif;\n  --df-mono: \"IBM Plex Mono\", \"SFMono-Regular\", Consolas, monospace;\n  --df-space: 8px;\n  --df-radius: 6px;\n  --df-motion: 180ms;\n}\n:root, [data-df-theme=\"light\"] {\n  --df-bg: #F0F5F9;\n  --df-surface: #FFFFFF;\n  --df-title: #14233C;\n  --df-text: #121B2A;\n  --df-muted: #535B69;\n  --df-rule: #C2CCD5;\n  --df-control-border: #535B69;\n  --df-tint: #DFE9F4;\n  --df-action: #0033A0;\n  --df-on-action: #FFFFFF;\n  --df-focus: #0F42B5;\n  --df-chart-teal: #047D83;\n  --df-positive: #046E74;\n  --df-negative: #B31938;\n}\n[data-df-theme=\"dark\"] {\n  --df-bg: #030610;\n  --df-surface: #070F1D;\n  --df-title: #FFFFFF;\n  --df-text: #E4ECF5;\n  --df-muted: #99A9BE;\n  --df-rule: #2B3648;\n  --df-control-border: #99A9BE;\n  --df-tint: #2B3648;\n  --df-action: #ABCAF2;\n  --df-on-action: #030610;\n  --df-focus: #ABCAF2;\n  --df-chart-teal: #69D2C9;\n  --df-positive: #69D2C9;\n  --df-negative: #FF9CAB;\n}\n@media (prefers-reduced-motion: reduce) {\n  :root { --df-motion: 0ms; }\n}\n\n:host{display:block;color-scheme:light;--bg:#F0F5F9;--panel:#fff;--ink:#14233C;--muted:#535B69;--rule:#C2CCD5;--blue:#0033A0;--on:#FFF;--font:\"Hanken Grotesk Variable\",\"Noto Sans CJK SC\",\"PingFang SC\",\"Microsoft YaHei\",sans-serif;--mono:\"IBM Plex Mono\",monospace;color:var(--ink);background:var(--panel);font:400 16px/1.55 var(--font);letter-spacing:normal;text-align:left}\n:host([variant=site]){padding-top:94px;min-height:91vh}\n:host([variant=find]){--bg:#070F1D;--panel:#030610;--ink:#FFF;--muted:#99A9BE;--rule:#2B3648;--blue:#ABCAF2;--on:#030610;color-scheme:dark}\n*{box-sizing:border-box}\na,button,select,input{color:inherit;font:inherit;-webkit-tap-highlight-color:transparent;cursor:pointer}\nbutton,a{border:0;background:none;padding:0;text-decoration:none;font-weight:550;transition:color .18s,background .18s}\nbutton:disabled{opacity:.48;cursor:default}\na:hover,button:not(:disabled):hover{color:var(--blue)}\n:focus-visible{outline:3px solid var(--blue);outline-offset:3px}\n[hidden]{display:none!important}\nmain{width:90%;max-width:1440px;margin:0 auto;padding:0 0 64px}\n:host([variant=find]) main{width:100%}\nsvg{width:21px;height:21px;display:block;flex:none}\nh1,h2,p,dl,dd{margin:0}\nh1,h2{line-height:1.18;font-weight:680;letter-spacing:-.027em}\np,.fine,.hint,dt,.selection,.details .row span,.metrics span{color:var(--muted);font-weight:400}\nh1{font-size:clamp(36px,4vw,56px)}\nh2{font-size:clamp(22px,2.2vw,30px)}\nh1 span,h2 span{color:var(--blue);font-weight:600;letter-spacing:-.04em;margin-left:.14em}\n.intro,.row,.switch,.switch div,.switch a,.thumb span,.fine,.modes,.modes button,.controls>div,.controls button,.hint,.tools button,.metrics .values,.specs div,dialog button{display:flex;align-items:center}\n.intro,.row,.switch,.fine,.controls>div,.specs div{justify-content:space-between}\n.intro{align-items:end;gap:24px;padding:56px 0 40px}\n.intro h1{margin-top:12px}\n.eyebrow{color:var(--blue);letter-spacing:.065em;font-size:14px;font-weight:650}\n.intro .eyebrow{letter-spacing:.155em}\n.intro p{max-width:440px;text-wrap:balance;padding-bottom:5px;font-size:17px}\n.products{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:40px 24px}\n.card{display:block}\n.thumb{position:relative;overflow:hidden;border-radius:6px;background:var(--bg);aspect-ratio:1.12}\n.thumb img{display:block;object-fit:contain;width:100%;height:100%;transition:transform .36s;mask-image:linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent)}\n.thumb span{gap:6px;position:absolute;left:16px;top:14px;color:var(--blue);font-size:14px;font-weight:650}\n.thumb svg{width:19px;height:19px}\n.card .row{margin-top:20px;gap:12px}.card .row svg{color:var(--blue);width:24px;height:24px}\n.card p{font-size:15px;margin-top:8px}.card i{display:inline-block;width:3px;height:3px;background:var(--muted);border-radius:50%;margin:0 8px;vertical-align:middle}\n.fine{border-top:1px solid var(--rule);margin-top:56px;padding-top:20px;font-size:14px;gap:10px;flex-wrap:wrap}\n.switch{padding:22px 0;gap:12px}\n.switch div{gap:28px}\n.switch a{gap:8px;min-height:40px;color:var(--muted);font-size:15px}\n.switch a:hover,.switch a[aria-current=page]{color:var(--blue)}\n.switch a[aria-current=page]{box-shadow:inset 0 -2px var(--blue)}\n:host([variant=find]) .switch{justify-content:flex-end;padding:0 0 16px}\n.layout{display:grid;grid-template-columns:minmax(0,1.91fr) minmax(316px,1fr);align-items:start;gap:clamp(32px,4.1vw,72px)}\n.stage{position:relative;border-radius:8px;background:var(--bg);min-width:0;display:flex;flex-direction:column;height:clamp(506px,69vh,725px);overflow:hidden}\n:host([variant=find]) .stage{--bg:#F0F5F9;--panel:#FFF;--ink:#14233C;--muted:#535B69;--rule:#C2CCD5;--blue:#0033A0;--on:#FFF;color:var(--ink);color-scheme:light}\n.modes{z-index:1;margin:20px auto 0;background:var(--panel);border-radius:6px;padding:4px;gap:4px}\n.modes button{min-height:40px;gap:8px;justify-content:center;padding:0 20px;border-radius:4px;font-size:15px}\n.modes button[aria-pressed=true],.modes button[aria-pressed=true]:hover,.controls .play,.controls .play:hover{color:var(--on);background:var(--blue)}\n.screen{position:relative;flex:1;min-height:0;overflow:hidden}\ncanvas,.poster{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block;object-fit:contain}\ncanvas{cursor:grab}canvas:active{cursor:grabbing}\ncanvas:focus-visible{outline-offset:-3px}\n.screen:has(canvas[data-mode=split]) .ground,.screen:has(.poster:not([hidden])) .ground{display:none}\n.tools{position:absolute;right:16px;top:50%;transform:translateY(-50%);display:grid;gap:6px}\n.tools button,dialog button{justify-content:center;width:38px;height:38px;background:var(--panel);border-radius:6px;color:var(--ink)}\n.tools svg{width:19px;height:19px}\n.note{position:absolute;bottom:5%;left:50%;transform:translateX(-50%);min-width:min(90%,310px);text-align:center;background:var(--panel);padding:8px 16px;border-radius:6px;font-size:14px}\n.note button{margin-left:8px;color:var(--blue)}\n.controls{min-height:70px;padding:0 24px 12px;font-size:14px}\n.controls>div{gap:16px;height:58px}\n.controls button,.hint{gap:8px;min-height:40px}\n.controls button{color:var(--blue)}\n.controls input{accent-color:var(--blue);min-width:0;flex:1;margin:0;height:30px}\n.controls output{white-space:nowrap;font:14px var(--mono)}\n#pct{min-width:42px;text-align:right}\n.speed{background:transparent;height:38px;border:none;min-width:55px;font-weight:600}\n.play{width:40px;border-radius:50%;justify-content:center}\naside{padding:24px 0 0;min-width:0}\naside h1{margin:16px 0;font-size:clamp(33px,3vw,48px)}\naside>p{font-size:16px;line-height:1.7}\n.specs{margin:24px 0;padding:14px 0;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule)}\n.specs div{gap:12px;padding:7px 0;font-size:14px}\ndd{text-align:right;font-variant-numeric:tabular-nums}\n.specs div:first-of-type dd{font:13px/1.45 var(--mono)}\n.parts label,.metrics b{font-size:17px;font-weight:650}.solo,.metrics .row b{color:var(--blue)}\n.parts select{padding:0 12px;height:44px;margin-top:12px;width:100%;background:var(--panel);border-radius:5px;border:1px solid var(--muted)}\n.selection{font-size:14px;min-height:28px;padding-top:8px}\n.metrics .values{gap:24px;margin:11px 0 12px}\n.values div{flex:1;white-space:nowrap}.values b{font-size:30px;letter-spacing:-.04em}.values small{display:block;color:var(--muted);font-size:13px}\n.metrics p,.status{font-size:13px;line-height:1.6}.status{margin-top:14px}\n.details{padding:40px 0 0}\n.details h2{font-size:24px}.details .row span{font-size:14px}\n.strip{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:16px;margin-top:20px}\n.strip button{text-align:left;font-size:14px}\n.strip img{display:block;width:100%;aspect-ratio:1.2;object-fit:contain;border-radius:5px;background:#F0F5F9;margin-bottom:8px}\n.strip button:hover img{outline:2px solid var(--blue)}\ndialog{max-width:min(96vw,704px);width:100%;padding:16px 24px 24px;border:0;background:#F0F5F9;color:#14233C;border-radius:8px}\ndialog::backdrop{background:rgba(3,6,16,.72)}\ndialog img{display:block;width:100%;max-height:73vh;object-fit:contain}\ndialog button{background:white;color:#14233C}\n.expanded .stage{position:fixed;inset:0;z-index:2147483600;height:100vh;height:100dvh;border-radius:0;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}\n@media(hover:hover){.card:hover img{transform:scale(1.035)}}\n@media(max-width:1050px){.products{gap:16px}.thumb{aspect-ratio:1}.layout{gap:28px}.modes button{padding:0 13px}.controls{padding-inline:14px}.controls>div{gap:10px}.tools{right:8px}aside{padding-top:8px}}\n@media(max-width:850px){.layout{grid-template-columns:minmax(0,1fr);gap:20px}.stage{height:clamp(440px,54vh,560px)}.intro{align-items:start;flex-direction:column;gap:12px;padding:32px 0 24px}.intro p{font-size:16px}.strip{grid-template-columns:repeat(3,minmax(0,1fr))}.specs{margin:16px 0}.card p{font-size:14px}.thumb span{top:9px;left:10px;font-size:12px}.card .row{margin-top:12px}.card .row>svg{width:19px}.fine{margin-top:36px}.intro h1{margin-top:7px}.switch{padding:14px 0}.switch div{gap:20px}.metrics{background:var(--bg);border-radius:6px;padding:16px}aside:has(.metrics:not([hidden])){display:flex;flex-direction:column}.metrics{order:-1;margin-bottom:20px}}\n@media(max-width:690px){:host([variant=site]){padding-top:76px}.products{grid-template-columns:1fr;gap:32px}.thumb{aspect-ratio:1.28}.thumb span{left:16px;top:14px}.card .row{margin-top:16px}.card h2{font-size:26px}.card p{margin-top:5px}.stage{height:clamp(410px,56dvh,550px)}.modes{margin-top:12px;gap:2px}.modes button{font-size:14px;padding:0 10px;gap:6px}.modes svg{width:18px}.tools button{height:34px;width:34px}.tools{right:6px}.controls{min-height:56px;padding:0 12px 4px}.controls>div{height:52px;gap:8px}.controls output{font-size:12px}.controls .play{min-height:34px;width:34px}.controls .speed{min-width:48px}.strip{gap:14px 10px}.hint{font-size:13px;gap:5px}.switch a{font-size:14px;gap:4px}.switch div{gap:16px}.specs div:first-of-type dd{font-size:12px}.details{padding-top:28px}.fine{display:grid;font-size:13px}.intro .eyebrow{font-size:12px}}\n@media(max-width:400px){.modes button{padding:0 8px;font-size:13px;gap:4px}.switch div{gap:13px}.switch a{font-size:13px}.controls>div{gap:5px}.controls output{font-size:11px}.controls{padding-inline:9px}.hint svg{display:none}.intro p{font-size:15px}.tools button{width:32px;height:34px}.hint{font-size:12px}}\n@media(max-width:340px){.modes button{padding:0 10px}.modes svg{display:none}.specs div{gap:4px}.switch div{gap:9px}.switch a{font-size:12px}.switch svg{width:16px}}\n@media(prefers-reduced-motion:reduce){*{transition:none!important}}\n.thumb img{width:auto;max-width:100%;margin:0 auto}\n:host([variant=find]) .switch{padding:0 0 12px}\n:host([variant=find]) .switch a{min-height:36px}\n@media(max-width:690px){.intro p{max-width:100%;text-wrap:pretty}.products .thumb img{width:auto;max-width:100%}}\n\n/* Site companion to the V6 gallery. */\n:host([variant='site']) .withStudio {\n  align-items: flex-end;\n  padding: 40px 0 26px;\n}\n.withStudio .eyebrow a {\n  color: var(--blue);\n  font-weight: 680;\n}\n.find {\n  display: block;\n  margin: 0;\n  min-width: 0;\n}\n.find fieldset {\n  margin: 0;\n  padding: 19px 24px 14px;\n  min-inline-size: 0;\n  border: 1px solid #ccd7e7;\n  background: linear-gradient(124deg, #f5f9fd 0%, #f0f5f9 74%, #e7effb 100%);\n  border-radius: 14px;\n}\n.find fieldset:focus-within,\n.find.drag fieldset {\n  border-color: var(--blue);\n  box-shadow: 0 0 0 2px #0033a012;\n}\n.prompt {\n  display: flex;\n  align-items: flex-start;\n  gap: 16px;\n  min-width: 0;\n}\n.find textarea {\n  display: block;\n  box-sizing: border-box;\n  flex: 1;\n  min-width: 0;\n  width: 100%;\n  padding: 0;\n  margin: 0;\n  outline: none;\n  resize: vertical;\n  min-height: 68px;\n  max-height: 222px;\n  line-height: 1.55;\n  font: 500 clamp(17px, 1.5vw, 22px) / 1.52 var(--font);\n  color: var(--ink);\n  background: transparent;\n  border: none;\n}\n.find textarea::placeholder {\n  color: #526583;\n  opacity: 1;\n}\n.reference {\n  position: relative;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: 74px;\n  height: 66px;\n  border-radius: 6px;\n  background: white;\n  font-size: 14px;\n  overflow: visible;\n}\n.reference img {\n  width: 100%;\n  height: 100%;\n  border-radius: 6px;\n  object-fit: contain;\n}\n.reference button {\n  display: grid;\n  place-items: center;\n  position: absolute;\n  right: -6px;\n  top: -6px;\n  width: 24px;\n  height: 24px;\n  background: #14233c;\n  color: white;\n  border-radius: 50%;\n}\n.reference button:hover:not(:disabled) {\n  color: white;\n  background: var(--blue);\n}\n.find .actions,\n.find .level,\n.find .samples,\n.find .meta,\n.find .upload,\n.find .submit,\n.outHead,\n.switch button {\n  display: flex;\n  align-items: center;\n}\n.find .actions {\n  gap: 14px;\n  margin: 16px 0 0;\n}\n.find .upload,\n.find #mechanism,\n.find .submit {\n  min-height: 46px;\n  justify-content: center;\n  gap: 9px;\n  border-radius: 7px;\n  font-size: 15px;\n  padding: 0 17px;\n  font-weight: 560;\n  white-space: nowrap;\n}\n.find .upload,\n.find #mechanism {\n  border: 1px solid #cad4e2;\n  background: white;\n  color: var(--ink);\n}\n.find .upload svg {\n  color: var(--blue);\n  width: 20px;\n  height: 20px;\n}\n.find .upload:hover:not(:disabled),\n.find #mechanism:hover {\n  border-color: var(--blue);\n  color: var(--blue);\n}\n.find #mechanism {\n  padding: 0 10px;\n}\n.find .level {\n  gap: 14px;\n  flex: 1;\n  max-width: 410px;\n  margin: 0 2% 0 auto;\n  white-space: nowrap;\n  font-size: 15px;\n}\n.find .level label {\n  font-weight: 550;\n}\n.find .level input {\n  margin: 0;\n  flex: 1;\n  min-width: 66px;\n  width: 100%;\n  height: 36px;\n  accent-color: var(--blue);\n}\n.find .value {\n  min-width: 41px;\n  text-align: right;\n  font: 500 15px var(--mono);\n  color: var(--blue);\n}\n.find .submit,\n.switch .save-picture {\n  color: white;\n  background: var(--blue);\n  padding: 0 24px;\n}\n.find .submit:not(:disabled):hover,\n.switch .save-picture:hover:not(:disabled) {\n  background: var(--df-focus, #0f42b5);\n  color: white;\n}\n.find .meta {\n  justify-content: space-between;\n  margin-top: 10px;\n  gap: 10px;\n  color: var(--muted);\n  font-size: 13px;\n}\n.find .samples {\n  margin-top: 15px;\n  gap: 8px 19px;\n  flex-wrap: wrap;\n  font-size: 14px;\n}\n.find .samples span,\n.find .privacy,\n.collection span {\n  color: var(--muted);\n}\n.find .samples button {\n  color: var(--blue);\n  font-weight: 500;\n  text-align: left;\n  line-height: 1.65;\n}\n.find .samples button:hover {\n  text-decoration: underline;\n  text-underline-offset: 4px;\n}\n.find .privacy {\n  margin: 8px 0 0;\n  font-size: 13px;\n  line-height: 1.6;\n}\n.find .problem,\n.find .run,\n.history {\n  margin-top: 14px;\n  color: #8d3d1d;\n  font-size: 15px;\n}\n.find .run {\n  color: var(--blue);\n}\n.run progress {\n  display: block;\n  width: 100%;\n  height: 7px;\n  margin-top: 9px;\n  accent-color: var(--blue);\n}\n.history {\n  color: var(--ink);\n  border-top: 1px solid var(--rule);\n  padding-top: 14px;\n}\n.history button,\n.outHead button,\n.save-view,\n.switch button {\n  color: var(--blue);\n  font-size: 15px;\n}\n.history .recall {\n  padding: 5px 0;\n  margin-right: 20px;\n  overflow-wrap: anywhere;\n  text-align: left;\n  max-width: 100%;\n}\n.collection {\n  margin: 36px 0 20px;\n}\n.collection span {\n  font-size: 14px;\n}\n.switch .save-picture {\n  border-radius: 6px;\n  font-size: 14px;\n  min-height: 38px;\n  padding: 0 15px;\n}\n.switch .go-home,\n.switch .revise {\n  min-height: 40px;\n}\n.outcome {\n  border-block: 1px solid var(--rule);\n  padding-block: 28px;\n  margin-top: 40px;\n}\n.outHead {\n  justify-content: space-between;\n  gap: 20px;\n}\n.outHead h2 {\n  margin-top: 8px;\n  font-size: clamp(21px, 2vw, 28px);\n}\n.outHead button {\n  white-space: nowrap;\n}\n.outcome .quote {\n  font-size: 16px;\n  overflow-wrap: anywhere;\n  margin: 14px 0 0;\n}\n.reports {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  gap: 4%;\n  margin: 22px 0;\n}\n.reports b {\n  font-weight: 660;\n  color: var(--blue);\n  font-size: 17px;\n}\n.reports p,\n.outcome .limits,\n.pending {\n  margin-top: 8px;\n  font-size: 14px;\n  line-height: 1.7;\n}\n.pending {\n  background: var(--bg);\n  padding: 10px 14px;\n  overflow-wrap: anywhere;\n}\n.outcome .limits {\n  font-size: 13px;\n}\n.save-view {\n  display: inline-block;\n  padding: 10px 0 4px;\n}\n@media (max-width: 1050px) {\n  .find .level {\n    margin-right: 0;\n    gap: 9px;\n  }\n  .find .actions {\n    gap: 10px;\n  }\n  .find .upload,\n  .find #mechanism,\n  .find .submit {\n    padding: 0 12px;\n  }\n}\n@media (max-width: 850px) {\n  :host([variant='site']) .withStudio {\n    align-items: start;\n    gap: 10px;\n    padding: 27px 0 20px;\n  }\n  .find fieldset {\n    padding: 17px;\n  }\n  .find .actions {\n    flex-wrap: wrap;\n    margin-top: 8px;\n  }\n  .find .level {\n    order: -1;\n    flex: 1 1 100%;\n    margin: 0 0 2px;\n    max-width: none;\n    gap: 14px;\n  }\n  .find .submit {\n    margin-left: auto;\n  }\n  .find .samples {\n    row-gap: 2px;\n  }\n  .reports {\n    grid-template-columns: 1fr;\n    gap: 14px;\n  }\n  .reports p {\n    margin-top: 2px;\n  }\n}\n@media (max-width: 570px) {\n  .find fieldset {\n    padding: 14px;\n  }\n  .find .meta {\n    flex-direction: column;\n    align-items: start;\n    gap: 2px;\n    font-size: 12px;\n  }\n  .find .actions {\n    display: grid;\n    grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);\n    gap: 8px;\n  }\n  .find .level,\n  .find .submit {\n    grid-column: 1/-1;\n    width: 100%;\n  }\n  .find .level {\n    font-size: 14px;\n    margin: 0;\n  }\n  .find .upload,\n  .find #mechanism {\n    width: 100%;\n    padding: 0 7px;\n    min-height: 42px;\n    font-size: 14px;\n    min-width: 0;\n  }\n  .find .submit {\n    margin: 3px 0 0;\n  }\n  .find .samples {\n    align-items: start;\n    display: grid;\n    grid-template-columns: auto 1fr;\n    gap: 0 14px;\n    line-height: 1.8;\n    font-size: 13px;\n  }\n  .find .samples span {\n    padding-top: 5px;\n  }\n  .find .samples button {\n    grid-column: 2;\n    padding: 5px 0;\n  }\n  .find .privacy {\n    font-size: 12px;\n  }\n  .collection {\n    margin: 25px 0 14px;\n  }\n  .collection span {\n    font-size: 12px;\n  }\n  .reference {\n    width: 54px;\n    height: 54px;\n  }\n  .find textarea {\n    resize: none;\n    min-height: 80px;\n  }\n  .outcome {\n    padding-block: 19px;\n  }\n  .outHead {\n    align-items: start;\n    flex-direction: column;\n    gap: 10px;\n  }\n  .switch button {\n    font-size: 14px;\n  }\n  .switch .save-picture {\n    padding: 0 11px;\n    font-size: 13px;\n  }\n}\n@media (max-width: 365px) {\n  .collection span {\n    display: none;\n  }\n  .switch:has(.save-picture) {\n    flex-wrap: wrap;\n    gap: 4px;\n  }\n  .switch:has(.save-picture) div {\n    gap: 12px;\n    flex-wrap: wrap;\n  }\n  .switch .go-home {\n    font-size: 13px;\n  }\n}\n\n.readback {\n  font: 14px/1.55 var(--font);\n  color: var(--muted);\n  margin-top: 6px;\n}\n\n/* Only the demand view is dark. Builds keeps its calibrated white product canvas. */\n:host([delivery][asking]) {\n  color-scheme: dark;\n  --panel: #030610;\n  --ink: #edf3fc;\n  --muted: #a4b5cc;\n  --blue: #abcaf2;\n  --rule: #27374b;\n  --bg: #0b1321;\n  --on: #030610;\n  min-height: 100svh;\n}\n:host([delivery]) main:has(.askHero) {\n  width: min(89%, 760px);\n  padding: 18px 0 56px;\n}\n.askHero {\n  text-align: center;\n}\n.askHero canvas {\n  width: 100%;\n  height: clamp(90px, 15vh, 160px);\n  display: block;\n}\n.askHero p {\n  margin: 12px 0 16px;\n  font: 500 13px/1.6 var(--mono);\n  color: var(--blue);\n  letter-spacing: 0.12em;\n}\n.askHero h1 {\n  font-size: clamp(25px, 3.1vw, 44px);\n  font-weight: 620;\n  line-height: 1.38;\n  letter-spacing: -0.035em;\n  text-wrap: balance;\n}\n.askHero + .find {\n  margin-top: 30px;\n}\n.askHero + .find fieldset {\n  border: none;\n  background: none;\n  padding: 0;\n  box-shadow: none;\n}\n.askHero + .find .prompt {\n  border: 1px solid #415775;\n  background: linear-gradient(104deg, #10192a, #0b1220);\n  border-radius: 32px;\n  gap: 15px;\n  align-items: center;\n  min-height: 62px;\n  padding: 8px 10px 8px 22px;\n  color: var(--blue);\n}\n.askHero + .find .prompt:focus-within,\n.askHero + .find.drag .prompt {\n  border-color: #9bc7ff;\n  box-shadow: 0 0 0 3px #427bcb28;\n}\n.askHero + .find textarea {\n  resize: none;\n  min-height: 28px;\n  line-height: 28px;\n  font-weight: 400;\n  font-size: 17px;\n}\n.askHero + .find textarea::placeholder {\n  color: var(--muted);\n}\n.askHero + .find .reference {\n  width: 46px;\n  height: 44px;\n  flex: none;\n}\n.askHero + .find .reference.profile {\n  color: #14233c;\n  font-size: 13px;\n}\n.askHero + .find .voice,\n.askHero + .find .submit {\n  border-radius: 40px;\n  color: #071528;\n  background: #d6e8ff;\n  min-height: 42px;\n}\n.askHero + .find .voice {\n  display: grid;\n  place-items: center;\n  width: 44px;\n  height: 44px;\n  flex: none;\n}\n.askHero + .find .voice[aria-pressed='true'] {\n  color: white;\n  background: #346bc3;\n}\n.askHero + .find .voice:hover,\n.askHero + .find .submit:hover {\n  background: white;\n  color: #081323;\n}\n.askHero + .find .askTools,\n.askHero + .find .askLinks {\n  display: flex;\n  align-items: center;\n  gap: 20px;\n}\n.askHero + .find .askTools {\n  margin: 13px 4px 0;\n}\n.askHero + .find .submit {\n  margin-left: auto;\n  padding: 0 19px;\n}\n.askHero + .find .upload,\n.askHero + .find summary {\n  display: flex;\n  align-items: center;\n  font-size: 14px;\n  color: var(--blue);\n  background: none;\n  padding: 0;\n  min-height: 40px;\n  gap: 7px;\n  cursor: pointer;\n  border: 0;\n}\n.askHero + .find .upload span {\n  display: inline;\n}\n.askHero + .find summary::-webkit-details-marker {\n  display: none;\n}\n.askHero + .find summary:after {\n  content: '';\n  width: 6px;\n  height: 6px;\n  border-bottom: 1px solid;\n  border-right: 1px solid;\n  transform: translateY(-2px) rotate(45deg);\n}\n.askHero + .find [open] summary:after {\n  transform: translateY(2px) rotate(225deg);\n}\n.askHero + .find .tunePanel {\n  margin-top: 16px;\n  padding: 14px 18px;\n  background: #0b1321;\n  border-radius: 12px;\n}\n.askHero + .find .actions {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  margin: 0;\n}\n.askHero + .find #mechanism {\n  background: var(--panel);\n  border: 1px solid #455a75;\n  min-height: 37px;\n}\n.askHero + .find .level {\n  margin-left: auto;\n  max-width: 440px;\n  min-width: min(280px, 100%);\n}\n.askHero + .find .askLinks {\n  justify-content: center;\n  font-size: 14px;\n  color: var(--muted);\n  margin: 15px auto 32px;\n  gap: 0;\n}\n.askHero + .find .askLinks button {\n  min-height: 32px;\n  padding: 0 18px;\n}\n.askHero + .find .askLinks button + button {\n  border-left: 1px solid var(--rule);\n}\n.askHero + .find .samples {\n  display: grid;\n  gap: 0;\n  margin: 0;\n}\n.askHero + .find .samples span {\n  color: var(--blue);\n  font-weight: 600;\n  font-size: 15px;\n  margin-bottom: 7px;\n}\n.askHero + .find .samples button {\n  display: flex;\n  gap: 20px;\n  align-items: center;\n  justify-content: space-between;\n  border-bottom: 1px solid var(--rule);\n  min-height: 57px;\n  color: var(--ink);\n  font-size: 16px;\n  font-weight: 450;\n  padding: 12px 0;\n}\n.askHero + .find .idea svg {\n  width: 17px;\n  color: #71849e;\n}\n.askHero + .find .idea:hover,\n.askHero + .find .idea:hover svg {\n  color: var(--blue);\n  text-decoration: none;\n}\n.askHero + .find .problem {\n  color: #ffd1aa;\n}\n.askHero + .find .privacy {\n  margin-top: 24px;\n  color: #8599b4;\n}\n.askHero + .find .voiceInfo {\n  font-size: 14px;\n  color: #bbcde4;\n  margin: 12px auto;\n  text-align: center;\n}\n.askHero + .find .voiceInfo button {\n  color: var(--blue);\n  text-decoration: underline;\n  padding: 5px 10px;\n}\n.askHero + .find .history button {\n  color: var(--blue);\n}\n:host([delivery]) .toQuote {\n  display: block;\n  border-radius: 24px;\n  background: #0033a0;\n  color: white;\n  margin: 0 0 12px auto;\n  padding: 9px 19px;\n  font-size: 15px;\n}\n@media (max-width: 630px) {\n  :host([delivery]) main:has(.askHero) {\n    width: 90%;\n    padding-top: 10px;\n  }\n  .askHero h1 {\n    font-size: clamp(21px, 6.2vw, 32px);\n  }\n  .askHero p {\n    font-size: 11px;\n    margin: 6px 0 10px;\n  }\n  .askHero + .find {\n    margin-top: 24px;\n  }\n  .askHero + .find .prompt {\n    gap: 9px;\n    padding: 7px 8px 7px 15px;\n    min-height: 56px;\n  }\n  .askHero + .find textarea {\n    font-size: 16px;\n  }\n  .askHero + .find .prompt > svg {\n    display: none;\n  }\n  .askHero + .find .askTools {\n    gap: 14px;\n    margin: 12px 0 0;\n  }\n  .askHero + .find .askTools .upload span {\n    display: none;\n  }\n  .askHero + .find .upload {\n    min-width: 34px;\n  }\n  .askHero + .find .submit {\n    padding: 0 14px;\n    font-size: 14px;\n    width: auto;\n  }\n  .askHero + .find .voice {\n    min-height: 39px;\n    width: 39px;\n    height: 39px;\n  }\n  .askHero + .find .level {\n    margin: 0;\n    gap: 8px;\n    flex: 1 1 100%;\n    font-size: 14px;\n  }\n  .askHero + .find .meta {\n    display: flex;\n    align-items: flex-start;\n    flex-direction: column;\n    font-size: 12px;\n    gap: 4px;\n  }\n  .askHero + .find .askLinks {\n    margin: 15px 0 24px;\n  }\n  .askHero + .find .samples button {\n    font-size: 15px;\n    min-height: 52px;\n  }\n  .askHero + .find .samples span {\n    font-size: 14px;\n  }\n  .askHero + .find .privacy {\n    font-size: 12px;\n  }\n}\n@media (max-width: 355px) {\n  .askHero + .find .askTools {\n    gap: 8px;\n  }\n  .askHero + .find .submit svg {\n    display: none;\n  }\n}\n.askHero canvas {\n  position: static;\n  cursor: default;\n  touch-action: auto;\n  pointer-events: none;\n}\n.askHero + .find .samples {\n  grid-template-columns: minmax(0, 1fr);\n}\n.askHero + .find .samples button {\n  grid-column: 1;\n}\n.askHero + .find .upload {\n  width: auto;\n}\n.askHero + .find .askTools > * {\n  white-space: nowrap;\n}\n@media (max-width: 630px) {\n  .askHero canvas {\n    height: clamp(76px, 23vw, 118px);\n  }\n  .askHero + .find .askTools {\n    gap: 10px;\n  }\n  .askHero + .find .submit {\n    margin: 0 0 0 auto;\n  }\n  .askHero + .find .askTools .upload {\n    padding: 0;\n    min-width: 28px;\n  }\n}\n</style><main></main>";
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
    if(this.site && this.hasAttribute('delivery') && studio){
      this.toggleAttribute('asking',!p);
      delivery(this,p);
    }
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
/* A procedural light field for FluxDemand. Each strand is sampled in screen space.
   Amplitude follows the input envelope while listening. Nothing here draws a product. */
window.SignalField=(()=>{
  let stop=()=>{}, target=0;
  function attach(c,still=false){
    stop();target=0;
    if(!c)return;
    let frame,prev=-100,visible=true,amp=0;
    const ctx=c.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const {sin,cos,PI,pow,exp}=Math;
    const particles=[];
    for(let i=0;i<240;i++){
      const u=(i*.61803399)%1;
      particles.push([u,(sin(i*3.124)+sin(i*12.7))*.2,i%9*.12]);
    }
    function draw(t){
      const width=c.clientWidth,height=c.clientHeight;
      if(!width||!height)return;
      const dpr=Math.min(window.devicePixelRatio||1,still?3:2);
      if(c.width!==Math.round(width*dpr)||c.height!==Math.round(height*dpr)){
        c.width=Math.round(width*dpr);c.height=Math.round(height*dpr);
      }
      ctx.setTransform(c.width/width,0,0,c.height/height,0,0);
      ctx.clearRect(0,0,width,height);
      ctx.globalCompositeOperation='lighter';
      const breath=sin(t*.61)*.07+1, phase=.3*sin(t*.38), drift=cos(t*.43);
      const mid=height*.51, scale=height*breath*(1+amp*.38);
      ctx.save();ctx.translate(0,mid);ctx.scale(1,height/width);ctx.translate(0,-mid);
      const mist=ctx.createRadialGradient(width*.52,mid,0,width*.52,mid,width*.45);
      mist.addColorStop(0,'rgba(32,86,201,.125)');
      mist.addColorStop(.48,'rgba(25,69,179,.06)');
      mist.addColorStop(1,'rgba(21,60,128,0)');
      ctx.fillStyle=mist;ctx.fillRect(0,mid-width/2,width,width);ctx.restore();
      function ink(colors){
        const g=ctx.createLinearGradient(0,0,width,0);
        [[0,'#19388500'],[.14,colors[0]],[.34,colors[1]],[.49,colors[2]],[.64,colors[3]],[.88,colors[4]],[1,'#0b257f00']].forEach(([v,col])=>g.addColorStop(v,col));
        return g;
      }
      const colors=[
        ink(['#214bbe','#258aff','#5790fe','#3765ff','#1746bf']),
        ink(['#1141a0','#2d60ff','#387cff','#4ed5fb','#246ed7']),
        ink(['#2963ba','#97e8ff','#82dfff','#6890ff','#5283e2'])
      ];
      const count=width<500?48:66, steps=width<500?112:164;
      function curve(group,s,u,envelope){
        const f=2*PI*u;
        const x=u-.5;
        if(group===0)return envelope*(.31*sin(1.79*f+2.8+s*1.17+phase)*(.88+.2*cos(PI*s+x*4))+.068*sin(3.4*f-s*2+phase*2)+.018);
        if(group===1)return envelope*(.285*sin(1.68*f-.95-s*1.46-phase*1.5)*(.71+.31*s)+.05*sin(3*f+.9+phase)+.035);
        return envelope*(.23*sin(1.55*f+2.2+1.08*s+phase)+.115*sin(2.49*f-1.14+s+phase*1.8)-.03);
      }
      const env=Array.from({length:steps+1},(_,i)=>{
        const u=i/steps;
        return pow(sin(PI*u),1.69)*(1+.04*drift*cos(7*u)+amp*.28*sin(u*23+t*2.6));
      });
      for(let g=0;g<3;g++){
        ctx.strokeStyle=colors[g];
        for(let j=0;j<=count;j++){
          const a=j/count, s=sin(a*1.57),light=.09+.082*(1+sin(8*a+g))+pow(a,8)*.36;
          ctx.beginPath();
          for(let i=0;i<=steps;i++){
            const u=i/steps;
            const y=mid+scale*curve(g,s,u,env[i]);
            ctx.lineTo(u*width,y);
          }
          ctx.globalAlpha=light*(g===2?.65:1);
          ctx.lineWidth=Math.max(.54,width*.00113);ctx.stroke();
          if(j===count){
            ctx.globalAlpha=.067;ctx.lineWidth=width*.009;ctx.stroke();
            ctx.globalAlpha=.025;ctx.lineWidth=width*.022;ctx.stroke();
          }
        }
      }
      ctx.fillStyle='#89caff';
      for(const [u,v,l] of particles){
        const e=sin(u*PI),y=mid+scale*(v+.06*sin(u*19+t*.57+v*6))*e;
        ctx.globalAlpha=(.18+.25*sin(l*5+u*20+t*.53)**2)*e;
        const size=.44+l*width*.0012;
        ctx.fillRect(u*width,y,size,size);
      }
      ctx.globalAlpha=1;
    }
    function tick(now){
      if(!visible||document.hidden){frame=0;return}
      if(now-prev>=(target||amp>.03?31:54)){
        amp+=(target-amp)*.5;
        draw(now*.001);
        prev=now;
      }
      frame=requestAnimationFrame(tick);
    }
    const redraw=()=>{
      cancelAnimationFrame(frame);
      if(still||reduced.matches)draw(0);
      else tick(performance.now());
    };
    const observer=new ResizeObserver(redraw);
    observer.observe(c);
    const io=new IntersectionObserver(e=>{visible=e[0].isIntersecting;redraw()});
    io.observe(c);
    reduced.addEventListener('change',redraw);
    document.addEventListener('visibilitychange',redraw);
    draw(0);
    stop=()=>{observer.disconnect();io.disconnect();cancelAnimationFrame(frame);
      reduced.removeEventListener('change',redraw);document.removeEventListener('visibilitychange',redraw)};
  }
  return {attach,level:n=>{target=n}};
})();

// The order editor owns the cart. Pass an editable brief only on an explicit action.
function delivery(g, p) {
  const t = g.t,
    $ = g.$;
  const send = (note = '') =>
    g.dispatchEvent(new CustomEvent('df-order-editor', { bubbles: true, detail: note }));
  const button = (cls, title, fn) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.textContent = title;
    b.onclick = fn;
    return b;
  };
  const ask = t('需求助手', 'Design assistant');
  const prepare = t('带入询价单', 'Prepare inquiry');
  const description = (text, level, rev = '') =>
    [text.trim(), t('个性化程度 ', 'Customization ') + level + '%', rev].filter(Boolean).join(' · ');
  if (p) {
    const bar = $('.switch');
    const back = $('.go-home') || bar.querySelector('a');
    if (back) back.textContent = '← ' + ask;
    const note = p.mine
      ? [p.entry.text, p.name, p.brief, p.report.revision.slice(0, 12)].filter(Boolean).join(' · ')
      : g.en
        ? p.english
        : p.name;
    const order = button('toQuote', prepare + ' ↗', () => send(note));
    bar.after(order);
    return;
  }
  $('.collection').remove();
  $('.products').remove();
  $('.fine').remove();
  const intro = $('.intro'),
    form = $('form'),
    text = $('textarea'),
    submit = $('.submit'),
    area = $('.prompt'),
    controls = $('.actions'),
    upload = $('.upload'),
    level = $('#depth');
  document.title = t('选购下单 · 数瀚衍动', 'Design and order · DataFlux Dynamics');
  intro.className = 'askHero';
  intro.innerHTML = `<canvas aria-hidden="true"></canvas><p>FLUXDEMAND　/　${ask}</p><h1>${t('一起来释放创造和畅想吧。', 'What would you love to make?')}</h1>`;
  const svg = (path) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  const sound = svg('<path d="M3 10v4m4-8v12m5-16v20m5-15v10m4-8v6"/>');
  text.rows = 1;
  text.placeholder = t('把脑海里的想法说出来吧。', 'Describe what you have in mind.');
  text.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && e.keyCode !== 229) {
      e.preventDefault();
      form.requestSubmit();
    }
  };
  function resize() {
    text.style.height = 'auto';
    text.style.height = Math.min(155, text.scrollHeight) + 'px';
  }
  text.addEventListener('input', () => {
    resize();
    $('.problem').hidden = true;
  });
  area.insertAdjacentHTML('afterbegin', sound);
  const voice = button('voice', '', () => listen());
  voice.innerHTML = svg(
    '<rect x="8.5" y="2" width="7" height="13" rx="3.5"/><path d="M5 11a7 7 0 0 0 14 0m-7 7v4"/>',
  );
  const label = t('语音输入', 'Voice input');
  voice.setAttribute('aria-label', label);
  voice.title = label;
  const rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (rec) area.append(voice);
  const info = document.createElement('div');
  info.className = 'voiceInfo';
  info.hidden = true;
  info.setAttribute('role', 'status');
  area.after(info);
  let session = null;
  function report(message) {
    info.hidden = !message;
    info.textContent = message;
  }
  function reset() {
    if (session) {
      const old = session;
      session = null;
      old.onend = old.onresult = old.onerror = null;
      old.abort();
    }
    voice.setAttribute('aria-pressed', 'false');
    voice.title = label;
    SignalField.level(0);
  }
  function listen() {
    if (session) {
      session.stop();
      return;
    }
    if (!info.hidden) {
      report('');
      return;
    }
    report(t('语音可能由浏览器的在线服务处理。', 'Your browser may use an online speech service. '));
    info.append(
      button('allowVoice', t('开始说话', 'Start speaking'), () => {
        const original = text.value.trim();
        try {
          const speech = (session = new rec());
          speech.lang = g.en ? 'en-US' : 'zh-CN';
          speech.interimResults = true;
          speech.onresult = (e) => {
            if (session !== speech) return;
            const words = Array.from(e.results, (r) => r[0].transcript).join('');
            text.value = (original + (original ? ' ' : '') + words).slice(0, text.maxLength);
            resize();
          };
          speech.onerror = () => {
            reset();
            report(
              t(
                '无法使用语音，请检查麦克风权限或直接输入。',
                'Voice unavailable. Check microphone access or type instead.',
              ),
            );
          };
          speech.onend = () => {
            if (session === speech) {
              reset();
              report('');
              text.focus();
            }
          };
          speech.start();
          SignalField.level(0.95);
          voice.setAttribute('aria-pressed', 'true');
          voice.title = t('停止', 'Stop');
          report(t('正在听，点击麦克风结束。', 'Listening. Tap the microphone to stop.'));
        } catch {
          reset();
          report(t('此设备无法启动语音输入。', 'Voice is unavailable on this device.'));
        }
      }),
    );
  }
  form.addEventListener(
    'submit',
    () => {
      reset();
      report('');
    },
    true,
  );
  const settings = document.createElement('details');
  settings.className = 'tune';
  upload.setAttribute('aria-label', t('上传图片', 'Add photo'));
  const summary = document.createElement('summary');
  const tuneLabel = () => {
    summary.textContent = t('个性化 ', 'Customize ') + level.value + '%';
  };
  level.addEventListener('input', tuneLabel);
  tuneLabel();
  const tools = document.createElement('div');
  tools.className = 'askTools';
  controls.before(tools);
  tools.append(upload, settings, submit);
  settings.append(summary);
  const tune = document.createElement('div');
  tune.className = 'tunePanel';
  tools.after(tune);
  tune.append(controls, $('.meta'));
  tune.hidden = true;
  settings.ontoggle = () => (tune.hidden = !settings.open);
  const links = document.createElement('div');
  links.className = 'askLinks';
  const quote = button('quote', t('直接询价', 'Request a quote') + ' ↗', () =>
    send(text.value.trim() ? description(text.value, +level.value) : ''),
  );
  const orders = button('existing', t('查看订单', 'My order'), () => send());
  links.append(quote, orders);
  $('.problem').after(links);
  const offers = g.en
    ? [
        'A mint turntable for my figurines, 6 rpm',
        'A small seven-blade fan for my desk',
        'An orange two-wheel rover to carry coffee',
        'A little blue robot that rolls 30 cm',
      ]
    : [
        '让手办在薄荷绿转台上每分钟转 6 圈',
        '给画桌添一台小巧的七叶风扇',
        '一辆帮我送咖啡的橙色双轮小车',
        '让蓝色桌宠向前走 30 厘米',
      ];
  const list = $('.samples');
  list.innerHTML = `<span>${t('从一个灵感开始', 'Start with an idea')}</span>`;
  for (const idea of offers) {
    const b = button('idea', idea, () => {
      reset();
      report('');
      text.value = idea;
      $('#mechanism').value = 'auto';
      $('.problem').hidden = true;
      resize();
      text.focus();
      text.scrollIntoView({ block: 'center' });
    });
    b.insertAdjacentHTML('beforeend', sound);
    list.append(b);
  }
  $('.privacy').textContent = t(
    '图片在本机分析。设计仅在当前标签页保留。加入订单后，需求文字会保存在本机。',
    'Photos are analyzed locally. Designs stay in this tab. Adding an item saves its brief on this device.',
  );
  const previous = g.cancelDesign;
  g.cancelDesign = () => {
    reset();
    SignalField.attach(null);
    previous?.();
  };
  SignalField.attach($('canvas'));
  resize();
}

customElements.define('df-gallery',Gallery)
})();
