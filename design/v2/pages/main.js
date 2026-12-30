const B=require('../build.js'); const {P,KIND,METAL,MAT,INK,SUB,LINE,PAPER,WINE,ROSE,MIST,SERIF,won,layer,files,scene,crop,fill,src,svg,page,root,header,footer,JSP,STORE}=B;
const card=p=>`<article style="display: {{show.${p.id}}}; flex-direction: column; gap: 14px; min-width: 0">
<div style="position: relative; aspect-ratio: 4 / 5; overflow: hidden; background: #DCCFD3">
<a href="#top" onClick="{{ open.${p.id} }}" aria-label="${p.name} 자세히 보기" style="position: absolute; inset: 0; display: block">
<img src="${src('p_'+p.id)}" alt="${p.id==='pearl'?p.name:METAL[p.metal]+' '+p.name}" style="${fill}; opacity: {{stillOn}}">
<span style="position: absolute; inset: 0; opacity: {{wornOn}}"><span style="${crop(p.kind,1.25)}; display: block"><img src="${src(scene(p.kind)+'_light')}" alt="" style="${fill}">${files(p.id,p.metal).map(f=>layer(f)).join('')}</span></span>
</a>
<button type="button" onClick="{{ like.${p.id}.toggle }}" aria-pressed="{{ like.${p.id}.on }}" aria-label="${p.name} 찜하기" style="position: absolute; top: 10px; right: 10px; width: 44px; height: 44px; padding: 0; background: rgba(252,250,250,.88); border: 0; border-radius: 50%; color: ${WINE}; display: flex; align-items: center; justify-content: center"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="{{like.${p.id}.fill}}" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M12 20.2C5.6 15.6 3 12.4 3 8.9 3 6.2 5.1 4.2 7.6 4.2c1.8 0 3.4 1 4.4 2.7 1-1.7 2.6-2.7 4.4-2.7C18.9 4.2 21 6.2 21 8.9c0 3.5-2.6 6.7-9 11.3z"></path></svg></button>
</div>
<div class="card-row" style="display: flex; align-items: flex-start; justify-content: space-between; gap: 12px">
<div style="display: flex; flex-direction: column; gap: 2px; min-width: 0">
<h3 style="margin: 0; font-size: 17px; font-weight: 500; line-height: 1.5"><a href="#top" onClick="{{ open.${p.id} }}">${p.name}</a></h3>
<p style="margin: 0; font-size: 14px; color: ${SUB}">${MAT(p)}</p>
<p style="margin: 0; font-size: 17px; line-height: 1.6">${won(p.price)}원</p>
</div>
<a href="#top" onClick="{{ wear.${p.id} }}" aria-label="${p.name} 시착해 보기" style="flex: none; height: 44px; box-sizing: border-box; padding: 0 16px; display: flex; align-items: center; justify-content: center; border: 1px solid ${WINE}; color: ${WINE}; font-size: 15px; font-weight: 500">시착</a>
</div>
</article>`;
const mini=p=>`<button type="button" onClick="{{ mini.${p.id}.toggle }}" aria-pressed="{{ mini.${p.id}.on }}" style="display: flex; align-items: center; gap: 14px; padding: 8px; background: ${PAPER}; border: 1px solid {{mini.${p.id}.line}}; color: ${INK}; text-align: left; min-width: 0"><img src="${src('p_'+p.id)}" alt="" style="width: 64px; height: 80px; object-fit: cover; flex: none"><span style="display: flex; flex-direction: column; gap: 2px; min-width: 0"><span style="font-size: 16px; font-weight: 500; line-height: 1.4">${p.name}</span><span style="font-size: 14px; color: ${WINE}; min-height: 22px">{{mini.${p.id}.label}}</span></span></button>`;
const by=id=>P.find(p=>p.id===id);
const gift=(t,id)=>`<a href="#top" onClick="{{ open.${id} }}" style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 24px; padding: 26px 0; border-top: 1px solid #CDBBC1"><span style="font-family: ${SERIF}; font-size: 26px; line-height: 1.4">${t}</span><span style="display: flex; align-items: center; gap: 16px; font-size: 16px">${by(id).name}${svg('arrow')}</span></a>`;
const pick=id=>`<a href="#top" onClick="{{ open.${id} }}" style="display: flex; align-items: baseline; justify-content: space-between; gap: 16px; padding: 16px 0; border-top: 1px solid #B4BFC8; font-size: 17px"><span style="font-weight: 500">${by(id).name}</span><span>${won(by(id).price)}원</span></a>`;
const H=+(process.env.H_MAIN||4900);
const body=`<div id="top" style="${root}">
<sc-if value="{{ isHome }}" hint-placeholder-val="{{ true }}">
${header()}
<section aria-label="LUMIEL 소개" style="position: relative; overflow: hidden; background: #E3C9CF; min-height: clamp(620px, 52vw, 860px); display: flex; flex-direction: column">
<img class="hero-img" src="${src('hero')}" alt="드롭 펜던트 목걸이와 티어드롭 귀걸이를 걸친 여성의 목선 일러스트" style="${fill}; object-position: 82% 40%">
<div class="hero-text" style="position: relative; z-index: 1; flex: 1; width: 100%; max-width: 1360px; margin: 0 auto; box-sizing: border-box; padding: 40px 40px 64px; display: flex; flex-direction: column; justify-content: center; align-items: flex-start; gap: 28px">
<h1 style="margin: 0; font-family: ${SERIF}; font-weight: 400; font-size: clamp(42px, 5.3vw, 78px); line-height: 1.28; letter-spacing: -0.02em">목선 위에<br>가장 작은 빛</h1>
<p style="margin: 0; max-width: 22em; font-size: 18px; line-height: 1.7">매일 걸치는 한 점부터 오래 간직할 한 점까지. 화면에서 먼저 걸쳐 보고 고르세요.</p>
<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px 28px">
<a href="#top" onClick="{{ nav.tryon }}" style="display: inline-flex; align-items: center; height: 56px; padding: 0 36px; background: ${WINE}; color: #FFFFFF; font-size: 17px; font-weight: 500">가상 시착하기</a>
<a href="#shop" style="display: inline-flex; align-items: center; height: 44px; font-size: 17px; font-weight: 500; border-bottom: 1px solid ${INK}">신상품 보기</a>
</div>
</div>
</section>

<section id="shop" class="wrap" style="max-width: 1360px; margin: 0 auto; box-sizing: border-box; padding: 104px 40px 120px; display: flex; flex-direction: column; gap: 40px">
<h2 style="margin: 0; font-family: ${SERIF}; font-weight: 400; font-size: clamp(32px, 3.2vw, 46px); line-height: 1.3; letter-spacing: -0.01em">이번 시즌 신상품</h2>
<div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 32px; border-bottom: 1px solid ${LINE}">
<div role="group" aria-label="카테고리" class="tabs" style="display: flex; flex-wrap: wrap; gap: 0 28px">
<sc-for list="{{ tabs }}" as="tab" hint-placeholder-count="5">
<button type="button" onClick="{{ tab.pick }}" aria-pressed="{{ tab.on }}" style="height: 52px; padding: 0; background: none; border: 0; border-bottom: 2px solid {{tab.line}}; color: {{tab.color}}; font-size: 17px; font-weight: 500">{{tab.label}}</button>
</sc-for>
</div>
<div role="group" aria-label="사진 종류" style="display: flex; align-items: center; gap: 20px">
<button type="button" onClick="{{ still.pick }}" aria-pressed="{{ still.on }}" style="height: 52px; padding: 0; background: none; border: 0; border-bottom: 2px solid {{still.line}}; color: {{still.color}}; font-size: 15px">제품컷</button>
<button type="button" onClick="{{ worn.pick }}" aria-pressed="{{ worn.on }}" style="height: 52px; padding: 0; background: none; border: 0; border-bottom: 2px solid {{worn.line}}; color: {{worn.color}}; font-size: 15px">착용컷</button>
</div>
</div>
<div class="cards" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(270px, 100%), 1fr)); gap: 56px 20px">
${P.map(card).join('\n')}
</div>
</section>

<section aria-label="가상 시착" style="background: ${ROSE}">
<div class="flush" style="max-width: 1680px; margin: 0 auto; box-sizing: border-box; padding: 0 max(40px, calc(50% - 640px)) 0 0; display: flex; flex-wrap: wrap; align-items: center; gap: 0 80px">
<div style="flex: 1 1 520px; min-width: 0">
<div style="position: relative; width: 100%; aspect-ratio: 5 / 6; overflow: hidden; background: #DCCFD3">
<img src="${src('bust_light')}" alt="목과 귀가 보이는 정면 모델 일러스트" style="${fill}">
<div style="position: absolute; inset: 0; opacity: {{mini.pendant.o}}">${layer('l_pendant_gold')}</div>
<div style="position: absolute; inset: 0; opacity: {{mini.pearl.o}}">${layer('l_pearl')}</div>
<div style="position: absolute; inset: 0; opacity: {{mini.drop.o}}">${layer('l_drop_gold_L')}${layer('l_drop_gold_R')}</div>
<div style="position: absolute; inset: 0; opacity: {{mini.hoop.o}}">${layer('l_hoop_gold_L')}${layer('l_hoop_gold_R')}</div>
</div>
</div>
<div class="pad" style="flex: 1 1 440px; min-width: 0; padding: 72px 0; display: flex; flex-direction: column; align-items: flex-start; gap: 32px">
<div style="display: flex; flex-direction: column; gap: 16px">
<h2 style="margin: 0; font-family: ${SERIF}; font-weight: 400; font-size: clamp(32px, 3.6vw, 52px); line-height: 1.32; letter-spacing: -0.01em">고르기 전에<br>먼저 걸쳐 보세요</h2>
<p style="margin: 0; max-width: 27em; font-size: 17px; line-height: 1.75">아래 주얼리를 누르면 모델에게 바로 걸쳐집니다. 내 사진을 올리면 귓불과 목에 점 세 개를 맞추는 것만으로 크기와 각도가 함께 맞춰집니다.</p>
</div>
<div role="group" aria-label="걸쳐 볼 주얼리" style="align-self: stretch; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(230px, 100%), 1fr)); gap: 10px">
${['pendant','pearl','drop','hoop'].map(id=>mini(by(id))).join('\n')}
</div>
<a href="#top" onClick="{{ tryPhoto }}" style="display: inline-flex; align-items: center; height: 56px; padding: 0 36px; background: ${WINE}; color: #FFFFFF; font-size: 17px; font-weight: 500">내 사진으로 시착하기</a>
</div>
</div>
</section>

<section aria-label="스타일링" style="background: ${MIST}">
<div class="flush" style="max-width: 1680px; margin: 0 auto; box-sizing: border-box; padding: 0 0 0 max(40px, calc(50% - 640px)); display: flex; flex-wrap: wrap-reverse; align-items: center; gap: 0 80px">
<div class="pad" style="flex: 1 1 400px; min-width: 0; padding: 72px 0; display: flex; flex-direction: column; gap: 32px">
<div style="display: flex; flex-direction: column; gap: 16px">
<h2 style="margin: 0; font-family: ${SERIF}; font-weight: 400; font-size: clamp(32px, 3.6vw, 52px); line-height: 1.32; letter-spacing: -0.01em">진주 곁에는<br>은빛 후프를</h2>
<p style="margin: 0; max-width: 25em; font-size: 17px; line-height: 1.75">알이 고른 담수 진주 한 줄에 귓불을 감싸는 작은 링. 차가운 은빛이 진주의 결을 또렷하게 살려 줍니다.</p>
</div>
<div style="display: flex; flex-direction: column; border-bottom: 1px solid #B4BFC8">
${pick('pearl')}
${pick('hoop')}
</div>
<a href="#top" onClick="{{ wearSet }}" style="align-self: flex-start; display: inline-flex; align-items: center; height: 44px; font-size: 17px; font-weight: 500; border-bottom: 1px solid ${INK}">이 조합으로 시착하기</a>
</div>
<div style="flex: 1 1 560px; min-width: 0"><img src="${src('profile')}" alt="진주 목걸이와 미니 후프 귀걸이를 걸친 여성의 옆모습 일러스트" style="display: block; width: 100%; aspect-ratio: 1 / 1; object-fit: cover"></div>
</div>
</section>

<section id="gift" class="wrap" style="max-width: 1360px; margin: 0 auto; box-sizing: border-box; padding: 112px 40px 120px; display: flex; flex-wrap: wrap; align-items: flex-start; gap: 40px 80px">
<h2 style="flex: 1 1 380px; margin: 0; font-family: ${SERIF}; font-weight: 400; font-size: clamp(32px, 3.2vw, 46px); line-height: 1.35; letter-spacing: -0.01em">마음을 전하는 날<br>어울리는 한 점</h2>
<div style="flex: 1.4 1 480px; min-width: 0; display: flex; flex-direction: column; border-bottom: 1px solid #CDBBC1">
${gift('기념일을 위한 선물','solitaire')}
${gift('생일 축하 선물','pendant')}
${gift('나에게 주는 선물','twist')}
</div>
</section>

${footer}
</sc-if>
<sc-if value="{{ isDetail }}" hint-placeholder-val="{{ false }}"><dc-import name="Detail" open-id="{{ openId }}" cart="{{ cart }}" on-cart="{{ onCart }}" on-nav="{{ onNav }}" hint-size="100%,2200px"></dc-import></sc-if>
<sc-if value="{{ isTryOn }}" hint-placeholder-val="{{ false }}"><dc-import name="TryOn" wear="{{ wearIds }}" wear-metal="{{ wearMetal }}" start-mode="{{ wearMode }}" cart="{{ cart }}" on-cart="{{ onCart }}" on-nav="{{ onNav }}" hint-size="100%,1130px"></dc-import></sc-if>
</div>`;
const css=`@media (max-width:900px){.flush{padding:0!important}.pad{padding:56px 20px!important}}
@media (max-width:760px){.hero-img{height:auto!important;aspect-ratio:1/1;bottom:auto!important;top:0!important}.hero-text{justify-content:flex-end!important;padding:calc(100vw + 36px) 20px 56px!important}.card-row{flex-direction:column!important;align-items:stretch!important}}
`;
const script=`class Component extends DCLogic {
state = { screen: 'home', at: 'top', visit: 0, openId: 'solitaire', wear: null, wearMetal: null, wearMode: 'model', filter: 'all', view: 'still', liked: [], mini: { necklace: 'pendant', earring: 'drop' }, cart: [] };
items = ${JSP};
${STORE}
componentDidMount() {
const from = this.load('go', null) || {};
this.save('go', null);
this.setState({ cart: this.savedCart(), liked: this.load('liked', []), filter: from.filter || 'all' });
}
componentDidUpdate() {
if ((this.seen || 0) === this.state.visit) return;
this.seen = this.state.visit;
const show = () => { const el = document.getElementById(this.state.at) || document.getElementById('top'); if (el) el.scrollIntoView(); };
show(); setTimeout(show, 80);
}
go(screen, d) {
const st = this.state;
this.setState({ screen: screen, at: d.at || 'top', visit: st.visit + 1, cartOpen: false, filter: d.filter || (d.at === 'top' ? 'all' : st.filter), openId: d.id || st.openId, wear: d.wear || null, wearMetal: d.wearMetal || null, wearMode: d.mode || 'model' });
}
renderVals() {
const st = this.state, W = '${WINE}', no = 'transparent';
const show = {}, open = {}, wear = {}, like = {}, mini = {};
this.items.forEach((p) => {
const on = st.liked.includes(p.id);
show[p.id] = st.filter === 'all' || st.filter === p.kind ? 'flex' : 'none';
open[p.id] = () => this.go('detail', { id: p.id });
wear[p.id] = () => this.go('tryon', { wear: [p.id], wearMetal: p.metal });
like[p.id] = { on: on, fill: on ? W : 'none', toggle: () => { const liked = on ? st.liked.filter((i) => i !== p.id) : st.liked.concat(p.id); this.save('liked', liked); this.setState({ liked: liked }); } };
const sel = st.mini[p.kind] === p.id;
mini[p.id] = { on: sel, o: sel ? 1 : 0, line: sel ? W : '#D3C2C7', label: sel ? '착용 중' : '', toggle: () => this.setState({ mini: { ...st.mini, [p.kind]: sel ? null : p.id } }) };
});
const seg = (v) => ({ on: st.view === v, line: st.view === v ? W : no, color: st.view === v ? '${INK}' : '${SUB}', pick: () => this.setState({ view: v }) });
return {
...this.cartVals(), ...this.linkVals(), show: show, open: open, wear: wear, like: like, mini: mini,
isHome: st.screen === 'home', isDetail: st.screen === 'detail', isTryOn: st.screen === 'tryon',
openId: st.openId, wearIds: st.wear, wearMetal: st.wearMetal, wearMode: st.wearMode, cart: st.cart,
onNav: (screen, d) => this.go(screen, d || {}), onCart: (cart) => this.setState({ cart: cart }),
wearSet: () => this.go('tryon', { wear: ['pearl', 'hoop'], wearMetal: 'white' }),
tryPhoto: () => this.go('tryon', { wear: [st.mini.necklace, st.mini.earring].filter(Boolean), wearMetal: 'gold', mode: 'photo' }),
stillOn: st.view === 'still' ? 1 : 0, wornOn: st.view === 'worn' ? 1 : 0,
still: seg('still'), worn: seg('worn'),
tabs: [['all', '전체'], ['ring', '반지'], ['necklace', '목걸이'], ['earring', '귀걸이'], ['bracelet', '팔찌']].map((t) => ({
label: t[1], on: st.filter === t[0], line: st.filter === t[0] ? W : no, color: st.filter === t[0] ? '${INK}' : '${SUB}', pick: () => this.setState({ filter: t[0] })
}))
};
}
}`;
module.exports=['Main.dc.html',page('LUMIEL 홈',css,body,{$preview:{width:1440,height:H}},script)];
