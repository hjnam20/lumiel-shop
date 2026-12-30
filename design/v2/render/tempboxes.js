// temporary layer positions, only so the layout can be checked while the real layers render
const fs = require('fs'), path = require('path');
const b = {}, W = 1500, H = 1800;
const s = (n, x, y, w, h) => { b[n] = { box: [Math.round(x * W), Math.round(y * H), Math.round(w * W), Math.round(h * H)], of: [W, H] }; };
for (const m of ['gold', 'white', 'rose']) {
  s('l_pendant_' + m, 0.2, 0.52, 0.6, 0.42);
  for (const k of ['drop', 'hoop']) { s('l_' + k + '_' + m + '_L', 0.19, 0.07, 0.05, 0.12); s('l_' + k + '_' + m + '_R', 0.76, 0.07, 0.05, 0.12); }
  s('l_solitaire_' + m, 0.38, 0.3, 0.09, 0.08);
  s('l_twist_' + m, 0.38, 0.32, 0.09, 0.04);
  s('l_bangle_' + m, 0.25, 0.82, 0.26, 0.12);
  s('l_beads_' + m, 0.25, 0.82, 0.26, 0.08);
}
s('l_pearl', 0.2, 0.5, 0.6, 0.38);
fs.writeFileSync(path.join(__dirname, 'boxes.json'), JSON.stringify(b));
console.log(Object.keys(b).length + ' boxes');
