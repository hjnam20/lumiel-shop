const B=require('../build.js'); const {P,KIND,METAL,INK,SUB,LINE,PAPER,WINE,ROSE,SERIF,won,layer,files,scene,crop,fill,src,svg,page,root,header,footer,JSP,STORE}=B;
const metals=['gold','white','rose'],SW={gold:'#E3BE72',white:'#D5D7D8',rose:'#E3A78F'};
const H=+(process.env.H_DETAIL||1980);
const stills=P.map(p=>`<img src="${src('p_'+p.id)}" alt="${p.name}" style="${fill}; display: {{pic.${p.id}}}">`).join('\n');
const worns=P.map(p=>`<div style="${crop(p.kind,1.25)}; display: {{pic.${p.id}}}"><img src="${src(scene(p.kind)+'_light')}" alt="${p.name} 착용 모습" style="${fill}">${p.id==='pearl'?layer('l_pearl'):metals.map(m=>`<div style="position: absolute; inset: 0; display: {{metalOn.${m}}}">${files(p.id,m).map(f=>layer(f)).join('')}</div>`).join('')}</div>`).join('\n');
const row=(k,v)=>`<div style="display: grid; grid-template-columns: 120px minmax(0, 1fr); gap: 16px; padding: 18px 0; border-top: 1px solid ${LINE}"><dt style="color: ${SUB}">${k}</dt><dd style="margin: 0">${v}</dd></div>`;
const rel=p=>`<article style="display: {{rel.${p.id}}}; flex-direction: column; gap: 12px; min-width: 0"><button type="button" onClick="{{ pick.${p.id} }}" aria-label="${p.name} 보기" style="position: relative; display: block; width: 100%; padding: 0; border: 0; aspect-ratio: 4 / 5; overflow: hidden; background: #DCCFD3"><img src="${src('p_'+p.id)}" alt="" style="${fill}"></button><div style="display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 2px 12px"><h3 style="margin: 0; font-size: 17px; font-weight: 500">${p.name}</h3><p style="margin: 0; font-size: 16px">${won(p.price)}원</p></div></article>`;
const body=`<div id="detail-top" style="${root}">
${header()}
<main class="wrap" style="max-width: 1360px; margin: 0 auto; box-sizing: border-box; padding: 32px 40px 104px; display: flex; flex-wrap: wrap; align-items: flex-start; gap: 48px 64px">
<div style="flex: 999 1 600px; min-width: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); gap: 8px">
<div style="position: relative; aspect-ratio: 4 / 5; overflow: hidden; background: #DCCFD3">
${stills}
</div>
<div style="position: relative; aspect-ratio: 4 / 5; overflow: hidden; background: #DCCFD3">
${worns}
<a href="{{ href.tryon }}" onClick="{{ wear }}" style="position: absolute; left: 16px; bottom: 16px; height: 44px; padding: 0 20px; display: flex; align-items: center; background: ${PAPER}; font-size: 15px; font-weight: 500">크게 시착해 보기</a>
</div>
</div>
<div style="flex: 1 1 380px; min-width: 0; display: flex; flex-direction: column; gap: 28px">
<div style="display: flex; flex-direction: column; gap: 12px">
<p style="margin: 0; font-size: 15px; color: ${SUB}">{{kindLabel}}</p>
<h1 style="margin: 0; font-family: ${SERIF}; font-weight: 400; font-size: clamp(32px, 3vw, 42px); line-height: 1.3; letter-spacing: -0.01em">{{name}}</h1>
<p style="margin: 0; font-size: 17px; line-height: 1.75">{{desc}}</p>
<p style="margin: 8px 0 0; font-size: 28px; font-weight: 500; line-height: 1.3">{{price}}원</p>
</div>
<sc-if value="{{ hasMetal }}" hint-placeholder-val="{{ true }}">
<div style="display: flex; flex-direction: column; gap: 12px">
<h2 style="margin: 0; font-size: 16px; font-weight: 500">소재 색상</h2>
<div style="display: flex; flex-wrap: wrap; gap: 8px">
${metals.map(m=>`<button type="button" onClick="{{ metal.${m}.pick }}" aria-pressed="{{ metal.${m}.on }}" style="height: 48px; padding: 0 18px 0 12px; display: flex; align-items: center; gap: 10px; background: none; border: 1px solid {{metal.${m}.line}}; color: ${INK}; font-size: 15px"><span style="width: 22px; height: 22px; border-radius: 50%; background: ${SW[m]}"></span>${METAL[m]}</button>`).join('\n')}
</div>
<p style="margin: 0; font-size: 14px; color: ${SUB}; min-height: 22px">{{metalNote}}</p>
</div>
</sc-if>
<sc-if value="{{ isRing }}" hint-placeholder-val="{{ true }}">
<div style="display: flex; flex-direction: column; gap: 12px">
<label for="ring-size" style="font-size: 16px; font-weight: 500">반지 호수</label>
<select id="ring-size" value="{{ size }}" onChange="{{ setSize }}" style="height: 52px; box-sizing: border-box; padding: 0 14px; background: ${PAPER}; border: 1px solid #A9949D; border-radius: 0; color: ${INK}; font-family: inherit; font-size: 16px">
<option value="">호수를 골라 주세요</option>
${Array.from({length:13},(_,i)=>`<option value="${i+7}">${i+7}호</option>`).join('')}
</select>
</div>
</sc-if>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(170px, 100%), 1fr)); gap: 10px">
<button type="button" onClick="{{ add }}" style="height: 58px; background: ${WINE}; border: 1px solid ${WINE}; color: #FFFFFF; font-size: 17px; font-weight: 500">{{addLabel}}</button>
<a href="{{ href.tryon }}" onClick="{{ wear }}" style="height: 58px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; border: 1px solid ${WINE}; color: ${WINE}; font-size: 17px; font-weight: 500">가상 시착하기</a>
</div>
<p aria-live="polite" style="margin: -12px 0 0; font-size: 15px; color: ${WINE}; min-height: 24px">{{addNote}}</p>
</div>
</main>

<section class="wrap" style="max-width: 1360px; margin: 0 auto; box-sizing: border-box; padding: 0 40px 104px; display: flex; flex-wrap: wrap; align-items: flex-start; gap: 32px 80px">
<h2 style="flex: 1 1 300px; margin: 0; font-family: ${SERIF}; font-weight: 400; font-size: clamp(28px, 2.6vw, 36px); line-height: 1.4">소재와 크기</h2>
<dl style="flex: 2 1 520px; min-width: 0; margin: 0; border-bottom: 1px solid ${LINE}; font-size: 16px">
${row('소재','{{metalLabel}} [순도와 도금 여부]')}
${row('크기','[가로 × 세로 mm]')}
${row('중량','[중량 g]')}
${row('배송','[배송 기간과 배송비]')}
</dl>
</section>

<section style="background: ${ROSE}">
<div class="wrap" style="max-width: 1360px; margin: 0 auto; box-sizing: border-box; padding: 88px 40px 104px; display: flex; flex-direction: column; gap: 36px">
<h2 style="margin: 0; font-family: ${SERIF}; font-weight: 400; font-size: clamp(28px, 2.6vw, 36px); line-height: 1.4">함께 걸치기 좋은 주얼리</h2>
<div class="cards" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(270px, 100%), 1fr)); gap: 40px 20px">
${P.map(rel).join('\n')}
</div>
</div>
</section>
${footer}
</div>`;
const script=`class Component extends DCLogic {
state = { id: 'solitaire', metal: 'gold', size: '', note: '', cart: [] };
items = ${JSP};
${STORE}
componentDidMount() {
const p = this.items.find((i) => i.id === this.props.openId) || this.items[0];
this.setState({ id: p.id, metal: p.metal, cart: this.savedCart() });
}
renderVals() {
const st = this.state, M = { gold: '골드', white: '실버', rose: '로즈골드' }, K = { ring: '반지', necklace: '목걸이', earring: '귀걸이', bracelet: '팔찌' };
const p = this.items.find((i) => i.id === st.id);
const link = this.linkVals(), mat = p.id === 'pearl' ? '담수 진주' : M[st.metal];
const pic = {}, rel = {}, pick = {}, metal = {}, metalOn = {};
const mates = { solitaire: ['twist', 'beads', 'pendant', 'drop'], twist: ['solitaire', 'bangle', 'hoop', 'pearl'], pendant: ['drop', 'hoop', 'solitaire', 'beads'], pearl: ['hoop', 'drop', 'twist', 'bangle'], hoop: ['pearl', 'pendant', 'twist', 'bangle'], drop: ['pendant', 'pearl', 'bangle', 'solitaire'], bangle: ['beads', 'twist', 'drop', 'pearl'], beads: ['bangle', 'solitaire', 'pendant', 'hoop'] }[p.id];
this.items.forEach((i) => {
pic[i.id] = i.id === p.id ? 'block' : 'none';
rel[i.id] = mates.includes(i.id) ? 'flex' : 'none';
pick[i.id] = () => { this.setState({ id: i.id, metal: i.metal, size: '', note: '' }); const t = document.getElementById('detail-top'); if (t) t.scrollIntoView(); };
});
Object.keys(M).forEach((m) => {
metalOn[m] = st.metal === m ? 'block' : 'none';
metal[m] = { on: st.metal === m, line: st.metal === m ? '${WINE}' : '#D3C2C7', pick: () => this.setState({ metal: m }) };
});
return {
...this.cartVals(), ...link, pic: pic, rel: rel, pick: pick, metal: metal, metalOn: metalOn,
name: p.name, desc: p.desc, kindLabel: K[p.kind], price: this.won(p.price),
hasMetal: p.id !== 'pearl', isRing: p.kind === 'ring',
metalLabel: mat,
metalNote: st.metal === p.metal ? '' : '제품 사진은 ' + M[p.metal] + '입니다. ' + M[st.metal] + '는 착용 사진에서 볼 수 있어요.',
size: st.size, setSize: (e) => this.setState({ size: e.target.value, note: '' }),
addLabel: '장바구니 담기', addNote: st.note,
add: () => {
if (p.kind === 'ring' && !st.size) { this.setState({ note: '반지 호수를 먼저 골라 주세요.' }); return; }
this.putCart(this.cartNow().concat({ id: p.id, opt: mat + (p.kind === 'ring' ? ', ' + st.size + '호' : '') })); this.setState({ note: '장바구니에 담았습니다.' });
},
wear: () => { const d = { wear: [p.id], wearMetal: st.metal }; if (this.props.onNav) this.props.onNav('tryon', d); else this.save('go', d); }
};
}
}`;
module.exports=['Detail.dc.html',page('LUMIEL 상품 상세','',body,{$preview:{width:1440,height:H}},script)];
