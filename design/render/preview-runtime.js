// Local preview only: a tiny stand-in for the canvas runtime. Never uploaded to the canvas.
window.DCLogic = class { constructor() { this.props = {}; } setState(p) { const n = typeof p === 'function' ? p(this.state) : p; this.state = { ...this.state, ...n }; this.__draw(); } };
document.addEventListener('DOMContentLoaded', () => {
  const src = document.querySelector('x-dc');
  const helmet = src.querySelector('helmet');
  [...helmet.children].forEach((c) => document.head.appendChild(c));
  helmet.remove();
  const code = document.querySelector('script[data-dc-script]').textContent;
  const Comp = new Function('DCLogic', code + ';return Component')(window.DCLogic);
  const inst = new Comp();
  window.__dc = inst;
  const missing = (window.__missing = new Set());
  const look = (sc, p) => { const t = p.trim(); if (t === 'true') return true; if (t === 'false') return false; const v = t.split('.').reduce((o, k) => (o == null ? o : o[k]), sc); if (v === undefined) missing.add(t); return v; };
  const val = (sc, s) => { const whole = s.match(/^\{\{([^}]+)\}\}$/); return whole ? look(sc, whole[1]) : s.replace(/\{\{([^}]+)\}\}/g, (_, p) => look(sc, p)); };
  const build = (node, sc, out) => {
    if (node.nodeType === 3) { out.appendChild(document.createTextNode(val(sc, node.textContent.replace(/^\s*\n\s*$/, '')) ?? '')); return; }
    if (node.nodeType !== 1) return;
    const tag = node.localName;
    if (tag === 'sc-if') { if (val(sc, node.getAttribute('value'))) node.childNodes.forEach((c) => build(c, sc, out)); return; }
    if (tag === 'sc-for') { (val(sc, node.getAttribute('list')) || []).forEach((it, i) => node.childNodes.forEach((c) => build(c, { ...sc, [node.getAttribute('as')]: it, $index: i }, out))); return; }
    const el = document.createElementNS(node.namespaceURI, node.localName);
    for (const a of node.attributes) {
      const v = val(sc, a.value);
      if (/^on/i.test(a.name)) { let ev = a.name.slice(2).toLowerCase(); if (ev === 'change' && /^(range|text|tel|email)$/.test(node.type)) ev = 'input'; el.addEventListener(ev, v); }
      else if (a.name === 'disabled' || a.name === 'checked') { if (v) el[a.name] = true; }
      else el.setAttribute(a.name, v);
    }
    node.childNodes.forEach((c) => build(c, sc, el));
    out.appendChild(el);
  };
  const host = document.createElement('div');
  src.replaceWith(host);
  inst.__draw = () => { const f = document.createDocumentFragment(); const sc = inst.renderVals(); src.childNodes.forEach((c) => build(c, sc, f)); host.replaceChildren(f); };
  inst.__draw();
});
