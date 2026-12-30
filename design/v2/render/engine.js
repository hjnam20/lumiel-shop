(() => {
const cv=document.getElementById('v'); cv.width=cv.height=4;
const gl=cv.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
window.gl=gl; gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_float_blend');
const VS='#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}';
function prog(fs){ const p=gl.createProgram(); for(const [t,s] of [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,fs]]){ const o=gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o); if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p,o);} gl.linkProgram(p); if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error('link '+gl.getProgramInfoLog(p)); return p; }
function target(w,h,n){ const fb=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,fb); const tx=[]; for(let i=0;i<n;i++){ const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,w,h); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0); tx.push(t);} gl.drawBuffers(tx.map((_,i)=>gl.COLOR_ATTACHMENT0+i)); if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw new Error('fb'); return {fb,tx}; }
const tick=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=r;c.port2.postMessage(0);});
// probe: from a point inside the body, walk along D until the surface; returns [{p,n}]
const probeCache={}, progs=new Map();
window.probe=(bodyName,rays)=>{ const N=rays.length; const key=bodyName; const p=probeCache[key]||(probeCache[key]=prog(`#version 300 es
precision highp float;precision highp int;${GLSL_COMMON}
uniform vec3 uO[256],uD[256]; layout(location=0) out vec4 a; layout(location=1) out vec4 b;
void main(){ int i=int(gl_FragCoord.x); vec3 o=uO[i],d=uD[i]; float t=0.; for(int k=0;k<400;k++){ float s=${bodyName}(o+d*t); if(s>-.0008) break; t+=max(-s*.6,.0008);} vec3 p=o+d*t; vec2 e=vec2(.05,0); vec3 n=normalize(vec3(${bodyName}(p+e.xyy)-${bodyName}(p-e.xyy),${bodyName}(p+e.yxy)-${bodyName}(p-e.yxy),${bodyName}(p+e.yyx)-${bodyName}(p-e.yyx))); a=vec4(p,t); b=vec4(n,0); }`));
  const T=target(256,1,2); gl.viewport(0,0,256,1); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); gl.useProgram(p);
  const O=new Float32Array(768),D=new Float32Array(768); rays.forEach((r,i)=>{O.set(r.o,i*3);D.set(norm(r.d),i*3);});
  gl.uniform3fv(gl.getUniformLocation(p,'uO'),O); gl.uniform3fv(gl.getUniformLocation(p,'uD'),D); gl.drawArrays(gl.TRIANGLES,0,3);
  const A=new Float32Array(1024),B=new Float32Array(1024); gl.readBuffer(gl.COLOR_ATTACHMENT0); gl.readPixels(0,0,256,1,gl.RGBA,gl.FLOAT,A); gl.readBuffer(gl.COLOR_ATTACHMENT1); gl.readPixels(0,0,256,1,gl.RGBA,gl.FLOAT,B);
  gl.deleteFramebuffer(T.fb); T.tx.forEach(t=>gl.deleteTexture(t));
  return rays.map((_,i)=>({p:[A[i*4],A[i*4+1],A[i*4+2]],n:[B[i*4],B[i*4+1],B[i*4+2]]})); };
