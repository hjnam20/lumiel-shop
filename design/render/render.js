// Small WebGL2 path tracer for the shop's jewelry images. Units are centimetres.
const COMMON = `
uniform vec2 R;uniform int F,MODE,J,ND,NB;uniform vec3 C,T,FL,ME,SK,BG;uniform float Z,EP,FAR;uniform vec2 SH;
uniform vec4 P[57];uniform vec4 DP[4];uniform vec3 DU[4];uniform vec4 BD[80];uniform vec3 CP;uniform sampler2D A;out vec4 o;
uint s;float rnd(){s=s*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return float((w>>22u)^w)/4294967296.;}
vec3 sph(){float z=rnd()*2.-1.,a=rnd()*6.2832,r=sqrt(max(0.,1.-z*z));return vec3(r*cos(a),r*sin(a),z);}
mat2 rot(float a){float c=cos(a),n=sin(a);return mat2(c,-n,n,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,h=b-a;return length(q-h*clamp(dot(q,h)/dot(h,h),0.,1.))-r;}
float cone(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 ba=b-a;float l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il2=1./l2;vec3 pa=p-a;float y=dot(pa,ba),z=y-l2;vec3 v=pa*l2-ba*y;float x2=dot(v,v),y2=y*y*l2,z2=z*z*l2,k=sign(rr)*rr*rr*x2;
if(sign(z)*a2*z2>k)return sqrt(x2+z2)*il2-r2;if(sign(y)*a2*y2<k)return sqrt(x2+y2)*il2-r1;return (sqrt(x2*a2*il2)+y*rr)*il2-r1;}
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/b;}
float tor(vec3 p,float R0,float r){return length(vec2(length(p.xy)-R0,p.z))-r;}
float disc(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xz)-r+e,abs(p.y)-h+e);return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float beads(vec3 p){float d=1e9;for(int i=0;i<NB;i++)d=min(d,length(p-BD[i].xyz)-BD[i].w);return d;}
`;
const SCENES = {
solitaire: `float skin(vec3 p){return 1e9;}float jew(vec3 p){vec3 q=p-vec3(0,1.02,0);vec2 a=vec2(length(q.xy)-.93,q.z);float d=(length(a/vec2(.055,.08))-1.)*.055;
vec3 f=vec3(abs(q.x),q.y,abs(q.z));return min(d,cap(f,vec3(.05,.95,.05),vec3(.287,1.36,.287),.027));}`,
hoop: `float skin(vec3 p){return 1e9;}float jew(vec3 p){vec3 q=p-vec3(-.72,.86,-.1);q.xz=rot(.5)*q.xz;float d=tor(q,.74,.115);q=p-vec3(.8,.115,.35);return min(d,tor(q.xzy,.74,.115));}`,
twist: `float skin(vec3 p){return 1e9;}float jew(vec3 p){vec3 q=p-vec3(0,1.07,0);vec2 a=vec2(length(q.xy)-.93,q.z);a=rot(atan(q.y,q.x)*5.)*a;return (length(vec2(abs(a.x)-.062,a.y))-.066)*.75;}`,
pearl: `float skin(vec3 p){return 1e9;}float jew(vec3 p){vec3 q=p-vec3(0,.16,0);float n=30.,a=atan(q.z,q.x),k=6.28318/n;a=mod(a+k*.5,k)-k*.5;float r=length(q.xz);return length(vec3(r*cos(a)-1.54,r*sin(a),q.y))-.16;}`,
pendant: `float skin(vec3 p){return 1e9;}
float chain(float u,float l,float h){float per=.17,id=floor(u/per+.5),d=1e9;for(float i=-1.;i<1.5;i++){float c=id+i;vec3 q=vec3(u-c*per,l,h);if(mod(c,2.)>.5)q=q.xzy;q.x-=clamp(q.x,-.045,.045);d=min(d,length(vec2(length(q.xy)-.058,q.z))-.02);}return d;}
float jew(vec3 p){float a=1.25;vec2 q=vec2(abs(p.x),p.z+.9);float u,l;if(q.y>0.){float th=atan(q.x,q.y);u=a*th;l=length(q)-a;}else{u=a*1.5708-q.y;l=q.x-a-(-q.y)*.12;}
float d=chain(u,l,p.y-.085)*.9;vec3 w=p-vec3(0,0,.35);
d=min(d,tor(vec3(w.x,w.z-.1,w.y-.1).yzx,.09,.022));
d=min(d,cone(w,vec3(0,.31,1.12),vec3(0,.13,.24),.31,.035));
return min(d,tor((w-vec3(0,.6,1.12)).xzy,.19,.03));}`,
drop: `float skin(vec3 p){return 1e9;}float one(vec3 q){float d=cone(q,vec3(0,.25,1.25),vec3(0,.12,.2),.25,.035);
d=min(d,tor((q-vec3(0,.23,-.18)).xzy,.235,.035));vec3 w=q-vec3(0,.1,-.18);d=min(d,disc(w,.2,.1,.03));return min(d,tor(vec3(q.z-.13,q.y-.1,q.x),.07,.02));}
float jew(vec3 p){vec3 a=p-vec3(-.62,0,-.1),b=p-vec3(.66,0,-.4);a.xz=rot(.22)*a.xz;b.xz=rot(-.3)*b.xz;return min(one(a),one(b));}`,
bangle: `float skin(vec3 p){return 1e9;}float jew(vec3 p){float d=tor((p-vec3(0,.13,0)).xzy,2.5,.13);vec3 q=p-vec3(0,0,2.5);
d=min(d,tor(vec3(q.y-.17,q.z-.12,q.x),.19,.03));d=min(d,disc(q-vec3(0,.09,.72),.42,.09,.05));return min(d,tor((q-vec3(0,.19,.72)).xzy,.235,.03));}`,
beads: `float skin(vec3 p){return 1e9;}float jew(vec3 p){vec3 q=p-vec3(0,.19,0);float n=38.,a=atan(q.z,q.x),k=6.28318/n;a=mod(a+k*.5,k)-k*.5;float r=length(q.xz);float d=length(vec3(r*cos(a)-2.35,r*sin(a),q.y))-.186;return min(d,length(vec2(r-2.35,q.y))-.05);}`,
bust: `float skin(vec3 p){vec3 q=vec3(abs(p.x),p.yz);
float d=ell(q-vec3(0,20.5,1.6),vec3(7.1,10.2,8.8));d=smin(d,ell(q-vec3(0,14.6,4.6),vec3(5.1,4.9,5.6)),4.);
d=smin(d,cone(p,vec3(0,22.,9.4),vec3(0,17.9,11.0),.55,.95),2.2);
d=smin(d,ell(q-vec3(.75,15.35,9.7),vec3(1.5,.5,.75)),.7);d=smin(d,ell(q-vec3(0,14.5,9.75),vec3(1.75,.58,.8)),.7);
float e=ell(vec3(q.x-7.35,(rot(.12)*(q.yz-vec2(18.2,.2)))),vec3(.8,3.0,1.8));e=smax(e,-ell(q-vec3(8.1,18.9,1.1),vec3(.7,1.7,.9)),.8);d=smin(d,e,.8);
float n=cone(p,vec3(0,-2,-1.6),vec3(0,13.5,.6),5.5,4.9);d=smin(d,n,1.8);
float b=ell(q-vec3(0,-15,-1.6),vec3(15.5,16.5,8.8));b=smin(b,cap(q,vec3(1.,1.2,-2.8),vec3(16.,-5.4,-2.6),4.0),6.);b=smin(b,cap(q,vec3(17.4,-7.,-2.6),vec3(20.5,-32.,-2.),4.5),4.);
b=smin(b,cap(q,vec3(1.7,-1.4,4.0),vec3(13.,.1,1.6),.5),2.4);b=smin(b,cap(q,vec3(-0.,-1.,3.),vec3(1.2,12.,5.),1.2),4.);
b=smax(b,-ell(q-vec3(0,-.7,6.1),vec3(1.1,1.1,1.1)),1.6);
return smin(d,b,4.2);}
float drop1(vec3 q){return min(cone(q,vec3(0,-1.75,0),vec3(0,-.5,0),.36,.05),tor(q-vec3(0,-.42,0),.09,.03));}
float jew(vec3 p){float d=1e9;vec3 q=vec3(abs(p.x),p.yz);if(MODE>0&&J>=2&&p.x>0.)return 1e9;
if(J==0){float sb=skin(p),k=.17,m=.62,g=p.y-(-7.2+k*p.x*p.x+m*(4.-p.z)),L=sqrt(1.+4.*k*k*p.x*p.x+m*m);d=length(vec2(sb-.075,g/L))-(.05+.035*abs(sin(9.*(abs(p.x)+p.y))));d*=.6;if(p.z<-3.)d=max(d,.5);
vec3 w=p-CP;d=min(d,cone(w,vec3(0,-1.35,.3),vec3(0,-.2,.1),.42,.05));d=min(d,tor(w-vec3(0,-1.35,.66),.2,.04));d=min(d,tor(w-vec3(0,-.06,.1),.12,.035));}
if(J==1)d=beads(p);
if(J==2){vec3 w=q-CP;d=drop1(w);d=min(d,tor(w,.3,.045));}
if(J==3){vec3 w=q-CP-vec3(.1,-.78,0);w.xz=rot(.75)*w.xz;d=tor(w,.82,.12);}
return d;}`,
hand: `vec3 K(int i){return i==0?vec3(-3.0,3.9,.0):i==1?vec3(-1.,4.6,.25):i==2?vec3(1.0,4.3,.15):vec3(2.8,3.2,-.15);}
void fin(int i,out vec3 a,out vec3 b,out vec3 c,out vec3 d){float L=i==0?7.3:i==1?8.2:i==2?7.6:6.;float g=i==0?-.13:i==1?-.02:i==2?.075:.21;a=K(i);float e=.02+.03*float(i);
b=a+L*.45*normalize(vec3(sin(g),cos(g),-.06-e));c=b+L*.3*normalize(vec3(sin(g*.75),cos(g),-.2-e));d=c+L*.2*normalize(vec3(sin(g*.55),cos(g),-.32-e));}
float nail(vec3 p,vec3 c,vec3 d,float r){vec3 u=normalize(d-c),x=normalize(cross(u,vec3(0,0,1))),n=cross(x,u);vec3 q=p-(d+n*(r-.13)+u*.12);vec3 l=vec3(dot(q,x),dot(q,u),dot(q,n));return ell(l,vec3(.43,.68,.2));}
float gn;float skin(vec3 p){float d=1e9,nl=1e9;vec3 a,b,c,e;
for(int i=0;i<4;i++){fin(i,a,b,c,e);float w=i==3?.86:1.;float f=cone(p,a,b,.92*w,.8*w);f=smin(f,cone(p,b,c,.8*w,.7*w),.25);f=smin(f,cone(p,c,e,.7*w,.56*w),.25);
nl=min(nl,nail(p,c,e,.56*w));
float m=cone(p,vec3(-1.35+.95*float(i),-4.6,-.15),a-vec3(0,.2,.15),1.45,.98);d=smin(d,m,1.1);d=smin(d,f,.42);}
d=smin(d,ell(p-vec3(-.1,-.6,-.5),vec3(3.6,4.6,1.25)),1.2);
vec3 t0=vec3(-1.9,-3.4,-.6),t1=vec3(-4.6,.1,-.9),t2=vec3(-6.0,2.9,-1.0),t3=vec3(-6.65,5.0,-1.2);
float t=cone(p,t0,t1,1.5,1.05);t=smin(t,cone(p,t1,t2,1.02,.86),.4);t=smin(t,cone(p,t2,t3,.86,.64),.3);d=smin(d,t,1.7);nl=min(nl,nail(p,t2,t3,.64));
vec3 q=p;q.z*=1.35;float y=clamp(p.y,-30.,-5.2);float r=2.45+.022*max(0.,-9.-p.y)*max(0.,-9.-p.y);r=min(r,3.4);float w2=(length(vec3(q.x,p.y-y,q.z))-r)*.72;d=smin(d,w2,2.);
gn=nl;return min(d,nl);}
float jew(vec3 p){float d=1e9;
if(J==4||J==5){vec3 a,b,c,e;fin(2,a,b,c,e);vec3 u=normalize(b-a),x=normalize(cross(u,vec3(0,0,1))),n=cross(x,u);vec3 w=p-CP;vec3 l=vec3(dot(w,x),dot(w,n),dot(w,u));
if(J==4){vec2 g=vec2(length(l.xy)-.93,l.z);d=(length(g/vec2(.06,.085))-1.)*.06;vec3 f=vec3(abs(l.x),l.y,abs(l.z));d=min(d,cap(f,vec3(.05,.96,.05),vec3(.287,1.3,.287),.032));}
else{vec2 g=vec2(length(l.xy)-.95,l.z);g=rot(atan(l.y,l.x)*5.)*g;d=(length(vec2(abs(g.x)-.075,g.y))-.08)*.75;}}
if(J==6){vec3 w=p-vec3(0,-8.6,0);w.yz=rot(.42)*w.yz;d=tor(w.xzy,3.05,.14);vec3 c=p-CP;d=min(d,tor(vec3(c.y+.14,c.z,c.x),.17,.035));d=min(d,disc((c-vec3(0,-.75,0)).xzy,.42,.09,.05));d=min(d,tor(c-vec3(0,-.75,.11),.235,.035));}
if(J==7)d=beads(p);
return d;}`
};
const MAIN = `
float map(vec3 p){return min(skin(p),jew(p));}
vec3 nor(vec3 p){vec2 e=vec2(1,-1)*EP;return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
float box(vec3 d,vec3 l,float w,float h){float k=dot(d,l);if(k<=0.)return 0.;vec3 u=normalize(cross(vec3(0,1,0),l)),v=cross(l,u);vec2 q=abs(vec2(dot(d,u),dot(d,v))/k)-vec2(w,h);return smoothstep(.06,-.06,max(q.x,q.y));}
vec3 env(vec3 d){vec3 c=mix(vec3(.2),vec3(.62),smoothstep(-.1,.9,d.y));c*=mix(1.,.16,smoothstep(.55,.95,dot(d,normalize(C-T))));
c*=1.-.8*box(d,normalize(vec3(.7,.75,.5)),.12,.7);c*=1.-.75*box(d,normalize(vec3(-.2,.9,.55)),.5,.09);
c+=5.5*box(d,normalize(vec3(-.75,.8,.35)),.4,.55)+3.5*box(d,normalize(vec3(.95,.5,-.1)),.16,.8)+3.*box(d,normalize(vec3(.1,.75,-.9)),.8,.16);
#ifdef MODEL
c+=1.1*box(d,normalize(vec3(-.35,.35,1.)),.5,.5);
#endif
return c;}
float dia(vec3 q,vec3 d,out float tf,out vec3 n,out vec3 nf){float tn=-1e9;tf=1e9;for(int i=0;i<57;i++){float k=dot(P[i].xyz,d),m=P[i].w-dot(P[i].xyz,q);if(abs(k)<1e-7){if(m<0.)return -1.;continue;}float t=m/k;if(k<0.){if(t>tn){tn=t;n=P[i].xyz;}}else if(t<tf){tf=t;nf=P[i].xyz;}}return tn<tf?tn:-1.;}
float fr(float c,float e){float g=e*e-1.+c*c;if(g<0.)return 1.;g=sqrt(g);float a=(g-c)/(g+c),b=(c*(g+c)-1.)/(c*(g-c)+1.);return .5*a*a*(1.+b*b);}
mat3 bas(vec3 u){vec3 x=normalize(cross(u,abs(u.z)>.9?vec3(0,1,0):vec3(0,0,1)));return mat3(x,u,cross(x,u));}
float march(vec3 ro,vec3 rd,float lim){float t=0.;for(int i=0;i<200;i++){float d=map(ro+rd*t);if(d<EP)return t;t+=d*.9;if(t>lim)break;}return -1.;}
void main(){s=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(F)*26699u+1u;rnd();rnd();
vec2 j=MODE==2?vec2(.5):vec2(rnd(),rnd());vec2 u=(gl_FragCoord.xy+j-.5-R*.5)/R.y+SH;vec3 w=normalize(C-T),x=normalize(cross(vec3(0,1,0),w)),y=cross(w,x),ro=C,rd=normalize(u.x*x+u.y*y-Z*w),th=vec3(1),L=vec3(0);
float al=1.;bool disp=false;
if(MODE==2){float t=0.;for(int i=0;i<300;i++){float d=skin(ro+rd*t);if(d<EP)break;t+=d*.9;if(t>FAR){t=-1.;break;}}o=t<0.?vec4(0):vec4(ro+rd*t,1);return;}
for(int b=0;b<9;b++){float tm=FAR;int h=0;
#ifndef MODEL
if(rd.y<0.){tm=-ro.y/rd.y;h=1;}
#endif
float t=march(ro,rd,min(tm,FAR));if(t>=0.){tm=t;h=2;}
int di=-1;float dt=tm,tf;vec3 n,nf;for(int i=0;i<ND;i++){mat3 B=bas(DU[i]);vec3 q=(ro-DP[i].xyz)*B/DP[i].w;float a,z;vec3 n1,n2;z=dia(q,rd*B,a,n1,n2);if(z>1e-4&&z*DP[i].w<dt){dt=z*DP[i].w;di=i;n=n1;}}
if(di>=0){mat3 B=bas(DU[di]);vec3 dc=DP[di].xyz;float ds=DP[di].w;vec3 q=(ro-dc)*B/ds,d=rd*B,p=q+d*dt/ds;float e=2.42;bool rf=rnd()<fr(-dot(d,n),e);
if(rf){d=reflect(d,n);ro=dc+B*(p+n*2e-3)*ds;rd=B*d;continue;}
if(!disp){disp=true;float c=rnd()*3.;if(c<1.){e=2.39;th*=vec3(3,0,0);}else if(c<2.){th*=vec3(0,3,0);}else{e=2.46;th*=vec3(0,0,3);}}
vec3 r=refract(d,n,1./e);bool ok=false;for(int k=0;k<9;k++){vec3 q2=p-r*1e-4;dia(q2,r,tf,n,nf);p=q2+r*tf;vec3 g=refract(r,-nf,e);if(dot(g,g)>.5){if(rnd()>fr(dot(g,nf),e)){d=g;ok=true;break;}}r=reflect(r,nf);}
if(!ok){th*=.3;d=r;}rd=normalize(B*d);ro=dc+B*(p+nf*2e-3)*ds;continue;}
if(b==0&&h==0){
#ifdef MODEL
if(MODE==1){o=vec4(0);al=0.;break;}L=BG*(1.04-.16*length(u*vec2(.8,.7)-vec2(-.1,.15)));break;
#else
h=1;tm=30.;
#endif
}
if(h==0){vec3 e=env(rd);L+=th*(b>0?min(e,vec3(7)):e);break;}
vec3 p=ro+rd*tm;if(h==1){th*=FL;rd=normalize(vec3(0,1,0)+sph()*.999);ro=p+vec3(0,1e-3,0);}
else{vec3 m0=nor(p);float sd=skin(p),jd=jew(p);if(sd<jd){
if(b==0&&MODE==1){vec3 r=normalize(m0+sph()*.999),q=p+m0*EP*4.;float t=0.;al=0.;for(int i=0;i<60;i++){float d=jew(q+r*t);if(d<EP){al=.62;break;}t+=max(d,EP);if(t>3.5)break;}
if(al==0.)for(int i=0;i<ND;i++){float k=dot(DP[i].xyz-q,r);if(k>0.&&length(q+r*k-DP[i].xyz)<DP[i].w*.8)al=.62;}
L=vec3(0);o=vec4(0,0,0,al);vec4 pr=texelFetch(A,ivec2(gl_FragCoord.xy),0);o=(F==0?vec4(0):pr)+vec4(0,0,0,al*65536.);return;}
vec3 alb=SK;float gl=.35;
#ifdef HAND
if(gn<EP*3.){alb=mix(SK,vec3(.86,.62,.56),.45);gl=.1;}
#endif
if(rnd()<.03+.6*pow(1.-max(-dot(m0,rd),0.),5.)){rd=reflect(rd,normalize(m0+sph()*gl));if(dot(rd,m0)<0.)rd=reflect(rd,m0);}else{th*=alb;rd=normalize(m0+sph()*.999);}}
else if(PEARL){float fc=1.-max(-dot(m0,rd),0.);if(rnd()<.14+.5*pow(fc,3.)){rd=reflect(rd,normalize(m0+sph()*.05));}else{th*=mix(vec3(.9,.82,.76),vec3(.86,.76,.77),smoothstep(.2,.95,fc));rd=normalize(m0+sph()*.999);}}
else{vec3 m=normalize(m0+sph()*.05);float c=max(-dot(m,rd),0.);th*=ME+(1.-ME)*pow(1.-c,5.);rd=reflect(rd,m);if(dot(rd,m0)<0.)rd=reflect(rd,m0);}
ro=p+m0*EP*3.;}
if(b>2){float q=max(th.x,max(th.y,th.z));if(rnd()>q)break;th/=q;}}
vec4 pr=texelFetch(A,ivec2(gl_FragCoord.xy),0);if(any(isnan(L)))L=vec3(0);o=(F==0?vec4(0):pr)+vec4(L*al,al);}`;

