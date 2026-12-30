const B=require('../build.js'); const {P,KIND,METAL,INK,SUB,LINE,PAPER,WINE,ROSE,SERIF,won,layer,files,scene,fill,src,svg,page,root,cartBtn,cartPanel,mark,JSP,STORE}=B;
const metals=['gold','white','rose'],SW={gold:'#E3BE72',white:'#D5D7D8',rose:'#E3A78F'},TONES=['light','medium','deep'],SKIN={light:['밝은 톤','#E9C0AB'],medium:['중간 톤','#C48F6E'],deep:['어두운 톤','#875338']};
const H=+(process.env.H_TRYON||1130);
const base=(s)=>TONES.map(t=>`<img src="${src(s+'_'+t)}" alt="${s==='bust'?'목과 귀가 보이는 정면 모델 일러스트':'손등이 보이는 손 일러스트'}" draggable="false" style="${fill}; display: {{tone.${t}}}; pointer-events: none">`).join('\n');
// each worn piece gets a stage-sized wrapper, so the transform can be written in stage percentages
const wrap=(tf,inner)=>`<div style="position: absolute; inset: 0; pointer-events: none; transform-origin: {{tf.${tf}.o}}; transform: {{tf.${tf}.t}}">${inner}</div>`;
const by=id=>P.find(p=>p.id===id);
const on=(id,m,inner)=>`<div style="position: absolute; inset: 0; display: {{on.${id}_${m}}}">${inner}</div>`;
const bustLayers=[
 wrap('neck',on('pearl','all',layer('l_pearl'))+metals.map(m=>on('pendant',m,layer('l_pendant_'+m))).join('')),
 ...['L','R'].map(s=>wrap('ear'+s,['drop','hoop'].map(id=>metals.map(m=>on(id,m,layer(`l_${id}_${m}_${s}`))).join('')).join('')))].join('\n');
