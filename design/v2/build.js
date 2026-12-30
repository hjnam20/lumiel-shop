// Builds the three artboards. node build.js local|live
const fs=require('fs'),path=require('path');
const live=process.argv[2]==='live';
const boxes=JSON.parse(fs.readFileSync(path.join(__dirname,'render/boxes.json'),'utf8'));
const map=live?JSON.parse(fs.readFileSync(path.join(__dirname,'assets.json'),'utf8')):{};
const src=n=>live?(map[n]||(()=>{throw new Error('no asset '+n)})()):`/out/${n}.webp`;
const outDir=live?path.join(__dirname,'project'):path.join(__dirname,'render/preview'); fs.mkdirSync(outDir,{recursive:true});

const INK='#2C1A24',SUB='#6A5561',LINE='#E4D9DC',PAPER='#FCFAFA',WINE='#6B2438',ROSE='#F1E7E9',MIST='#DDE3E8';
const SERIF="'Gowun Batang', 'Nanum Myeongjo', serif",SANS="'Gothic A1', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif",MARK="Marcellus, 'Gowun Batang', serif";
const won=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');
const P=[
 ['solitaire','솔리테어 링','ring','gold',189000,'한 알의 스톤을 높이 올려 세팅한 가장 기본적인 반지입니다. 매일 끼기 좋은 얇은 밴드로 만들었습니다.'],
 ['pendant','드롭 펜던트 목걸이','necklace','gold',149000,'물방울 모양 펜던트가 쇄골 아래로 가볍게 떨어지는 목걸이입니다.'],
 ['hoop','미니 후프 귀걸이','earring','white',68000,'귓불에 붙듯이 감기는 작은 링 귀걸이입니다. 다른 귀걸이와 겹쳐 착용하기 좋습니다.'],
 ['bangle','참 뱅글 팔찌','bracelet','rose',85000,'둥근 참 하나가 달린 단단한 뱅글 팔찌입니다.'],
 ['twist','트위스트 밴드 링','ring','white',79000,'두 줄을 꼬아 만든 밴드 반지입니다. 스톤 없이 결만으로 빛을 냅니다.'],
 ['pearl','진주 목걸이','necklace','white',129000,'알이 고른 담수 진주를 한 줄로 엮은 목걸이입니다.'],
 ['drop','티어드롭 귀걸이','earring','rose',92000,'걸을 때마다 흔들리는 물방울 모양 드롭 귀걸이입니다.'],
 ['beads','볼 체인 팔찌','bracelet','gold',74000,'작은 볼을 이어 만든 체인 팔찌입니다. 손목에 가볍게 감깁니다.']
].map(a=>({id:a[0],name:a[1],kind:a[2],metal:a[3],price:a[4],desc:a[5]}));
const MAT=p=>p.id==='pearl'?'담수 진주':METAL[p.metal];
const KIND={ring:'반지',necklace:'목걸이',earring:'귀걸이',bracelet:'팔찌'},METAL={gold:'골드',white:'실버',rose:'로즈골드'};
const JSP=`[${P.map(p=>`\n{ id: '${p.id}', name: '${p.name}', kind: '${p.kind}', metal: '${p.metal}', price: ${p.price}, desc: '${p.desc}' }`).join(',')}\n]`;
const pc=x=>(x*100).toFixed(3).replace(/\.?0+$/,'')+'%';
// one jewellery layer placed inside a 5:6 stage
const layer=(name,extra='',alt='')=>{ const b=boxes[name]; if(!b) throw new Error('no box '+name); const [x,y,w,h]=b.box,[W,H]=b.of; return `<img src="${src(name)}" alt="${alt}" draggable="false" style="position: absolute; left: ${pc(x/W)}; top: ${pc(y/H)}; width: ${pc(w/W)}; height: ${pc(h/H)}; pointer-events: none${extra?'; '+extra:''}">`; };
const files=(id,metal)=>id==='pearl'?['l_pearl']:(id==='drop'||id==='hoop')?[`l_${id}_${metal}_L`,`l_${id}_${metal}_R`]:[`l_${id}_${metal}`];
const scene=k=>k==='necklace'||k==='earring'?'bust':'hand';
// close-up of the worn view: centre and width as fractions of the stage
const VIEW={necklace:[.5,.74,.60],earring:[.27,.13,.36],ring:[.43,.335,.40],bracelet:[.39,.845,.56]};
const crop=(kind,ratio)=>{ const [cx,cy,w]=VIEW[kind]; const sw=1/w,sh=1.2*sw/ratio; const l=Math.min(0,Math.max(1-sw,.5-cx*sw)),t=Math.min(0,Math.max(1-sh,.5-cy*sh)); return `position: absolute; left: ${pc(l)}; top: ${pc(t)}; width: ${pc(sw)}; height: ${pc(sh)}`; };
const fill='position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover';
const icon={ cart:'<path d="M5 8h14l-1 13H6L5 8z"></path><path d="M9 8V6a3 3 0 0 1 6 0v2"></path>', heart:'<path d="M12 20.2C5.6 15.6 3 12.4 3 8.9 3 6.2 5.1 4.2 7.6 4.2c1.8 0 3.4 1 4.4 2.7 1-1.7 2.6-2.7 4.4-2.7C18.9 4.2 21 6.2 21 8.9c0 3.5-2.6 6.7-9 11.3z"></path>', arrow:'<path d="M5 12h14M13 6l6 6-6 6"></path>', back:'<path d="M19 12H5M11 6l-6 6 6 6"></path>', cam:'<path d="M3 8h4l2-3h6l2 3h4v11H3z"></path><circle cx="12" cy="13" r="3.6"></circle>' };
const svg=(k,s=22,ex='')=>`<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" style="flex: none${ex}">${icon[k]}</svg>`;
const page=(title,extraCss,body,props,script)=>`<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link href="https://fonts.googleapis.com/css2?family=Gothic+A1:wght@400;500;600&family=Gowun+Batang:wght@400;700&family=Marcellus&display=swap" rel="stylesheet">
<style>
body{margin:0;background:${PAPER}}
a{color:${INK};text-decoration:none}a:hover{color:${WINE}}
button{font-family:inherit;cursor:pointer}
:focus-visible{outline:2px solid ${WINE};outline-offset:3px}
@media (max-width:920px){.hd{grid-template-columns:auto minmax(0,1fr)!important}.nav{order:3;grid-column:1/-1;gap:0 24px!important}}
@media (max-width:760px){.nav{justify-content:space-between;gap:0 8px!important}.hd3{gap:0 8px!important}.wrap{padding-left:20px!important;padding-right:20px!important}.tabs{gap:0 20px!important}.cards{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:36px 12px!important}}
${extraCss}</style>
</helmet>
${body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='${JSON.stringify(props)}'>
${script}
</script>
</body>
</html>
`;
const root=`font-family: ${SANS}; color: ${INK}; background: ${PAPER}; font-size: 16px; line-height: 1.6; word-break: keep-all`;
const cartBtn=`<button type="button" onClick="{{ toggleCart }}" aria-expanded="{{ cartOpen }}" aria-label="{{cartLabel}}" style="height: 44px; padding: 0 6px 0 10px; background: none; border: 0; color: ${INK}; display: flex; align-items: center; gap: 6px">${svg('cart')}<span style="min-width: 14px; font-size: 14px; font-weight: 500; line-height: 22px">{{cartCount}}</span></button>`;
const cartPanel=`<sc-if value="{{ cartOpen }}" hint-placeholder-val="{{ false }}">
<div role="region" aria-label="장바구니" style="position: absolute; z-index: 30; top: 100%; right: max(24px, calc(50% - 640px)); width: min(400px, calc(100% - 48px)); box-sizing: border-box; padding: 24px; background: ${PAPER}; border: 1px solid #D3C2C7; box-shadow: 0 18px 40px rgba(44,26,36,0.14); display: flex; flex-direction: column; gap: 16px">
<div style="display: flex; align-items: center; justify-content: space-between; gap: 16px"><h2 style="margin: 0; font-size: 18px; font-weight: 500">장바구니</h2><button type="button" onClick="{{ toggleCart }}" style="height: 44px; padding: 0; background: none; border: 0; color: ${SUB}; font-size: 15px">닫기</button></div>
<sc-if value="{{ cartEmpty }}" hint-placeholder-val="{{ true }}"><p style="margin: 0; font-size: 16px; color: ${SUB}">아직 담은 주얼리가 없습니다.</p></sc-if>
<sc-if value="{{ cartHas }}" hint-placeholder-val="{{ false }}">
<ul style="margin: 0; padding: 0; list-style: none; max-height: 300px; overflow-y: auto">
<sc-for list="{{ cartRows }}" as="line" hint-placeholder-count="2"><li style="display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 12px 0; border-top: 1px solid ${LINE}"><span style="display: flex; flex-direction: column; min-width: 0"><span style="font-size: 16px; font-weight: 500">{{line.name}}</span><span style="font-size: 14px; color: ${SUB}">{{line.opt}}</span></span><span style="flex: none; display: flex; align-items: center; gap: 14px; font-size: 16px"><span>{{line.price}}원</span><button type="button" onClick="{{ line.remove }}" aria-label="{{line.removeLabel}}" style="height: 44px; padding: 0; background: none; border: 0; color: ${WINE}; font-size: 14px">빼기</button></span></li></sc-for>
</ul>
<p style="margin: 0; padding-top: 16px; border-top: 1px solid ${INK}; display: flex; align-items: baseline; justify-content: space-between; font-size: 16px"><span>합계</span><span style="font-size: 22px; font-weight: 500">{{cartTotal}}원</span></p>
</sc-if>
</div>
</sc-if>`;
// links work two ways: inside the home artboard they switch screens, on a screen's own artboard they open the next artboard
const mark=(s=29)=>`<a href="{{ href.home }}" onClick="{{ nav.home }}" aria-label="LUMIEL 홈" style="font-family: ${MARK}; font-size: ${s}px; letter-spacing: 0.24em; line-height: 44px; padding-left: 0.24em">LUMIEL</a>`;
const header=()=>{ const it=(k,t)=>`<a href="{{ href.shop }}" onClick="{{ nav.${k} }}" style="line-height: 44px">${t}</a>`; return `<header style="position: relative; z-index: 20; background: ${PAPER}; border-bottom: 1px solid ${LINE}">
<div class="wrap hd" style="max-width: 1360px; margin: 0 auto; box-sizing: border-box; padding: 14px 40px; display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; gap: 0 32px">
<nav class="nav" aria-label="주요 메뉴" style="display: flex; flex-wrap: wrap; gap: 0 28px; font-size: 15px; font-weight: 500">
${it('ring','반지')}
${it('necklace','목걸이')}
${it('earring','귀걸이')}
${it('bracelet','팔찌')}
<a href="{{ href.tryon }}" onClick="{{ nav.tryon }}" style="line-height: 44px; color: ${WINE}">가상 시착</a>
</nav>
${mark()}
<div style="display: flex; align-items: center; justify-content: flex-end">
${cartBtn}
</div>
</div>
${cartPanel}
</header>`; };
const footer=`<footer style="background: ${INK}; color: #F3E9EC">
<div class="wrap" style="max-width: 1360px; margin: 0 auto; box-sizing: border-box; padding: 64px 40px 48px; display: flex; flex-direction: column; gap: 56px">
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr)); gap: 32px 48px">
<span style="font-family: ${MARK}; font-size: 30px; letter-spacing: 0.2em; line-height: 1.2">LUMIEL</span>
<div style="display: flex; flex-direction: column; gap: 6px"><h2 style="margin: 0; font-size: 16px; font-weight: 500">배송</h2><p style="margin: 0; font-size: 15px; color: #CDBBC2">[배송 기간과 배송비]</p></div>
<div style="display: flex; flex-direction: column; gap: 6px"><h2 style="margin: 0; font-size: 16px; font-weight: 500">교환·반품</h2><p style="margin: 0; font-size: 15px; color: #CDBBC2">[교환·반품 기간과 조건]</p></div>
<div style="display: flex; flex-direction: column; gap: 6px"><h2 style="margin: 0; font-size: 16px; font-weight: 500">보증·수리</h2><p style="margin: 0; font-size: 15px; color: #CDBBC2">[보증 기간과 수리 정책]</p></div>
</div>
<div style="padding-top: 24px; border-top: 1px solid rgba(243,233,236,0.2); display: flex; flex-direction: column; gap: 4px; font-size: 14px; color: #CDBBC2">
<p style="margin: 0">상호 [상호명] · 대표 [대표자명] · 사업자등록번호 [000-00-00000] · 통신판매업신고 [신고번호]</p>
<p style="margin: 0">주소 [사업장 주소] · 고객센터 [전화번호] · 이메일 [이메일 주소]</p>
</div>
</div>
</footer>`;
const STORE=`load(k, d) { try { return JSON.parse(localStorage.getItem('lumiel.' + k)) ?? d; } catch (e) { return d; } }
save(k, v) { try { localStorage.setItem('lumiel.' + k, JSON.stringify(v)); } catch (e) {} }
won(n) { return String(n).replace(/\\B(?=(\\d{3})+(?!\\d))/g, ','); }
savedCart() { const c = this.load('cart', []); return Array.isArray(c) ? c.filter((i) => i && this.items.some((p) => p.id === i.id)) : []; }
cartNow() { return this.props.cart || this.state.cart; }
putCart(c) { this.setState({ cart: c }); this.save('cart', c); if (this.props.onCart) this.props.onCart(c); }
cartVals() {
const cart = this.cartNow(), find = (id) => this.items.find((p) => p.id === id);
return {
cartCount: cart.length, cartLabel: '장바구니, ' + cart.length + '개 담김', cartOpen: !!this.state.cartOpen, cartEmpty: !cart.length, cartHas: cart.length > 0,
toggleCart: () => this.setState({ cartOpen: !this.state.cartOpen }),
cartTotal: this.won(cart.reduce((a, c) => a + find(c.id).price, 0)),
cartRows: cart.map((c, i) => ({ name: find(c.id).name, opt: c.opt, price: this.won(find(c.id).price), removeLabel: find(c.id).name + ' 빼기', remove: () => this.putCart(cart.filter((x, j) => j !== i)) }))
};
}
linkVals() {
const up = this.go ? (s, d) => this.go(s, d) : this.props.onNav, to = (screen, data) => (e) => { if (!up) { this.save('go', data); return; } if (e && e.preventDefault) e.preventDefault(); up(screen, data); };
const cat = (k) => to('home', { at: 'shop', filter: k });
return {
href: { home: up ? '#top' : 'Main.dc.html', shop: this.go ? '#shop' : up ? '#top' : 'Main.dc.html', tryon: up ? '#top' : 'TryOn.dc.html' },
nav: { home: to('home', { at: 'top' }), shop: to('home', { at: 'shop' }), tryon: to('tryon', { wear: null }), ring: cat('ring'), necklace: cat('necklace'), earring: cat('earring'), bracelet: cat('bracelet') }
};
}`;
module.exports={fs,path,live,outDir,boxes,src,P,KIND,METAL,MAT,JSP,INK,SUB,LINE,PAPER,WINE,ROSE,MIST,SERIF,SANS,MARK,won,pc,layer,files,scene,crop,fill,icon,svg,page,root,cartBtn,cartPanel,mark,header,footer,STORE};
if(require.main===module){ for(const f of ['main','detail','tryon']){ const m=path.join(__dirname,'pages',f+'.js'); if(fs.existsSync(m)){ const [n,h]=require(m); fs.writeFileSync(path.join(outDir,n),h); console.log(n,h.length); } } }