const PL = (() => { const P = [], D = Math.PI / 180, ad = (a, f, s, d) => P.push(Math.sin(a) * Math.cos(f), s * Math.cos(a), Math.sin(a) * Math.sin(f), d), H = .323, rt = .53; P.push(0, 1, 0, H);
for (let i = 0; i < 8; i++) { const f = i * 45 * D; let a = 34.5 * D; ad(a, f, 1, Math.sin(a)); a = 22 * D; ad(a, f + 22.5 * D, 1, rt * Math.cos(22.5 * D) * Math.sin(a) + H * Math.cos(a)); a = 40.75 * D; ad(a, f, -1, Math.sin(a)); }
for (let i = 0; i < 16; i++) { const f = (i * 22.5 + 11.25) * D; let a = 40 * D; ad(a, f, 1, Math.sin(a) * Math.cos(11.25 * D)); a = 42 * D; ad(a, f, -1, Math.sin(a) * Math.cos(11.25 * D)); } return new Float32Array(P); })();

const cv = document.createElement('canvas'), g = cv.getContext('webgl2');
g.getExtension('EXT_color_buffer_float');
const progs = {};
function prog(scene, defs = '') {
  const key = scene + defs; if (progs[key]) return progs[key];
  const V = '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3:-1,gl_VertexID==2?3:-1);gl_Position=vec4(p,0,1);}';
  const head = '#version 300 es\nprecision highp float;precision highp int;\n' + (scene === 'bust' || scene === 'hand' ? '#define MODEL\n' : '') + (scene === 'hand' ? '#define HAND\n' : '') + '#define PEARL ' + (scene === 'pearl' ? 'true' : scene === 'bust' ? '(J==1)' : 'false') + '\n';
  const p = g.createProgram();
  [[g.VERTEX_SHADER, V], [g.FRAGMENT_SHADER, head + COMMON + SCENES[scene] + MAIN]].forEach(([t, q]) => { const s = g.createShader(t); g.shaderSource(s, q); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw Error(scene + ': ' + g.getShaderInfoLog(s)); g.attachShader(p, s); });
  g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(scene + ' link: ' + g.getProgramInfoLog(p));
  return (progs[key] = p);
}
// Returns { w, h, data } with the raw float accumulation.
async function trace(v, w, h, n) {
  const p = prog(v.scene), U = (k) => g.getUniformLocation(p, k);
  const tx = [0, 1].map(() => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA32F, w, h); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST); const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return [t, f]; });
  g.viewport(0, 0, w, h); g.useProgram(p);
  g.uniform2f(U('R'), w, h); g.uniform1i(U('MODE'), v.mode || 0); g.uniform1i(U('J'), v.j ?? -1);
  g.uniform3fv(U('C'), v.c); g.uniform3fv(U('T'), v.t); g.uniform3fv(U('FL'), v.f || [.92, .84, .8]); g.uniform3fv(U('ME'), v.m || [1, .78, .5]); g.uniform3fv(U('SK'), v.sk || [.8, .6, .5]); g.uniform3fv(U('BG'), v.bg || [.9, .78, .74]);
  g.uniform1f(U('Z'), v.z); g.uniform1f(U('EP'), v.ep || .0007); g.uniform1f(U('FAR'), v.far || 24); g.uniform2fv(U('SH'), v.sh || [0, 0]); g.uniform4fv(U('P'), PL); g.uniform3fv(U('CP'), v.cp || [0, 0, 0]);
  const d = v.d || []; g.uniform1i(U('ND'), d.length); if (d.length) { g.uniform4fv(U('DP'), d.flatMap((q) => q.slice(0, 4))); g.uniform3fv(U('DU'), d.flatMap((q) => { const u = q[4] || [0, 1, 0], l = Math.hypot(...u); return u.map((k) => k / l); })); }
  const b = v.b || []; g.uniform1i(U('NB'), b.length); if (b.length) g.uniform4fv(U('BD'), b.flat());
  const tiles = v.scene === 'bust' || v.scene === 'hand' ? 6 : 2; g.enable(g.SCISSOR_TEST);
  for (let i = 0; i < n; i++) {
    g.uniform1i(U('F'), i); g.bindTexture(g.TEXTURE_2D, tx[i & 1][0]); g.bindFramebuffer(g.FRAMEBUFFER, tx[1 - (i & 1)][1]);
    for (let k = 0; k < tiles; k++) { const y0 = Math.floor(h * k / tiles), y1 = Math.floor(h * (k + 1) / tiles); g.scissor(0, y0, w, y1 - y0); g.drawArrays(g.TRIANGLES, 0, 3); g.flush(); }
    if (i % 4 === 3) { g.finish(); await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); }
  }
  g.disable(g.SCISSOR_TEST);
  const data = new Float32Array(w * h * 4); g.bindFramebuffer(g.FRAMEBUFFER, tx[1 - ((n - 1) & 1)][1]); g.readPixels(0, 0, w, h, g.RGBA, g.FLOAT, data);
  tx.forEach(([t, f]) => { g.deleteTexture(t); g.deleteFramebuffer(f); });
  return { w, h, data, n };
}
const tone = (c, ex) => { c *= ex; if (c > .6) c = 1 - Math.exp(-(c - .6) / .4) * .4; return 255 * Math.pow(Math.min(1, Math.max(0, c)), 1 / 2.2); };
function image(r, ex = .78) {
  const { w, h, data, n } = r, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), im = x.createImageData(w, h);
  let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) {
    const s = ((h - 1 - y) * w + i) * 4, o = (y * w + i) * 4, a4 = data[s + 3];
    if (!r.alpha) { for (let k = 0; k < 3; k++) im.data[o + k] = tone(data[s + k] / a4, ex) + Math.random() * .8; im.data[o + 3] = 255; continue; }
    const sh = Math.floor(a4 / (65536 * .62) + .02), aj = a4 - sh * 65536 * .62, as = sh * .62, a = aj + as; // jewel cover + shadow cover
    if (a > 0) { const A = a / n; for (let k = 0; k < 3; k++) im.data[o + k] = aj > .01 ? tone(data[s + k] / aj, ex) * aj / a : 0; im.data[o + 3] = 255 * A; if (A > .02) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
  }
  x.putImageData(im, 0, 0);
  if (!r.alpha) return { c };
  x0 = Math.max(0, x0 - 4); y0 = Math.max(0, y0 - 4); x1 = Math.min(w, x1 + 5); y1 = Math.min(h, y1 + 5);
  const q = document.createElement('canvas'); q.width = x1 - x0; q.height = y1 - y0; q.getContext('2d').drawImage(c, -x0, -y0);
  return { c: q, rect: [x0 / w, y0 / h, (x1 - x0) / w, (y1 - y0) / h].map((k) => +(k * 100).toFixed(3)) };
}
const save = async (c, name, q = .9) => { const b = await new Promise((r) => c.toBlob(r, 'image/webp', q)); await fetch('/save?name=' + name + '.webp', { method: 'POST', body: b }); return b.size; };
const show = (c, w) => { c.style.width = w + 'px'; document.body.append(c); };

