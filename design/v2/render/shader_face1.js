window.GLSL_COMMON = `
#define PI 3.14159265359
uint sd;
float rnd(){ sd=sd*747796405u+2891336453u; uint w=((sd>>((sd>>28u)+4u))^sd)*277803737u; w=(w>>22u)^w; return float(w)*(1.0/4294967296.0); }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
float ell(vec3 p,vec3 r){ float k0=length(p/r),k1=length(p/(r*r)); return k0<1e-4?-min(r.x,min(r.y,r.z)):k0*(k0-1.)/k1; }
float cap(vec3 p,vec3 a,vec3 b,float r){ vec3 q=p-a,c=b-a; float h=clamp(dot(q,c)/dot(c,c),0.,1.); return length(q-c*h)-r; }
float cone(vec3 p,vec3 a,vec3 b,float r1,float r2){
  vec3 ba=b-a; float l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il2=1./l2; vec3 pa=p-a; float y=dot(pa,ba),z=y-l2; vec3 xx=pa*l2-ba*y; float x2=dot(xx,xx),y2=y*y*l2,z2=z*z*l2;
  float k=sign(rr)*rr*rr*x2; if(sign(z)*a2*z2>k) return sqrt(x2+z2)*il2-r2; if(sign(y)*a2*y2<k) return sqrt(x2+y2)*il2-r1; return (sqrt(x2*a2*il2)+y*rr)*il2-r1; }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
float bust(vec3 p){
  vec3 q=vec3(abs(p.x),p.yz);
  float d=ell(p-vec3(0,8.6,-1.4),vec3(6.9,9.2,8.8));
  d=smin(d,ell(p-vec3(0,1.9,1.6),vec3(5.25,6.9,6.4)),2.6);
  d=smin(d,cone(q,vec3(4.15,.1,-.5),vec3(.75,-4.15,5.35),1.15,1.12),2.8);
  d=smin(d,length(p-vec3(0,-4.25,5.85))-1.18,1.9);
  d=smin(d,length(q-vec3(3.5,3.6,4.8))-1.75,2.8);
  d=smin(d,ell(p-vec3(0,-1.0,6.95),vec3(2.4,2.5,1.65)),1.7);
  d=smin(d,cone(p,vec3(0,7.2,7.5),vec3(0,2.75,9.6),.52,.62),1.2);
  d=smin(d,length(q-vec3(.66,2.4,8.6))-.42,.7);
  float ul=ell(vec3(q.x-.50,p.y+.72+q.x*.13,p.z-8.42),vec3(1.22,.43,.62));
  float ll=ell(p-vec3(0,-1.82,8.32),vec3(1.38,.60,.74));
  d=smin(d,ul,.5); d=smin(d,ll,.5);
  d=smax(d,-ell(p-vec3(0,-1.20+.05*cos(p.x*2.2),9.05),vec3(1.38,.06,.5)),.34);
  d=smin(d,cone(p,vec3(0,0,-3.1),vec3(0,-16.,-3.7),4.05,4.55),2.6);
  vec3 qs=vec3(sqrt(p.x*p.x+1.1),p.yz);
  d=smin(d,cap(qs,vec3(4.4,-1.5,-3.1),vec3(1.5,-16.2,.35),.42),2.6);
  d=smin(d,cone(q,vec3(1.8,-11.6,-5.2),vec3(15.,-19.2,-5.2),2.5,2.5),4.4);
  d=smin(d,ell(p-vec3(0,-29.4,-4.4),vec3(17.,14.,8.9)),3.6);
  d=smin(d,length(q-vec3(16.4,-21.6,-4.9))-4.2,4.8);
  float cl=cone(qs,vec3(2.1,-17.2,.45),vec3(8.4,-16.7,.35),.52,.30);
  cl=smin(cl,cone(qs,vec3(8.4,-16.7,.35),vec3(15.,-17.6,-3.6),.30,.30),1.6);
  d=smin(d,cl,2.5);
  d=smin(d,length(q-vec3(9.2,-19.3,-3.3))-2.8,3.4);
  d=smax(d,-(length(p-vec3(0,-16.1,2.75))-.9),2.2);
  vec3 e=q-vec3(6.55,4.3,-1.5); e.xz=rot(.42)*e.xz; e.yz=rot(-.14)*e.yz;
  if(length(e)<5.5){
    float w=1.45-.22*smoothstep(0.,-2.6,e.y);
    float r=length(vec2(e.z/w,e.y/2.75));
    float ring=length(vec2((r-1.)*1.5,e.x-.42))-.24;
    float plate=ell(e-vec3(-.05,-.1,0),vec3(.36,2.6,1.35));
    float ed=smin(ring,plate,.45);
    ed=smax(ed,-ell(e-vec3(.58,-.5,.30),vec3(.55,1.05,.62)),.5);
    ed=smin(ed,ell(e-vec3(.16,-2.95,.30),vec3(.36,.88,.70)),.6);
    d=smin(d,ed,.7);
  }
  return d;
}
float finger(vec3 p,vec3 a,vec3 b,vec3 c,vec3 t,float r){
  float d=cone(p,a,b,r*1.02,r*.95); d=smin(d,cone(p,b,c,r*.95,r*.84),.05); d=smin(d,cone(p,c,t,r*.84,r*.62),.05);
  return smin(d,length((p-b)*vec3(1.,.8,1.))-r*.90,.12);
}
float hand(vec3 p){
  float m=cone(p,vec3(-1.35,-4.6,-.25),vec3(-3.15,3.0,-.42),1.45,.90);
  m=smin(m,cone(p,vec3(-.45,-4.6,-.05),vec3(-1.12,3.9,-.08),1.55,.98),.9);
  m=smin(m,cone(p,vec3(.45,-4.6,-.05),vec3(.98,4.2,.0),1.55,1.0),.9);
  m=smin(m,cone(p,vec3(1.25,-4.5,-.2),vec3(3.0,3.8,-.12),1.45,.98),.9);
  m=smin(m,ell(p-vec3(-.1,-.6,-1.0),vec3(3.6,4.6,1.2)),1.2);
  float w=.05*max(-p.y-8.,0.);
  m=smin(m,smax(ell(vec3(p.x,0.,p.z+.3),vec3(2.45+w,1.,1.80+w)),p.y+2.6,3.2),2.6);
  float d=m;
  d=smin(d,finger(p,vec3(-3.15,3.0,-.42),vec3(-3.85,6.15,-.35),vec3(-4.12,7.95,-.62),vec3(-4.22,9.35,-1.05),.72),.55);
  d=smin(d,finger(p,vec3(-1.12,3.9,-.08),vec3(-1.42,8.05,.10),vec3(-1.52,10.55,-.18),vec3(-1.52,12.25,-.66),.82),.55);
  d=smin(d,finger(p,vec3(.98,4.2,.0),vec3(1.16,8.75,.25),vec3(1.20,11.5,-.02),vec3(1.16,13.3,-.52),.84),.55);
  d=smin(d,finger(p,vec3(3.0,3.8,-.12),vec3(3.72,7.75,.10),vec3(4.0,10.2,-.15),vec3(4.08,11.9,-.62),.83),.55);
  float th=cone(p,vec3(1.7,-3.6,-.9),vec3(4.3,-.2,-1.2),1.35,1.12);
  th=smin(th,cone(p,vec3(4.3,-.2,-1.2),vec3(5.55,2.9,-1.3),1.05,.86),.4);
  th=smin(th,cone(p,vec3(5.55,2.9,-1.3),vec3(5.75,5.2,-1.55),.86,.70),.25);
  return smin(d,th,1.1);
}
float nl(vec3 p,vec3 c,float ang,float w,float l){ vec3 q=p-c; q.xy=rot(ang)*q.xy; return step(pow(abs(q.x/w),2.4)+pow(abs(q.y/l),2.4),1.)*step(-.75,q.z); }
float nailMask(vec3 p){
  float m=nl(p,vec3(-4.20,9.35,-.5),.06,.42,.62);
  m=max(m,nl(p,vec3(-1.52,12.2,-.1),.0,.50,.74));
  m=max(m,nl(p,vec3(1.17,13.25,.0),-.02,.52,.76));
  return max(m,nl(p,vec3(4.08,11.85,-.1),-.05,.50,.74));
}
`;
window.GLSL_TRACE = `
uniform vec2 uRes; uniform int uFrame; uniform vec3 uCam,uTgt; uniform float uFov,uLens,uFocus; uniform vec2 uShift; uniform float uRoll;
uniform int uMode; uniform vec3 uMetal,uBack; uniform vec3 uKeyDir; uniform float uKeyI,uFillI,uBaseI;
#if NSPH>0
uniform vec4 uSph[NSPH];
#endif
#if NGEM>0
uniform vec3 uGemP[NGEM]; uniform mat3 uGemR[NGEM]; uniform float uGemS[NGEM]; uniform vec4 uPl[NPL];
#endif
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2;
struct Li{ vec3 d,r,u; vec2 h; vec3 c; };
Li light(int i){
  Li l; vec3 up=vec3(0,1,0);
  if(i==0){ l.d=normalize(uKeyDir); l.h=vec2(.55,.42); l.c=vec3(1.,.97,.93)*uKeyI; }
  else if(i==1){ l.d=normalize(vec3(.96,.28,.12)); l.h=vec2(.20,.75); l.c=vec3(.93,.96,1.)*uFillI; }
  else { l.d=normalize(vec3(.12,1.,-.22)); l.h=vec2(.62,.32); l.c=vec3(1.)*uFillI*1.1; up=vec3(0,0,1); }
  l.r=normalize(cross(up,l.d)); l.u=cross(l.d,l.r); return l;
}
vec3 env(vec3 d){
  float y=d.y*.5+.5;
  vec3 c=mix(vec3(.20,.185,.19),vec3(.86,.88,.92),smoothstep(.15,.95,y))*uBaseI;
  c*=mix(1.,.28,smoothstep(.55,.95,-d.x*.35+d.z*.9)*smoothstep(.62,.40,y));
  for(int i=0;i<3;i++){ Li l=light(i); float k=dot(d,l.d); if(k>.05){ vec2 q=vec2(dot(d,l.r),dot(d,l.u))/k; vec2 e=smoothstep(l.h*1.06,l.h*.90,abs(q)); c+=l.c*e.x*e.y; } }
  return c;
}
float lightPdf(vec3 d){ float s=0.; for(int i=0;i<3;i++){ Li l=light(i); float k=dot(d,l.d); if(k>.05){ vec2 q=vec2(dot(d,l.r),dot(d,l.u))/k; if(abs(q.x)<l.h.x&&abs(q.y)<l.h.y) s+=pow(1.+dot(q,q),1.5)/(4.*l.h.x*l.h.y); } } return s/3.; }
vec3 lightDir(){ int i=min(int(rnd()*3.),2); Li l=light(i); vec2 q=(vec2(rnd(),rnd())*2.-1.)*l.h; return normalize(l.d+q.x*l.r+q.y*l.u); }
vec3 cosDir(vec3 n){ float a=rnd()*2.*PI,z=rnd()*2.-1.; return normalize(n*1.0001+vec3(sqrt(1.-z*z)*vec2(cos(a),sin(a)),z)); }
vec2 mapAll(vec3 p,int fl){ vec2 r=vec2(1e9,0.);
  if((fl&1)!=0){ float d=jewel(p); if(d<r.x) r=vec2(d,1.); }
#ifdef HAS_BODY
  if((fl&2)!=0){ float d=body(p); if(d<r.x) r=vec2(d,2.); }
#endif
#ifdef HAS_BACK
  if((fl&4)!=0){ float d=back(p); if(d<r.x) r=vec2(d,3.); }
#endif
  return r; }
vec3 nrm(vec3 p,int m){ float e=m==1?.0018:(m==2?.035:.02); int fl=m==1?1:(m==2?2:4); vec3 n=vec3(0); for(int i=min(uFrame,0);i<4;i++){ vec3 k=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.); n+=k*mapAll(p+k*e,fl).x; } return normalize(n); }
struct Hit{ float t; int m; vec3 n; int g; };
#if NGEM>0
bool gemOut(vec3 ro,vec3 rd,int g,out float t,out vec3 n){
  vec3 o=(ro-uGemP[g])*uGemR[g]/uGemS[g], d=rd*uGemR[g]; t=0.; n=vec3(0);
  float b=dot(o,d),c=dot(o,o)-GEMB; if(b*b-c<0.||(b>0.&&c>0.)) return false;
  float t0=-1e9,t1=1e9; bool ok=true;
  for(int i=0;i<NPL;i++){ vec4 q=uPl[i]; float dn=dot(q.xyz,d),on=q.w-dot(q.xyz,o); if(abs(dn)<1e-6){ if(on<0.) ok=false; } else { float k=on/dn; if(dn<0.){ if(k>t0){t0=k;n=q.xyz;} } else t1=min(t1,k); } }
  if(!ok||t0>t1||t0<1e-3) return false; t=t0*uGemS[g]; n=uGemR[g]*n; return true; }
void gemIn(vec3 ro,vec3 rd,int g,out float t,out vec3 n){
  vec3 o=(ro-uGemP[g])*uGemR[g]/uGemS[g], d=rd*uGemR[g]; t=1e9; n=vec3(0,1,0);
  for(int i=0;i<NPL;i++){ vec4 q=uPl[i]; float dn=dot(q.xyz,d); if(dn>1e-6){ float k=(q.w-dot(q.xyz,o))/dn; if(k<t){t=k;n=q.xyz;} } }
  t=max(t,0.)*uGemS[g]; n=uGemR[g]*n; }
#endif
Hit isect(vec3 ro,vec3 rd,float tmax,int fl){
  Hit h; h.t=tmax; h.m=0; h.g=-1; h.n=vec3(0);
  if((fl&1)!=0){
#if NSPH>0
  for(int i=0;i<NSPH;i++){ vec3 oc=ro-uSph[i].xyz; float b=dot(oc,rd),c=dot(oc,oc)-uSph[i].w*uSph[i].w,q=b*b-c; if(q>0.){ float t=-b-sqrt(q); if(t>1e-3&&t<h.t){ h.t=t; h.m=SPHMAT; h.n=normalize(oc+rd*t); } } }
#endif
#if NGEM>0
  for(int g=0;g<NGEM;g++){ float t; vec3 n; if(gemOut(ro,rd,g,t,n)&&t<h.t){ h.t=t;h.m=5;h.n=n;h.g=g; } }
#endif
  }
  float t=0.; bool sdf=false; vec2 r;
  for(int i=0;i<MAXSTEP;i++){ r=mapAll(ro+rd*t,fl); float e=r.y==1.?.0009:BEPS; if(r.x<e){ h.t=t; h.m=int(r.y+.5); sdf=true; break; } t+=r.x*(r.y==1.?JSTEP:.96); if(t>h.t) break; }
  if(!sdf&&t<h.t&&r.x<.12){ h.t=t; h.m=int(r.y+.5); sdf=true; }
  if(sdf) h.n=nrm(ro+rd*h.t,h.m);
  return h; }
vec3 rough(vec3 n,vec3 rd,float a){ float u=rnd(),v=rnd(); float t2=a*a*u/(1.-u+1e-5); float ct=1./sqrt(1.+t2),st=sqrt(max(0.,1.-ct*ct)),f=2.*PI*v; vec3 T=normalize(abs(n.y)<.9?cross(n,vec3(0,1,0)):cross(n,vec3(1,0,0))),B=cross(n,T); vec3 h=normalize(n*ct+(T*cos(f)+B*sin(f))*st); vec3 r=reflect(rd,h); if(dot(r,n)<=0.) r=reflect(rd,n); return r; }
vec3 trace(vec3 ro,vec3 rd,Hit h,int fl){
  vec3 T=vec3(1),L=vec3(0); int ch=-1;
  for(int b=min(uFrame,0);b<MAXB;b++){
    if(b>0) h=isect(ro,rd,TMAX,fl);
    if(h.m==0){ L+=T*env(rd); break; }
    vec3 p=ro+rd*h.t; vec3 n=h.n; if(dot(n,rd)>0.&&h.m!=5) n=normalize(n-1.02*dot(n,rd)*rd);
    float c=max(dot(-rd,n),0.);
    if(h.m==1){ vec3 F=uMetal+(1.-uMetal)*pow(1.-c,5.); T*=F; rd=rough(n,rd,METR); ro=p+n*.004; }
#if NGEM>0
    else if(h.m==5){
      float ior=ch==0?2.400:(ch==2?2.452:2.418);
      float r0=pow((ior-1.)/(ior+1.),2.),F=r0+(1.-r0)*pow(1.-c,5.);
      if(rnd()<F){ rd=reflect(rd,n); ro=p+n*.002; }
      else {
        if(ch<0){ ch=min(int(rnd()*3.),2); T*=ch==0?vec3(3,0,0):(ch==1?vec3(0,3,0):vec3(0,0,3)); ior=ch==0?2.400:(ch==2?2.452:2.418); }
        vec3 d=refract(rd,n,1./ior),q=p-n*.0005; bool ex=false;
        for(int k=0;k<12;k++){ float t; vec3 m; gemIn(q,d,h.g,t,m); q+=d*t; float ci=dot(d,m); vec3 o=refract(d,-m,ior); if(dot(o,o)>.01){ float co=dot(o,m); float rs=(ior*ci-co)/(ior*ci+co),rp=(ci-ior*co)/(ci+ior*co); float f=.5*(rs*rs+rp*rp); if(rnd()>f){ rd=o; ro=q+m*.003; ex=true; break; } } d=reflect(d,m); q-=m*.0004; }
        if(!ex){ L+=T*vec3(.12); break; }
      } }
#endif
    else {
      vec3 alb; float f0=.04,ro2=.35;
      if(h.m==2){ alb=bodyColor(p,f0,ro2); }
      else if(h.m==3){ alb=uBack; f0=.012; ro2=.5; }
      else { alb=mix(vec3(.95,.90,.875),vec3(.86,.90,.93),pow(1.-c,1.6)); alb=mix(alb,vec3(.97,.86,.86),.35*pow(c,3.)); f0=.075; ro2=.11; }
      float F=f0+(1.-f0)*pow(1.-c,5.)*(1.-ro2*.75);
      if(rnd()<F){ rd=rough(n,rd,ro2*ro2*1.6); ro=p+n*(h.m==2||BEPS>.005?.03:.007); }
      else { T*=alb; vec3 d=rnd()<.45?lightDir():cosDir(n); float cs=dot(d,n); if(cs<=0.) break; float pdf=.45*lightPdf(d)+.55*cs/PI; T*=cs/PI/pdf; rd=d; ro=p+n*(h.m==2||BEPS>.005?.03:.007); }
    }
    if(b>3){ float mx=min(max(T.x,max(T.y,T.z)),.95); if(rnd()>mx) break; T/=mx; }
  }
  return min(L,vec3(14.)); }
void main(){
  sd=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(uFrame)*26699u; rnd(); sd^=uint(uFrame)*2654435769u+uint(gl_FragCoord.x)*uint(gl_FragCoord.y); rnd();
  vec2 j=vec2(rnd(),rnd())-.5; vec2 s=((gl_FragCoord.xy+j*1.35)*2.-uRes)/uRes.y+uShift;
  vec3 f=normalize(uTgt-uCam),r=normalize(cross(f,vec3(0,1,0))),u=cross(r,f); { float cr=cos(uRoll),sr=sin(uRoll); vec3 r2=r*cr+u*sr; u=u*cr-r*sr; r=r2; }
  float tf=tan(uFov*.5*PI/180.); vec3 rd=normalize(f+(s.x*r+s.y*u)*tf),ro=uCam;
  if(uLens>0.){ vec3 fp=ro+rd*(uFocus/dot(rd,f)); float a=rnd()*2.*PI,q=sqrt(rnd())*uLens; ro+=(r*cos(a)+u*sin(a))*q; rd=normalize(fp-ro); }
  o0=vec4(0);o1=vec4(0);o2=vec4(0);
  int fl=uMode==2?6:7;
  Hit h=isect(ro,rd,TMAX,fl);
  if(uMode==1){
    if(h.m==1||h.m==4||h.m==5){ o0=vec4(trace(ro,rd,h,7),1.); }
    else if(h.m==2){ vec3 p=ro+rd*h.t,n=h.n; for(int k=min(uFrame,0);k<2;k++){ vec3 d=rnd()<.5?lightDir():cosDir(n); float cs=dot(d,n); if(cs>0.){ float pdf=.5*lightPdf(d)+.5*cs/PI; float w=dot(env(d),vec3(.33))*cs/PI/pdf; Hit q=isect(p+n*.012,d,9.,1); o1.y+=w; if(q.m!=0) o1.x+=w; } } }
    return; }
  vec3 L=trace(ro,rd,h,fl); o0=vec4(L,h.m==0?0.:1.);
  vec3 al=vec3(1); float a2=0.,a3=0.; if(h.m==2) al=bodyColor(ro+rd*h.t,a2,a3); else if(h.m==3) al=uBack; else if(h.m==4) al=vec3(.9);
  o1=vec4(h.n*.5+.5,h.m==2||h.m==3||h.m==4?1.:0.); o2=vec4(al,min(h.t,200.));
}
`;
