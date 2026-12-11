/* utilidades comuns: API, cores dos temas e molas (spring) em Web Animations API */
window.Aula = (() => {
  const CORES = {nicho:'#ff2e4d',comunidade:'#ffa53d',persona:'#e04cff',tendencia:'#8a6bff',algoritmo:'#22c3ea',
    roteiro:'#ff4d8d',gravacao:'#4d6bff',edicao:'#b43cf0',ia:'#3de0c0',mercado:'#ffd23f'};
  const ORDEM = ['nicho','comunidade','persona','tendencia','algoritmo','roteiro','gravacao','edicao','ia','mercado'];
  const cor = k => CORES[k] || '#ff2e4d';
  const j = async (u, o) => { const r = await fetch(u, o); if (!r.ok) throw Object.assign(new Error(r.status), {status:r.status, resp:r}); return r; };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  /* mola amortecida normalizada 0→1; devolve amostras (podem passar de 1 = overshoot) */
  function mola(rigidez = 170, amort = 17, massa = 1) {
    const dt = 1/60, out = [0]; let x = 0, v = 0;
    for (let i = 0; i < 240; i++) {
      const a = (-rigidez * (x - 1) - amort * v) / massa;
      v += a * dt; x += v * dt; out.push(x);
      if (i > 8 && Math.abs(x - 1) < .0008 && Math.abs(v) < .01) break;
    }
    out[out.length - 1] = 1;
    return out;
  }
  const cache = {};
  const amostras = (k, a, m) => cache[`${k}|${a}|${m}`] ??= mola(k, a, m);
  const lerp = (a, b, p) => a + (b - a) * p;
  const tf = e => `translate(${e.x}px,${e.y}px) rotate(${e.r}deg) scale(${e.s})`;

  /* anima el de estado de→para com mola. estado = {x,y,r,s}. grava el.__e e o transform final */
  function voar(el, para, {rigidez = 150, amort = 15, atraso = 0, massa = 1} = {}) {
    const de = el.__e || {x:0,y:0,r:0,s:1};
    const am = amostras(rigidez, amort, massa);
    const frames = am.map(p => ({transform: tf({x:lerp(de.x,para.x,p), y:lerp(de.y,para.y,p), r:lerp(de.r,para.r,p), s:Math.max(0.01,lerp(de.s,para.s,p))})}));
    el.getAnimations().filter(a => a.id === 'voo').forEach(a => a.cancel());
    const anim = el.animate(frames, {duration: (am.length - 1) / 60 * 1000, delay: atraso, easing: 'linear', fill: 'both', id: 'voo'});
    el.__e = {...para};
    anim.finished.then(() => { if (el.__e && el.__e.x === para.x && el.__e.y === para.y) { el.style.transform = tf(para); anim.cancel(); } }).catch(() => {});
    return anim;
  }
  function pousar(el, e) { el.__e = {...e}; el.style.transform = tf(e); }
  const rnd = (a, b) => a + Math.random() * (b - a);
  function toast(msg, ms = 2600) {
    let t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('on'), ms);
  }
  return {CORES, ORDEM, cor, j, esc, voar, pousar, rnd, tf, toast, lerp};
})();