window.status='idle'; window.log=[]; window.queue=async list=>{ for(const [n,o] of list){ try{ log.push(await render(n,o)); const bx={}; log.flat().forEach(l=>{ if(l.box) bx[l.name]={box:l.box,of:l.of}; }); await fetch('/save?name=boxes_b.json',{method:'POST',body:JSON.stringify(bx)}); }catch(x){ log.push(n+' '+String(x).slice(0,300)); } } window.status='queue finished'; };
let lock=Promise.resolve(); window.render=(name,o={})=>{ const p=lock.then(()=>render1(name,o)); lock=p.catch(()=>{}); return p; };
const render1=async(name,o={})=>{
  const S=SCENES[name](o); Object.assign(S,o); const w=o.w||S.w,h=o.h||S.h,spp=o.spp||64,t0=performance.now();
  const sph=S.sph||[],gem=S.gem||[],pl=S.planes||[];
  const def=`#version 300 es
precision highp float;precision highp int;
${S.body?'#define HAS_BODY':''}
${S.back?'#define HAS_BACK':''}
#define NSPH ${sph.length}
#define SPHMAT ${S.sphMat||4}
#define NGEM ${gem.length}
#define NPL ${Math.max(1,pl.length)}
#define GEMB ${(S.gemBound||1.12).toFixed(3)}
#define MAXB ${S.maxb||7}
#define MAXSTEP ${S.steps||120}
#define TMAX ${(S.tmax||200).toFixed(1)}
#define JSTEP ${(S.jstep||.85).toFixed(3)}
#define BEPS ${(S.body?.009:.0035).toFixed(4)}
#define METR ${(S.metr||.055).toFixed(4)}
uniform vec3 uSkin,uLip;
${GLSL_COMMON}
${S.fns||""}
float jewel(vec3 p){ ${S.jewel||'return 1e9;'} }
${S.body?`float body(vec3 p){ return ${S.body}(p); }
void dummy(){}
vec3 bodyColor(vec3 p,inout float f0,inout float ro){ vec3 c=uSkin; ${S.bodyCol||''} return c; }`:'vec3 bodyColor(vec3 p,inout float a,inout float b){return vec3(1);}'}
${S.back?`float back(vec3 p){ ${S.back} }`:''}
`;
  window.status=name+' compiling'; const key=def+GLSL_TRACE; const tc=performance.now(); let p=progs.get(key); if(!p){ if(progs.size>3){ const [k,v]=progs.entries().next().value; gl.deleteProgram(v); progs.delete(k); } p=prog(key); progs.set(key,p); } window.compileMs=performance.now()-tc; const u=n=>gl.getUniformLocation(p,n);
  const T=target(w,h,3); gl.viewport(0,0,w,h); gl.disable(gl.SCISSOR_TEST); gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(p); gl.uniform2f(u('uRes'),w,h); gl.uniform3fv(u('uCam'),S.cam); gl.uniform3fv(u('uTgt'),S.tgt); gl.uniform1f(u('uFov'),S.fov); gl.uniform1f(u('uLens'),S.lens||0); gl.uniform1f(u('uFocus'),S.focus||10); gl.uniform2fv(u('uShift'),S.shift||[0,0]);
  gl.uniform1f(u('uRoll'),S.roll||0); gl.uniform1i(u('uMode'),S.mode||0); gl.uniform3fv(u('uMetal'),METAL[S.metal||'gold']); gl.uniform3fv(u('uBack'),lin(S.bg||'#d9cdd0')); gl.uniform3fv(u('uSkin'),lin(S.skin||'#e9c6ad')); gl.uniform3fv(u('uLip'),lin(S.lip||'#c07a70'));
  gl.uniform3fv(u('uKeyDir'),S.key||[-.62,.62,.62]); gl.uniform1f(u('uKeyI'),S.keyI??5); gl.uniform1f(u('uFillI'),S.fillI??2.6); gl.uniform1f(u('uBaseI'),S.baseI??.62);
  if(sph.length) gl.uniform4fv(u('uSph'),new Float32Array(sph.flat()));
  if(gem.length){ gl.uniform3fv(u('uGemP'),new Float32Array(gem.map(g=>g.p).flat())); gl.uniformMatrix3fv(u('uGemR'),false,new Float32Array(gem.map(g=>[...g.X,...g.Y,...g.Z]).flat())); gl.uniform1fv(u('uGemS'),new Float32Array(gem.map(g=>g.s))); gl.uniform4fv(u('uPl'),new Float32Array(pl.flat())); }
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE); gl.enable(gl.SCISSOR_TEST);
  const c=S.cropf?[S.cropf[0]*w,S.cropf[1]*h,S.cropf[2]*w,S.cropf[3]*h]:[0,0,w,h],tile=o.tile||256; const cx=Math.max(0,c[0]|0),cy=Math.max(0,c[1]|0),cw=Math.min(w-cx,c[2]|0),ch=Math.min(h-cy,c[3]|0);
  for(let f=0;f<spp;f++){ gl.uniform1i(u('uFrame'),f+1); for(let y=cy;y<cy+ch;y+=tile) for(let x=cx;x<cx+cw;x+=tile){ gl.scissor(x,y,Math.min(tile,cx+cw-x),Math.min(tile,cy+ch-y)); gl.drawArrays(gl.TRIANGLES,0,3); gl.flush(); }
    if(f%2===1||f===0){ const q=new Uint8Array(4); const s=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0); gl.flush(); while(gl.clientWaitSync(s,0,0)===gl.TIMEOUT_EXPIRED) await tick(); gl.deleteSync(s); } window.status=`${name} ${f+1}/${spp} ${((performance.now()-t0)/1000).toFixed(0)}s`; if(window.abort){window.abort=0;break;} }
  gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST);
  const B=[0,1,2].map(i=>{ const a=new Float32Array(w*h*4); gl.readBuffer(gl.COLOR_ATTACHMENT0+i); gl.readPixels(0,0,w,h,gl.RGBA,gl.FLOAT,a); return a; });
  gl.deleteFramebuffer(T.fb); T.tx.forEach(t=>gl.deleteTexture(t));
  for(const a of B) for(let i=0;i<a.length;i++) a[i]/=spp;
  const out=(S.mode===1)?layer(B,w,h,S):beauty(B,w,h,S);
  const nm=o.name||name; const r=o.split?[await save(out,w,h,nm+'_L',S,{...o,side:'L'}),await save(out,w,h,nm+'_R',S,{...o,side:'R'})]:await save(out,w,h,nm,S,o); window.status='done '+(o.name||name)+' '+((performance.now()-t0)/1000).toFixed(1)+'s'; return r; };
