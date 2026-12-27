/* DataFlux Builds. Read-only indexed meshes in the CAD frame (X,Y,Z), millimetres.
 * The draw buffer contains no native parts, feature histories or production files. */
(() => {
  'use strict';
  const loaded=new Map(),pending=new Map();
  window.DFModel=m=>{const job=pending.get(m.revision);if(job)job(m)};
  function fetchModel(url,product){
    const key=product.revision;
    if(loaded.has(key))return loaded.get(key);
    const task=new Promise((ok,no)=>{
      const script=document.createElement('script');
      pending.set(key,ok);
      script.onload=()=>{no(Error('revision'));script.remove()};
      script.onerror=()=>{no(Error('loading'));script.remove()};
      script.src=url;document.head.append(script);
    }).finally(()=>pending.delete(key)).then(async m=>{
      if(m.parts.length!==product.parts||m.axes!==product.copies||!m.trace.length)throw Error('incomplete model');
      const raw=atob(m.data),bytes=new Uint8Array(raw.length);
      for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i);
      const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      const data=await new Response(stream).arrayBuffer();
      const dv=new DataView(data);
      const points=new Int16Array(m.parts.reduce((n,p)=>n+p[0]*3,0)),triangles=new Uint32Array(m.parts.reduce((n,p)=>n+p[1],0));
      let off=0,k=0,j=0;
      const parts=m.parts.map(([n,len,group,stage,shift,hex,metal,rough,lit],index)=>{
        const values=new Int16Array(data,off,n*3);
        off+=n*6;points.set(values,k);
        const start=j*4;
        const lo=[Infinity,Infinity,Infinity],hi=lo.map(()=>-Infinity);
        for(let l=0;l<values.length;l++){const d=l%3,v=values[l]/100;lo[d]=Math.min(lo[d],v);hi[d]=Math.max(hi[d],v)}
        let prev=0;
        for(let i=0;i<len;i++){
          if(n<=65535){prev=(prev+dv.getUint16(off,true))&65535;off+=2}
          else{prev=(prev+dv.getUint32(off,true))>>>0;off+=4}
          if(prev>=n)throw Error('mesh index');
          triangles[j++]=prev+k/3;
        }
        k+=n*3;
        const rgb=hex.match(/../g).map(i=>parseInt(i,16)/255);
        return {index,group,shift,stage,start,len,lo,hi,rgb,metal,rough,lit};
      });
      if(off!==data.byteLength)throw Error('mesh payload');
      return {...m,parts,points,triangles,data:undefined}
    }).catch(e=>{loaded.delete(key);throw e});
    loaded.set(key,task);
    return task
  }
  const vert=`#version 300 es
  layout(location=0) in vec3 coord;
  uniform mat4 pose,cam;
  uniform vec3 delta;
  out vec3 pos;
  void main() {
    pos=(pose*vec4(coord*.01,1.)).xyz+delta;
    gl_Position=cam*vec4(pos,1.);
  }`;
  const frag=`#version 300 es
  precision highp float;
  in vec3 pos;
  out vec4 color;
  uniform vec3 rgb,eye;
  uniform vec4 style;
  void main(){
    if(style.w>0.5){color=vec4(rgb,1.);return;}
    vec3 N=normalize(cross(dFdx(pos),dFdy(pos)));
    vec3 A=normalize(vec3(-.6,-.48,.84)),B=normalize(vec3(.76,-.35,.52));
    float diff=.61+.31*max(dot(A,N),0.)+.18*max(dot(B,N),0.)+.11*N.z;
    float metal=style.x, rough=style.y;
    float edge=pow(1.-max(dot(eye,N),0.),3.);
    float spec=pow(max(dot(normalize(A+eye),N),0.),mix(84.,12.,rough))*.4
      +pow(max(dot(normalize(B+eye),N),0.),mix(69.,9.,rough))*.3;
    float rim=pow(max(dot(N,normalize(vec3(.16,.68,.78))),0.),5.);
    vec3 c=rgb*(diff+.18*style.z)+mix(vec3(1.),rgb,.5*metal)*spec*(.53+.51*metal)
      +vec3(.1,.13,.17)*edge+vec3(.17,.21,.24)*rim;
    color=vec4(c,1.);
  }`;
  const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  function product(a,b){return b.map((v,i)=>{let k=i%4,j=i-k;return a[k]*b[j]+a[k+4]*b[j+1]+a[k+8]*b[j+2]+a[k+12]*b[j+3]})}
  function poses(M,frame){
    const out=[I];
    for(const [parent,ch,ratio,p,[x,y,z]] of M.stages){
      const angle=frame[1+ch]*ratio,c=Math.cos(angle),s=Math.sin(angle),u=1-c;
      const r=[c+u*x*x,u*x*y+s*z,u*x*z-s*y,0, u*x*y-s*z,c+u*y*y,u*y*z+s*x,0, u*x*z+s*y,u*y*z-s*x,c+u*z*z,0,0,0,0,1];
      for(let i=0;i<3;i++)r[i+12]=p[i]-p[0]*r[i]-p[1]*r[i+4]-p[2]*r[i+8];
      out.push(product(out[parent],r))
    }return out
  }
  function sample(M,time){
    const t=M.trace;
    let l=0,h=t.length-1;
    while(l+1<h){let m=(l+h)>>1;if(t[m][0]<time)l=m;else h=m}
    const f=Math.max(0,Math.min(1,(time-t[l][0])/(t[h][0]-t[l][0])));
    return t[l].map((n,i)=>n+(t[h][i]-n)*f)
  }
  function attach(canvas,M,pick){
    const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,preserveDrawingBuffer:true});
    if(!gl)throw Error('WebGL 2');
    const program=gl.createProgram();
    for(const [type,body] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
      const s=gl.createShader(type);gl.shaderSource(s,body);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program,s);gl.deleteShader(s)
    }
    gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.disable(gl.DITHER);
    const u=Object.fromEntries(['cam','pose','rgb','eye','style','delta'].map(k=>[k,gl.getUniformLocation(program,k)]));
    const buffers=[gl.ARRAY_BUFFER,gl.ELEMENT_ARRAY_BUFFER].map((to,i)=>{
      const b=gl.createBuffer();gl.bindBuffer(to,b);gl.bufferData(to,i?M.triangles:M.points,gl.STATIC_DRAW);return b
    });
    gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,false,0,0);
    const defaults={az:.54,el:.26,zoom:1};
    const state={...defaults,split:0,skin:true,selected:-1,group:'',solo:false,time:0};
    let dead=false,raf=0;
    function draw(picking=false){
      if(dead)return;
      const d=Math.min(devicePixelRatio,1.65),w=Math.round(canvas.clientWidth*d),h=Math.round(canvas.clientHeight*d);
      if(!w||!h)return;
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
      gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      const S=state,sa=Math.sin(S.az),ca=Math.cos(S.az),se=Math.sin(S.el),ce=Math.cos(S.el);
      const eye=[sa*ce,-ca*ce,se],right=[ca,sa,0],up=[-sa*se,ca*se,ce];
      const frame=sample(M,S.time),t=poses(M,frame);
      const visible=[];
      let lx=Infinity,hx=-Infinity,ly=Infinity,hy=-Infinity;
      for(const p of M.parts){
        const selected=S.selected>=0?p.index===S.selected:p.group===S.group;
        if(S.solo&&!selected)continue;
        if(!S.skin&&!selected&&['case','hood','visor','pod','grille','guard','detail','deck'].includes(p.group))continue;
        const shift=p.shift.map(x=>x*S.split);
        visible.push({p,selected,shift});
        for(let k=0;k<8;k++){
          const point=[0,1,2].map(i=>((k&(1<<i))?p.hi[i]:p.lo[i])+shift[i]);
          const x=dot(point,right),y=dot(point,up);
          lx=Math.min(lx,x);hx=Math.max(hx,x);ly=Math.min(ly,y);hy=Math.max(hy,y)
        }
      }
      if(!visible.length)return;
      const z=S.zoom*Math.min(w/(hx-lx+.1),h/(hy-ly+.1))*(S.solo?.74:.82);
      const view=[0,1,2].flatMap(i=>[right[i]*z*2/w,up[i]*z*2/h,-eye[i]*.002,0]).concat([-(lx+hx)*z/w,-(ly+hy)*z/h,0,1]);
      gl.uniform3fv(u.eye,eye);gl.uniformMatrix4fv(u.cam,false,view);
      for(const {p,selected,shift} of visible){
        let rgb=p.rgb;
        if(picking)rgb=[((p.index+1)&255)/255,((p.index+1)>>8)/255,0];
        else if(!S.solo){
          if(selected)rgb=[.05,.35,.94];
          else if(S.selected>=0||S.group)rgb=p.rgb.map(x=>x*.45+.46)
        }
        gl.uniform3fv(u.rgb,rgb);gl.uniformMatrix4fv(u.pose,false,t[p.stage]);
        gl.uniform3fv(u.delta,shift);
        gl.uniform4f(u.style,p.metal,p.rough,+p.lit,+picking);
        gl.drawElements(gl.TRIANGLES,p.len,gl.UNSIGNED_INT,p.start)
      }
      canvas.dataset.loaded=String(visible.length);
      canvas.dataset.angle=frame[1].toFixed(4);
    }
    const request=()=>{if(!raf&&!dead)raf=requestAnimationFrame(()=>{raf=0;draw()})};
    const obs=new ResizeObserver(request);obs.observe(canvas);
    const fingers=new Map();let start=null,span=0;
    const zoom=f=>{state.zoom=Math.min(5,Math.max(.5,state.zoom*f));request()};
    const dist=()=>{const [a,b]=[...fingers.values()];return Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))};
    canvas.onpointerdown=e=>{
      canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);
      start=fingers.size===1?[e.clientX,e.clientY,state.az,state.el]:null;
      if(fingers.size===2)span=dist()
    };
    canvas.onpointermove=e=>{
      if(!fingers.has(e.pointerId))return;
      fingers.set(e.pointerId,[e.clientX,e.clientY]);
      if(fingers.size===2){const n=dist();zoom(n/span);span=n}
      else if(start){state.az=start[2]-(e.clientX-start[0])*.009;state.el=Math.min(1.5,Math.max(-1.5,start[3]+(e.clientY-start[1])*.009));request()}
    };
    canvas.onpointerup=e=>{
      if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<4){
        const r=canvas.getBoundingClientRect(),buf=new Uint8Array(4);
        draw(true);gl.readPixels(Math.floor((e.clientX-r.left)/r.width*canvas.width),Math.floor((r.bottom-e.clientY)/r.height*canvas.height),1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf);
        const id=buf[0]+256*buf[1]-1;
        pick(id>=0&&id<M.parts.length?id:-1);draw();
      }
      fingers.delete(e.pointerId);start=null
    };
    canvas.onpointercancel=e=>{fingers.delete(e.pointerId);start=null};
    canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015))};
    canvas.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(e.key))return;
      e.preventDefault();
      if(e.key==='+'||e.key==='-')zoom(e.key==='+'?1.15:1/1.15);
      else if(['ArrowLeft','ArrowRight'].includes(e.key))state.az+=e.key==='ArrowLeft'?-.13:.13;
      else state.el=Math.min(1.5,Math.max(-1.5,state.el+(e.key==='ArrowUp'?.13:-.13)));
      request()
    };
    draw();
    return {state,draw,request,zoom,reset(){Object.assign(state,defaults);request()},
      destroy(){dead=true;obs.disconnect();cancelAnimationFrame(raf);buffers.forEach(b=>gl.deleteBuffer(b));gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext()}
    }
  }
  window.DFRenderer={fetchModel,attach,sample}
})();