const METAL = { gold: [1, .77, .48], silver: [.9, .89, .88], rose: [.96, .68, .56] };
const PINK = [.9, .74, .69], PALE = [.92, .84, .8];
const PROD = {
  solitaire: { scene: 'solitaire', c: [2.2, 2.7, 4.9], t: [0, 1.36, 0], z: 1.55, f: PALE, d: [[0, 2.31, 0, .4]] },
  pendant: { scene: 'pendant', c: [.5, 5.6, 3.2], t: [0, 0, .25], z: 1.75, f: PINK, d: [[0, .6, 1.47, .175]] },
  hoop: { scene: 'hoop', c: [1.2, 3.4, 5.6], t: [.12, .5, .1], z: 1.52, f: PALE },
  bangle: { scene: 'bangle', c: [1.8, 6.9, 8.2], t: [0, 0, .5], z: 1.32, f: PINK, d: [[0, .2, 3.22, .215]] },
  twist: { scene: 'twist', c: [2.2, 2.4, 4.6], t: [0, .95, 0], z: 1.55, f: PINK },
  pearl: { scene: 'pearl', c: [.6, 4.8, 3.2], t: [0, 0, .05], z: 1.18, f: [.72, .5, .45] },
  drop: { scene: 'drop', c: [.8, 4.9, 3.7], t: [0, .1, .42], z: 1.5, f: PALE, d: [] },
  beads: { scene: 'beads', c: [-1.6, 5.8, 6.6], t: [0, 0, .1], z: 1.17, f: PALE }
};
{ const at = (px, pz, a) => [px + Math.sin(a) * .18, .24, pz - Math.cos(a) * .18, .22]; PROD.drop.d = [at(-.62, -.1, .22), at(.66, -.4, -.3)]; }