const tone=(x,k)=>{ x*=k; const a=.72; return x<a?x:a+(1-a)*Math.tanh((x-a)/(1-a)); };
const enc=x=>{ x=Math.min(1,Math.max(0,x)); return 255*(x<=.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-.055); };
function beauty(B,w,h,S){ // edge-aware a-trous on diffuse surfaces only
  let [C,N,A]=B; const it=S.dn??4; const dif=new Float32Array(w*h); let src=new Float32Array(w*h*3);
  for(let i=0;i<w*h;i++){ dif[i]=N[i*4+3]; for(let k=0;k<3;k++) src[i*3+k]=C[i*4+k]/Math.max(A[i*4+k],.02); }
  const K=[.375,.25,.0625];
  { const L=i=>src[i*3]+src[i*3+1]+src[i*3+2],cp=new Float32Array(src); for(let y=1;y<h-1;y++) for(let x=1;x<w-1;x++){ const i=y*w+x; if(dif[i]<.97) continue; const v=[]; for(let dy=-1;dy<2;dy++) for(let dx=-1;dx<2;dx++) if(dx||dy){ const j=i+dy*w+dx; if(dif[j]>=.97) v.push([L(j),j]); } if(v.length<5) continue; v.sort((a,b)=>a[0]-b[0]); const l=L(i); if(l<v[1][0]||l>v[v.length-2][0]){ const m=v[v.length>>1][1]; for(let k=0;k<3;k++) cp[i*3+k]=src[m*3+k]; } } src=cp; }
  for(let s=0;s<it;s++){ const st=1<<s,dst=new Float32Array(src); const sc=(S.dnc||.5)/(1<<s);
    for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const i=y*w+x; if(dif[i]<.97) continue; let r=0,g=0,b=0,W=0; const n0=N[i*4],n1=N[i*4+1],n2=N[i*4+2],d0=A[i*4+3],l0=src[i*3]+src[i*3+1]+src[i*3+2],a0=A[i*4],a1=A[i*4+1];
      for(let dy=-2;dy<=2;dy++){ const yy=y+dy*st; if(yy<0||yy>=h) continue; for(let dx=-2;dx<=2;dx++){ const xx=x+dx*st; if(xx<0||xx>=w) continue; const j=yy*w+xx; if(dif[j]<.97) continue;
        const e=Math.abs(N[j*4]-n0)+Math.abs(N[j*4+1]-n1)+Math.abs(N[j*4+2]-n2),z=Math.abs(A[j*4+3]-d0),a=Math.abs(A[j*4]-a0)+Math.abs(A[j*4+1]-a1),l=Math.abs(src[j*3]+src[j*3+1]+src[j*3+2]-l0);
        const wt=K[Math.abs(dx)]*K[Math.abs(dy)]*Math.exp(-e*(S.dnn||14)-z*(S.dnz||.8)-a*20-l/(sc*(.25+l0))); r+=src[j*3]*wt; g+=src[j*3+1]*wt; b+=src[j*3+2]*wt; W+=wt; } }
      dst[i*3]=r/W; dst[i*3+1]=g/W; dst[i*3+2]=b/W; } src=dst; }
  const o=new Uint8ClampedArray(w*h*4),ex=S.exp||1; for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const i=y*w+x,j=((h-1-y)*w+x)*4; for(let k=0;k<3;k++) o[j+k]=enc(tone(src[i*3+k]*Math.max(A[i*4+k],.02),ex))+(Math.random()-.5)*.9; o[j+3]=S.alpha?255*C[i*4+3]:255; } return o; }