const handLayers=[wrap('wrist',['bangle','beads'].map(id=>metals.map(m=>on(id,m,layer(`l_${id}_${m}`))).join('')).join('')),wrap('finger',['solitaire','twist'].map(id=>metals.map(m=>on(id,m,layer(`l_${id}_${m}`))).join('')).join(''))].join('\n');
const item=p=>`<button type="button" onClick="{{ it.${p.id}.toggle }}" aria-pressed="{{ it.${p.id}.on }}" style="display: flex; align-items: center; gap: 14px; padding: 8px; min-width: 0; background: {{it.${p.id}.bg}}; border: 1px solid {{it.${p.id}.line}}; color: ${INK}; text-align: left"><img src="${src('p_'+p.id)}" alt="" style="width: 72px; height: 90px; object-fit: cover; flex: none"><span style="display: flex; flex-direction: column; gap: 2px; min-width: 0"><span style="font-size: 16px; font-weight: 500; line-height: 1.4">${p.name}</span><span style="font-size: 15px">${won(p.price)}원</span><span style="font-size: 14px; color: ${WINE}; min-height: 22px">{{it.${p.id}.label}}</span></span></button>`;
const group=(k)=>`<div style="display: flex; flex-direction: column; gap: 10px"><h2 style="margin: 0; font-size: 16px; font-weight: 500">${KIND[k]}</h2><div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr)); gap: 10px">${P.filter(p=>p.kind===k).map(item).join('\n')}</div></div>`;
const seg=(o,fs=17)=>`<button type="button" onClick="{{ ${o}.pick }}" aria-pressed="{{ ${o}.on }}" style="height: 48px; padding: 0; background: none; border: 0; border-bottom: 2px solid {{${o}.line}}; color: {{${o}.color}}; font-size: ${fs}px; font-weight: 500">{{${o}.label}}</button>`;
const body=`<div style="${root}">
<header style="position: relative; z-index: 20; border-bottom: 1px solid ${LINE}">
<div class="wrap hd3" style="max-width: 1360px; margin: 0 auto; box-sizing: border-box; padding: 14px 40px; display: grid; grid-template-columns: minmax(max-content, 1fr) auto minmax(max-content, 1fr); align-items: center; gap: 0 24px">
<a href="{{ href.shop }}" onClick="{{ nav.shop }}" style="display: inline-flex; align-items: center; gap: 8px; height: 44px; font-size: 15px; font-weight: 500">${svg('back',20)}<span>쇼핑 계속하기</span></a>
${mark(27)}
<div style="display: flex; justify-content: flex-end">${cartBtn}</div>
</div>
${cartPanel}
</header>

<main class="wrap" style="max-width: 1360px; margin: 0 auto; box-sizing: border-box; padding: 32px 40px 88px; display: flex; flex-wrap: wrap; align-items: flex-start; gap: 48px 72px">
<div style="flex: 1 1 560px; min-width: 0; max-width: 100%; display: flex; flex-direction: column; gap: 16px">
<div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0 32px">
<div role="group" aria-label="걸칠 부위" style="display: flex; gap: 24px">${seg('sc.face')}${seg('sc.hand')}</div>
<div role="group" aria-label="누구에게 걸칠지" style="display: flex; gap: 24px">${seg('md.model')}${seg('md.photo')}</div>
</div>

<div style="position: relative; width: 100%; aspect-ratio: 5 / 6; overflow: hidden; background: #DCCFD3">
<div onPointerMove="{{ dragMove }}" onPointerUp="{{ dragEnd }}" onPointerCancel="{{ dragEnd }}" style="position: absolute; inset: 0; transform-origin: {{zoomO}}; transform: scale({{zoom}}); touch-action: {{touch}}; user-select: none">
<sc-if value="{{ hasPhoto }}" hint-placeholder-val="{{ false }}"><img src="{{ photo }}" alt="내가 올린 사진" draggable="false" style="${fill}; pointer-events: none"></sc-if>
<div style="position: absolute; inset: 0; display: {{d.bustModel}}">
${base('bust')}
</div>
<div style="position: absolute; inset: 0; display: {{d.handModel}}">
${base('hand')}
</div>
<div role="img" aria-label="{{wornLabel}}" style="position: absolute; inset: 0; pointer-events: none; opacity: {{shown}}">
<div style="position: absolute; inset: 0; display: {{d.bustWorn}}">
${bustLayers}
</div>
<div style="position: absolute; inset: 0; display: {{d.handWorn}}">
${handLayers}
</div>
</div>
<sc-if value="{{ showDots }}" hint-placeholder-val="{{ false }}">
<sc-for list="{{ dots }}" as="dot" hint-placeholder-count="3">
<button type="button" onPointerDown="{{ dot.down }}" onKeyDown="{{ dot.key }}" aria-label="{{dot.label}}. 끌거나 방향키로 옮기기" style="position: absolute; left: {{dot.x}}; top: {{dot.y}}; width: 44px; height: 44px; margin: -22px 0 0 -22px; padding: 0; background: none; border: 0; cursor: grab; touch-action: none; transform: scale({{dot.k}})"><span aria-hidden="true" style="position: absolute; inset: 6px; border-radius: 50%; border: 2px solid #FFFFFF; box-shadow: 0 0 0 1px ${INK}, inset 0 0 0 1px ${INK}"></span><span aria-hidden="true" style="position: absolute; left: 50%; top: 50%; width: 6px; height: 6px; margin: -3px 0 0 -3px; border-radius: 50%; background: ${WINE}; box-shadow: 0 0 0 1.5px #FFFFFF"></span></button>
</sc-for>
</sc-if>
</div>
<sc-if value="{{ needPhoto }}" hint-placeholder-val="{{ false }}">
<label style="position: absolute; inset: 0; box-sizing: border-box; padding: 40px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 16px; background: ${ROSE}; text-align: center; cursor: pointer">
${svg('cam',36)}
<span style="font-family: ${SERIF}; font-size: 30px; line-height: 1.4">사진을 올려 주세요</span>
<span style="max-width: 24em; font-size: 16px; line-height: 1.7">{{photoGuide}}</span>
<span style="display: inline-flex; align-items: center; height: 52px; padding: 0 32px; margin-top: 8px; background: ${WINE}; color: #FFFFFF; font-size: 16px; font-weight: 500">사진 고르기</span>
<span style="font-size: 14px; color: ${SUB}">사진은 이 화면에서만 쓰이고 저장되지 않습니다.</span>
<span aria-live="polite" style="font-size: 15px; color: ${WINE}; min-height: 24px">{{photoError}}</span>
<input type="file" accept="image/*" aria-label="시착할 사진 고르기" onChange="{{ upload }}" style="position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer">
</label>
</sc-if>
</div>

<div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px 24px">
<div role="group" aria-label="확대할 곳" style="display: flex; gap: 8px">
<sc-for list="{{ zooms }}" as="z" hint-placeholder-count="3"><button type="button" onClick="{{ z.pick }}" aria-pressed="{{ z.on }}" style="height: 44px; padding: 0 18px; background: {{z.bg}}; border: 1px solid {{z.line}}; color: {{z.color}}; font-size: 15px">{{z.label}}</button></sc-for>
</div>
<button type="button" onClick="{{ toggleShown }}" aria-pressed="{{ isHidden }}" style="height: 44px; padding: 0; background: none; border: 0; border-bottom: 1px solid ${INK}; color: ${INK}; font-size: 15px">{{shownLabel}}</button>
<sc-if value="{{ isModel }}" hint-placeholder-val="{{ true }}">
<div role="group" aria-label="모델 피부 톤" style="display: flex; gap: 4px">
${TONES.map(t=>`<button type="button" onClick="{{ sk.${t}.pick }}" aria-pressed="{{ sk.${t}.on }}" aria-label="${SKIN[t][0]}" style="width: 44px; height: 44px; padding: 5px; box-sizing: border-box; background: none; border: 1px solid {{sk.${t}.line}}; border-radius: 50%"><span style="display: block; width: 100%; height: 100%; border-radius: 50%; background: ${SKIN[t][1]}"></span></button>`).join('')}
</div>
</sc-if>
</div>

<sc-if value="{{ hasPhoto }}" hint-placeholder-val="{{ false }}">
<div style="display: flex; flex-direction: column; gap: 16px; padding: 24px; background: ${ROSE}">
<div style="display: flex; flex-direction: column; gap: 4px"><h2 style="margin: 0; font-size: 17px; font-weight: 500">{{fitTitle}}</h2><p style="margin: 0; font-size: 15px; line-height: 1.7">{{fitGuide}}</p></div>
<label style="display: flex; align-items: center; gap: 16px; min-height: 44px; font-size: 15px"><span style="flex: none">주얼리 크기</span><input type="range" min="0.6" max="1.6" step="0.01" value="{{ size }}" onChange="{{ setSize }}" style="flex: 1; min-width: 0; height: 44px; margin: 0; accent-color: ${WINE}"></label>
<div style="display: flex; flex-wrap: wrap; gap: 8px 24px">
<button type="button" onClick="{{ toggleDots }}" aria-pressed="{{ showDots }}" style="height: 48px; padding: 0 24px; background: ${WINE}; border: 0; color: #FFFFFF; font-size: 15px; font-weight: 500">{{dotsLabel}}</button>
<button type="button" onClick="{{ resetDots }}" style="height: 48px; padding: 0; background: none; border: 0; border-bottom: 1px solid ${INK}; color: ${INK}; font-size: 15px">처음 위치로</button>
<label style="position: relative; display: inline-flex; align-items: center; height: 48px; box-sizing: border-box; border-bottom: 1px solid ${INK}; font-size: 15px; overflow: hidden">다른 사진 고르기<input type="file" accept="image/*" aria-label="다른 사진 고르기" onChange="{{ upload }}" style="position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer"></label>
</div>
</div>
</sc-if>
</div>

<div style="flex: 1 1 440px; min-width: 0; display: flex; flex-direction: column; gap: 32px">
<div style="display: flex; flex-direction: column; gap: 8px">
<h1 style="margin: 0; font-family: ${SERIF}; font-weight: 400; font-size: clamp(34px, 3.4vw, 48px); line-height: 1.3; letter-spacing: -0.01em">가상 시착</h1>
<p style="margin: 0; font-size: 17px; line-height: 1.7">누르면 바로 걸쳐지고, 한 번 더 누르면 벗을 수 있어요.</p>
</div>
<div style="display: {{d.bustList}}; flex-direction: column; gap: 28px">
${group('necklace')}
${group('earring')}
</div>
<div style="display: {{d.handList}}; flex-direction: column; gap: 28px">
${group('ring')}
${group('bracelet')}
</div>
<div style="display: flex; flex-direction: column; gap: 10px">
<h2 style="margin: 0; font-size: 16px; font-weight: 500">소재 색상</h2>
<div style="display: flex; flex-wrap: wrap; gap: 8px">
${metals.map(m=>`<button type="button" onClick="{{ mt.${m}.pick }}" aria-pressed="{{ mt.${m}.on }}" style="height: 48px; padding: 0 18px 0 12px; display: flex; align-items: center; gap: 10px; background: none; border: 1px solid {{mt.${m}.line}}; color: ${INK}; font-size: 15px"><span style="width: 22px; height: 22px; border-radius: 50%; background: ${SW[m]}"></span>${METAL[m]}</button>`).join('\n')}
</div>
</div>
<div style="display: flex; flex-direction: column; gap: 16px; padding-top: 24px; border-top: 1px solid ${INK}">
<div aria-live="polite" style="display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 4px 24px"><p style="margin: 0; font-size: 17px; font-weight: 500">걸친 주얼리 {{wornCount}}개</p><p style="margin: 0; font-size: 30px; font-weight: 500; line-height: 1.2">{{total}}원</p></div>
<p style="margin: 0; font-size: 15px; line-height: 1.7; color: ${SUB}">{{wornNames}}</p>
<button type="button" onClick="{{ addAll }}" disabled="{{ nothing }}" style="height: 58px; background: {{addBg}}; border: 0; color: #FFFFFF; font-size: 17px; font-weight: 500">{{addLabel}}</button>
<p aria-live="polite" style="margin: 0; font-size: 15px; color: ${WINE}; min-height: 24px">{{addNote}}</p>
</div>
</div>
</main>
</div>`;
const script=`class Component extends DCLogic {
state = { scene: 'face', mode: 'model', metal: 'gold', skin: 'light', zoom: 'all', hidden: false, dots: true, size: 1, err: '', note: '', cart: [],
worn: { necklace: 'pendant', earring: 'drop', ring: 'solitaire', bracelet: 'beads' }, photos: { face: null, hand: null }, pts: { face: null, hand: null } };
items = ${JSP};
// where the same points sit on the rendered model, as fractions of the 5:6 stage
model = {
face: { earL: [0.2218, 0.0955], earR: [0.7782, 0.0955], neck: [0.5, 0.7193] },
hand: { fingerL: [0.3863, 0.3366], fingerR: [0.4637, 0.3422], wristL: [0.2661, 0.8476], wristR: [0.4947, 0.8784] }
};
start = {
face: { earL: [0.36, 0.42], earR: [0.64, 0.42], neck: [0.5, 0.74] },
hand: { fingerL: [0.4, 0.4], fingerR: [0.47, 0.405], wristL: [0.33, 0.85], wristR: [0.6, 0.85] }
};
names = { earL: '화면 왼쪽 귓불', earR: '화면 오른쪽 귓불', neck: '목 아래 가운데', fingerL: '반지 낄 마디 왼쪽 끝', fingerR: '반지 낄 마디 오른쪽 끝', wristL: '손목 왼쪽 끝', wristR: '손목 오른쪽 끝' };
${STORE}
componentDidMount() {
const next = { cart: this.savedCart() }, from = this.props.onNav ? { wear: this.props.wear, wearMetal: this.props.wearMetal, mode: this.props.startMode } : this.load('go', null) || {};
if (!this.props.onNav) this.save('go', null);
if (from.mode === 'photo') next.mode = 'photo';
const wear = from.wear;
if (Array.isArray(wear) && wear.length) {
const list = this.items.filter((p) => wear.includes(p.id));
if (list.length) {
const worn = { necklace: null, earring: null, ring: null, bracelet: null };
list.forEach((p) => { worn[p.kind] = p.id; });
next.worn = worn; next.metal = from.wearMetal || list[0].metal;
next.scene = list[0].kind === 'ring' || list[0].kind === 'bracelet' ? 'hand' : 'face';
}
}
this.setState(next);
}
fit(from, to, at, dest) {
const a = [(from[1][0] - from[0][0]) * 5, (from[1][1] - from[0][1]) * 6], b = [(to[1][0] - to[0][0]) * 5, (to[1][1] - to[0][1]) * 6];
const s = Math.hypot(b[0], b[1]) / Math.hypot(a[0], a[1]) * this.state.size, r = Math.atan2(b[1], b[0]) - Math.atan2(a[1], a[0]);
return { o: at[0] * 100 + '% ' + at[1] * 100 + '%', t: 'translate(' + ((dest[0] - at[0]) * 100).toFixed(3) + '%, ' + ((dest[1] - at[1]) * 100).toFixed(3) + '%) rotate(' + r.toFixed(4) + 'rad) scale(' + Math.max(0.02, s).toFixed(4) + ')' };
}
points() { const s = this.state; return s.pts[s.scene] || this.start[s.scene]; }
move(k, x, y) {
const c = (v) => Math.min(1, Math.max(0, v));
this.setState((s) => ({ pts: { ...s.pts, [s.scene]: { ...(s.pts[s.scene] || this.start[s.scene]), [k]: [c(x), c(y)] } } }));
}
renderVals() {
const st = this.state, W = '${WINE}', I = '${INK}', S = '${SUB}', off = '#D3C2C7';
const face = st.scene === 'face', photo = st.mode === 'photo' ? st.photos[st.scene] : null, isModel = st.mode === 'model';
const kinds = face ? ['necklace', 'earring'] : ['ring', 'bracelet'];
const wornItems = this.items.filter((p) => st.worn[p.kind] === p.id);
const on = { pearl_all: st.worn.necklace === 'pearl' ? 'block' : 'none' }, it = {};
this.items.forEach((p) => {
const sel = st.worn[p.kind] === p.id;
['gold', 'white', 'rose'].forEach((m) => { on[p.id + '_' + m] = sel && st.metal === m ? 'block' : 'none'; });
it[p.id] = { on: sel, line: sel ? W : off, bg: sel ? '${ROSE}' : 'transparent', label: sel ? '착용 중' : '', toggle: () => this.setState({ worn: { ...st.worn, [p.kind]: sel ? null : p.id }, hidden: false, note: '' }) };
});
const F = this.model.face, N = this.model.hand, still = { o: '50% 50%', t: 'none' };
let tf = { neck: still, earL: still, earR: still, finger: still, wrist: still };
if (photo) {
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const u = st.pts[st.scene] || this.start[st.scene];
if (face) { const f = [F.earL, F.earR], t = [u.earL, u.earR]; tf = { ...tf, neck: this.fit(f, t, F.neck, u.neck), earL: this.fit(f, t, F.earL, u.earL), earR: this.fit(f, t, F.earR, u.earR) }; }
else { const f = [N.fingerL, N.fingerR], w = [N.wristL, N.wristR]; tf = { ...tf, finger: this.fit(f, [u.fingerL, u.fingerR], mid(f[0], f[1]), mid(u.fingerL, u.fingerR)), wrist: this.fit(w, [u.wristL, u.wristR], mid(w[0], w[1]), mid(u.wristL, u.wristR)) }; }
}
const u = photo ? this.points() : this.model[st.scene];
const spot = { all: [0.5, 0.5, 1], neck: face ? [u.neck[0], u.neck[1] + (photo ? 0.06 : 0.12), 1.9] : null, ear: face ? [u.earL[0], u.earL[1] + 0.03, 2.8] : null, ring: face ? null : [(u.fingerL[0] + u.fingerR[0]) / 2, (u.fingerL[1] + u.fingerR[1]) / 2, 2.8], wrist: face ? null : [(u.wristL[0] + u.wristR[0]) / 2, (u.wristL[1] + u.wristR[1]) / 2, 1.9] };
const z = spot[st.zoom] || spot.all;
const origin = (v) => (z[2] === 1 ? 50 : Math.min(100, Math.max(0, (v * z[2] - 0.5) / (z[2] - 1) * 100)));
const seg = (label, is, patch) => ({ label: label, on: is, line: is ? W : 'transparent', color: is ? I : S, pick: () => this.setState(patch) });
const flex = (v) => (v ? 'flex' : 'none'), block = (v) => (v ? 'block' : 'none');
const showDots = !!photo && st.dots;
return {
...this.cartVals(), ...this.linkVals(), on: on, it: it, tf: tf, photo: photo, hasPhoto: !!photo, needPhoto: st.mode === 'photo' && !photo, isModel: isModel,
d: { bustModel: block(isModel && face), handModel: block(isModel && !face), bustWorn: block(face), handWorn: block(!face), bustList: flex(face), handList: flex(!face) },
tone: { light: block(st.skin === 'light'), medium: block(st.skin === 'medium'), deep: block(st.skin === 'deep') },
sc: { face: seg('목·귀', face, { scene: 'face', zoom: 'all', err: '' }), hand: seg('손·손목', !face, { scene: 'hand', zoom: 'all', err: '' }) },
md: { model: seg('모델', isModel, { mode: 'model' }), photo: seg('내 사진', !isModel, { mode: 'photo' }) },
zoom: z[2], zoomO: origin(z[0]) + '% ' + origin(z[1]) + '%',
zooms: (face ? [['all', '전체'], ['neck', '목걸이'], ['ear', '귀걸이']] : [['all', '전체'], ['ring', '반지'], ['wrist', '팔찌']]).map((q) => ({ label: q[1], on: st.zoom === q[0], bg: st.zoom === q[0] ? I : 'transparent', color: st.zoom === q[0] ? '#FFFFFF' : I, line: st.zoom === q[0] ? I : off, pick: () => this.setState({ zoom: q[0] }) })),
shown: st.hidden ? 0 : 1, isHidden: st.hidden, shownLabel: st.hidden ? '다시 걸치기' : '벗은 모습 보기', toggleShown: () => this.setState({ hidden: !st.hidden }),
mt: ['gold', 'white', 'rose'].reduce((o, m) => { o[m] = { on: st.metal === m, line: st.metal === m ? W : off, pick: () => this.setState({ metal: m }) }; return o; }, {}),
sk: ['light', 'medium', 'deep'].reduce((o, m) => { o[m] = { on: st.skin === m, line: st.skin === m ? W : off, pick: () => this.setState({ skin: m }) }; return o; }, {}),
photoGuide: face ? '정면을 보고, 양쪽 귓불과 목 아래가 함께 보이는 사진이 가장 잘 맞습니다.' : '손등이 위로 오고, 손가락과 손목이 함께 보이는 사진이 가장 잘 맞습니다.',
photoError: st.err,
fitTitle: face ? '점 세 개를 맞춰 주세요' : '점 네 개를 맞춰 주세요',
fitGuide: face ? '점을 끌어 양쪽 귓불과 목 아래 가운데에 놓으면 크기와 각도가 함께 맞춰집니다.' : '점을 끌어 반지 낄 마디의 양 끝과 손목의 양 끝에 놓으면 크기와 각도가 함께 맞춰집니다.',
size: st.size, setSize: (e) => this.setState({ size: Number(e.target.value) }),
showDots: showDots, dotsLabel: st.dots ? '다 맞췄어요' : '점 다시 맞추기', toggleDots: () => this.setState({ dots: !st.dots }),
resetDots: () => this.setState({ pts: { ...st.pts, [st.scene]: null }, size: 1, dots: true }),
touch: showDots ? 'none' : 'auto',
dots: photo ? Object.keys(this.start[st.scene]).map((k) => ({
label: this.names[k], x: u[k][0] * 100 + '%', y: u[k][1] * 100 + '%', k: 1 / z[2],
down: (e) => { e.preventDefault(); const box = e.currentTarget.parentElement; this.drag = { k: k, box: box }; if (box.setPointerCapture) { try { box.setPointerCapture(e.pointerId); } catch (x) {} } },
key: (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); const q = e.shiftKey ? 0.02 : 0.004; this.move(k, u[k][0] + d[0] * q, u[k][1] + d[1] * q); }
})) : [],
dragMove: (e) => { const g = this.drag; if (!g) return; const r = e.currentTarget.getBoundingClientRect(); this.move(g.k, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); },
dragEnd: () => { this.drag = null; },
upload: (e) => {
const input = e.target, file = input.files && input.files[0];
if (!file) return;
const scene = st.scene, bad = () => this.setState({ err: '사진을 열지 못했어요. JPG나 PNG 파일로 다시 올려 주세요.' });
const reader = new FileReader();
reader.onload = () => { const probe = new Image(); probe.onload = () => this.setState((s) => ({ photos: { ...s.photos, [scene]: reader.result }, pts: { ...s.pts, [scene]: null }, dots: true, size: 1, zoom: 'all', err: '' })); probe.onerror = bad; probe.src = reader.result; };
reader.onerror = bad; reader.readAsDataURL(file); input.value = '';
},
wornCount: wornItems.length, total: this.won(wornItems.reduce((a, p) => a + p.price, 0)),
wornNames: wornItems.length ? wornItems.map((p) => p.name).join(', ') : '아직 걸친 주얼리가 없습니다.',
wornLabel: '착용 중: ' + (wornItems.filter((p) => kinds.includes(p.kind)).map((p) => p.name).join(', ') || '없음'),
nothing: !wornItems.length, addBg: wornItems.length ? W : '#8A7780', addLabel: '걸친 주얼리 모두 담기', addNote: st.note,
addAll: () => { const M = { gold: '골드', white: '실버', rose: '로즈골드' }; this.putCart(this.cartNow().concat(wornItems.map((p) => ({ id: p.id, opt: (p.id === 'pearl' ? '담수 진주' : M[st.metal]) + (p.kind === 'ring' ? ', 호수 선택 전' : '') })))); this.setState({ note: '장바구니에 ' + wornItems.length + '개를 담았습니다.' }); }
};
}
}`;
module.exports=['TryOn.dc.html',page('LUMIEL 가상 시착','',body,{$preview:{width:1440,height:H}},script)];