function layer(B,w,h,S){ const [C,M]=B; const sh=new Float32Array(w*h); for(let i=0;i<w*h;i++) sh[i]=M[i*4+1]>1e-4?Math.min(1,M[i*4]/M[i*4+1]):0;
  let a=sh; for(let s=0;s<3;s++){ const st=1<<s,b=new Float32Array(w*h); for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const i=y*w+x; if(M[i*4+1]<1e-4) continue; let v=0,W=0; for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){ const xx=x+dx*st,yy=y+dy*st; if(xx<0||yy<0||xx>=w||yy>=h) continue; const j=yy*w+xx; if(M[j*4+1]<1e-4) continue; const q=(dx?1:2)*(dy?1:2)*Math.exp(-Math.abs(a[j]-a[i])*3); v+=a[j]*q; W+=q; } b[i]=v/W; } a=b; }
  const o=new Uint8ClampedArray(w*h*4),ex=S.exp||1,ks=S.shadow??.85; for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const i=y*w+x,j=((h-1-y)*w+x)*4,cv=C[i*4+3]; let s=a[i]*ks; s=s<.012?0:s; const al=cv+(1-cv)*s; if(al<=0) continue; const tint=[.20,.09,.06]; for(let k=0;k<3;k++){ const c=cv>0?enc(tone(C[i*4+k]/cv,ex)):0; o[j+k]=(cv*c+(al-cv)*tint[k]*255*.6)/al; } o[j+3]=255*al; } return o; }
async function save(px,w,h,name,S,o){ let x0=0,y0=0,x1=w,y1=h;
  if(S.mode===1){ x0=w;y0=h;x1=0;y1=0; const L=o.side==='L'?[0,w/2]:o.side==='R'?[w/2,w]:[0,w]; for(let y=0;y<h;y++) for(let x=L[0];x<L[1];x++) if(px[(y*w+x)*4+3]>2){ if(x<x0)x0=x; if(x>=x1)x1=x+1; if(y<y0)y0=y; if(y>=y1)y1=y+1; } if(x1<=x0) return 'empty '+name; }
  const im=new ImageData(px,w,h),c=document.createElement('canvas'); c.width=x1-x0;c.height=y1-y0; c.getContext('2d').putImageData(im,-x0,-y0);
  window.last={px,w,h};
  const b=await new Promise(r=>c.toBlob(r,'image/webp',o.q||S.q||.9)); await fetch('/save?name='+name+'.webp',{method:'POST',body:b}); return {name,box:[x0,y0,x1-x0,y1-y0],of:[w,h],kb:Math.round(b.size/1024)}; }
})();

// final clean-up on saved images: remove isolated dark/bright pixels, then a gentle edge-preserving smooth
window.clean=async(name,o={})=>{ const im=await createImageBitmap(await (await fetch('/out/'+name+'.webp')).blob(),{premultiplyAlpha:'none'}); const w=im.width,h=im.height,c=new OffscreenCanvas(w,h),g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(im,0,0); const D=g.getImageData(0,0,w,h),s=D.data; const L=i=>s[i]*.3+s[i+1]*.59+s[i+2]*.11;
  const r1=new Uint8ClampedArray(s); if(!o.alpha) for(let y=1;y<h-1;y++) for(let x=1;x<w-1;x++){ const i=(y*w+x)*4; const v=[]; for(let a=-1;a<2;a++) for(let b=-1;b<2;b++) if(a||b) v.push([L(i+(a*w+b)*4),i+(a*w+b)*4]); v.sort((p,q)=>p[0]-q[0]); const l=L(i); if(l<v[1][0]-5||l>v[6][0]+(o.hot??14)){ const m=v[l<v[1][0]?3:4][1]; for(let k=0;k<3;k++) r1[i+k]=s[m+k]; } }
  s.set(r1); const R=o.r??2,sg=o.s??11; if(sg>0){ const out=new Uint8ClampedArray(s); const W=new Float32Array(1024); for(let i=0;i<1024;i++) W[i]=Math.exp(-i*i/(2*sg*sg)); for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const i=(y*w+x)*4; if(s[i+3]<250) continue; let a=0,b=0,c2=0,t=0; for(let dy=-R;dy<=R;dy++){ const yy=y+dy; if(yy<0||yy>=h) continue; for(let dx=-R;dx<=R;dx++){ const xx=x+dx; if(xx<0||xx>=w) continue; const j=(yy*w+xx)*4; if(s[j+3]<250) continue; const d=Math.abs(s[j]-s[i])+Math.abs(s[j+1]-s[i+1])+Math.abs(s[j+2]-s[i+2]); const q=W[d]*(1-(dx*dx+dy*dy)/((R+1)*(R+1)*2.2)); a+=s[j]*q; b+=s[j+1]*q; c2+=s[j+2]*q; t+=q; } } out[i]=a/t; out[i+1]=b/t; out[i+2]=c2/t; } s.set(out); }
  g.putImageData(D,0,0); const b=await c.convertToBlob({type:'image/webp',quality:o.q||.9}); await fetch('/save?name='+(o.as||name)+'.webp',{method:'POST',body:b}); return name+' '+w+'x'+h+' '+Math.round(b.size/1024)+'kb'; };
