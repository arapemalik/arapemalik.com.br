(async () => {
  const {cor, j, esc, toast, ORDEM, lerp} = Aula;
  const $ = (s, r = document) => r.querySelector(s);
  const chave = new URLSearchParams(location.search).get('t') || 'nicho';
  const mundo = $('#mundo'), vista = $('#vista');
  document.documentElement.style.setProperty('--c', cor(chave));
  document.body.style.setProperty('--c', cor(chave));
  let doc, versao = null, edit = false, view = {x: 40, y: 20, k: 1}, zTop = 10, tSave = null, salvando = false, sujo = false;
  const els = new Map();   // id -> elemento
  const TIPOS = {texto: 'Texto', citacao: 'Citação', dado: 'Dado', grafico: 'Gráfico', exemplo: 'Exemplo', link: 'Link', imagem: 'Imagem', alerta: 'Alerta', pessoas: 'Pessoas', nichos: 'Nichos', exercicio: 'Exercício', refs: 'Referências'};
  const FIXOS = ['pessoas', 'nichos', 'exercicio', 'refs'];   // só nascem pelo arquivo; não aparecem no «+ bloco»
  const ONLINE = !!window.AULA_ONLINE, fluxo = () => innerWidth < 900;
  const LARG = {texto: 380, citacao: 380, dado: 380, grafico: 380, exemplo: 380, link: 380, imagem: 380, alerta: 380, pessoas: 1200, nichos: 1200, exercicio: 790, refs: 1200};
  const largura = b => b.col ? b.col * 380 + (b.col - 1) * 30 : LARG[b.tipo] || 380;
  const COLS = 3, COLW = 380, GAP = 30, X0 = 60, Y0 = 250;

  /* ---------- carregar ---------- */
  async function carregar() {
    try {
      const r = await j('/api/conteudo/' + chave);
      versao = r.headers.get('X-Versao'); doc = await r.json();
    } catch (e) {
      const meta = (await (await j('/api/temas')).json()).find(t => t.chave === chave) || {};
      doc = {chave, numero: meta.numero || '', titulo: meta.titulo || chave, resumo: meta.resumo || '', blocos: []}; versao = null;
    }
    doc.blocos ||= []; doc.lixeira ||= [];
    doc.blocos.forEach(b => { b.fontes ||= []; });
  }
  await carregar();

  /* ---------- sanitização do html simples ---------- */
  const OK = new Set(['P','UL','OL','LI','STRONG','EM','A','BR','B','I','SPAN','H4','BLOCKQUOTE','SMALL','CODE']);
  function limpa(h) {
    const t = document.createElement('template'); t.innerHTML = h || '';
    (function w(n) {
      [...n.childNodes].forEach(c => {
        if (c.nodeType !== 1) return;
        if (['SCRIPT','STYLE','IFRAME','OBJECT','EMBED'].includes(c.tagName)) return c.remove();
        if (c.tagName === 'DIV') { const p = document.createElement('p'); p.append(...c.childNodes); c.replaceWith(p); return w(p); }
        if (!OK.has(c.tagName)) { w(c); return c.replaceWith(...c.childNodes); }
        [...c.attributes].forEach(a => { if (!(c.tagName === 'A' && a.name === 'href' && /^(https?:|mailto:|\/)/.test(a.value))) c.removeAttribute(a.name); });
        if (c.tagName === 'A') { c.target = '_blank'; c.rel = 'noopener noreferrer'; }
        w(c);
      });
    })(t.content);
    return t.innerHTML;
  }
  const seguro = u => /^(https?:\/\/|\/|midia\/)/.test(u || '') ? u : '#';

  /* ---------- gráficos (SVG próprio) ---------- */
  const PAL = ['#120f1c', '#ff6a3d', '#52c7f2', '#c6f432', '#ff5d8f', '#9a86ff', '#1fd1bd', '#ffc23d'];
  const N = (tag, at, txt) => { return `<${tag} ${Object.entries(at).map(([k, v]) => `${k}="${esc(v)}"`).join(' ')}>${txt == null ? '' : esc(txt)}</${tag}>`; };
  const fmt = (v, u) => `${Number.isInteger(v) ? v : (+v.toFixed(2)).toString().replace('.', ',')}${u || ''}`;
  function graficoSVG(d, c) {
    d = d || {}; const rot = d.rotulos || [], val = (d.valores || []).map(Number), u = d.unidade || '';
    const n = Math.min(rot.length, val.length);
    if (!n || val.slice(0, n).some(v => !isFinite(v))) return `<svg viewBox="0 0 400 250"><text x="200" y="125" text-anchor="middle" font-size="14">sem dados</text></svg>`;
    const V = val.slice(0, n), R = rot.slice(0, n).map(String), max = Math.max(...V, 0) || 1, tipo = d.tipo || 'barra';
    const cut = (s, m) => s.length > m ? s.slice(0, m - 1) + '…' : s;
    let s = '';
    if (tipo === 'pizza') {
      const tot = V.reduce((a, b) => a + Math.max(b, 0), 0) || 1; let a0 = -Math.PI / 2; const cx = 105, cy = 125, r = 92;
      V.forEach((v, i) => {
        const a1 = a0 + Math.max(v, 0) / tot * Math.PI * 2, col = PAL[i % PAL.length];
        if (V.length === 1) s += N('circle', {cx, cy, r, fill: col, class: 'fat'});
        else { const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
          s += N('path', {d: `M${cx},${cy} L${x0},${y0} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1},${y1} Z`, fill: col, stroke: '#ffffff', 'stroke-width': 2, class: 'fat'}); }
        a0 = a1;
        const ly = 24 + i * 24; s += N('rect', {x: 225, y: ly - 10, width: 12, height: 12, fill: col, rx: 2}) + N('text', {x: 244, y: ly, 'font-size': 12}, `${cut(R[i], 14)} · ${fmt(v, u)}`);
      });
    } else {
      const L = 34, Rr = 392, T = 26, B = 196, w = Rr - L, h = B - T, st = w / n;
      s += N('line', {x1: L, y1: B, x2: Rr, y2: B, stroke: '#120f1c', 'stroke-width': 1.5});
      [.5, 1].forEach(f => s += N('line', {x1: L, y1: B - h * f, x2: Rr, y2: B - h * f, stroke: '#120f1c', 'stroke-opacity': .15, 'stroke-dasharray': '3 4'}));
      const xs = i => tipo === 'linha' ? L + 14 + (n === 1 ? (w - 28) / 2 : i * (w - 28) / (n - 1)) : L + st * (i + .5);
      if (tipo === 'linha') {
        const pts = V.map((v, i) => [xs(i), B - v / max * h]);
        const dl = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ',' + p[1]).join(' ');
        s += N('path', {d: `${dl} L${pts[n - 1][0]},${B} L${pts[0][0]},${B} Z`, fill: c, 'fill-opacity': .45});
        s += N('path', {d: dl, fill: 'none', stroke: '#120f1c', 'stroke-width': 3, 'stroke-linejoin': 'round', class: 'fio', pathLength: 1});
        pts.forEach((p, i) => s += N('circle', {cx: p[0], cy: p[1], r: 4.5, fill: '#ffffff', stroke: '#120f1c', 'stroke-width': 2.5, class: 'fat'}) + N('text', {x: p[0], y: p[1] - 11, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700}, fmt(V[i], u)));
      } else {
        const bw = Math.min(54, st * .64), imax = V.indexOf(Math.max(...V));
        V.forEach((v, i) => { const hh = Math.max(2, v / max * h), x = xs(i) - bw / 2;
          s += N('rect', {x, y: B - hh, width: bw, height: hh, fill: i === imax ? c : '#120f1c', stroke: '#120f1c', 'stroke-width': 1.5, rx: 2, class: 'bar'});
          s += N('text', {x: xs(i), y: B - hh - 6, 'text-anchor': 'middle', 'font-size': 11.5, 'font-weight': 700}, fmt(v, u)); });
      }
      R.forEach((r, i) => { const x = xs(i), rotar = n > 5; s += `<text x="${x}" y="${B + 16}" font-size="10.5" text-anchor="${rotar ? 'end' : 'middle'}" ${rotar ? `transform="rotate(-28 ${x} ${B + 16})"` : ''}>${esc(cut(r, rotar ? 16 : 12))}</text>`; });
    }
    return `<svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid meet" role="img" aria-label="gráfico">${s}</svg>`;
  }
  function animaGrafico(el) {
    const ease = {duration: 700, easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'backwards'};
    el.querySelectorAll('.bar').forEach((b, i) => { b.style.transformBox = 'fill-box'; b.style.transformOrigin = 'bottom'; b.animate([{transform: 'scaleY(0)'}, {transform: 'scaleY(1)'}], {...ease, delay: 200 + i * 70}); });
    el.querySelectorAll('.fio').forEach(p => { p.style.strokeDasharray = 1; p.animate([{strokeDashoffset: 1}, {strokeDashoffset: 0}], {duration: 900, delay: 250, easing: 'ease-out', fill: 'backwards'}); });
    el.querySelectorAll('.fat').forEach((p, i) => { p.style.transformBox = 'fill-box'; p.style.transformOrigin = 'center'; p.animate([{transform: 'scale(0)', opacity: 0}, {transform: 'scale(1)', opacity: 1}], {...ease, delay: 250 + i * 80}); });
  }

  /* ---------- blocos ---------- */
  const ed = (f, tag, cls, txt, extra = '') => `<${tag} class="${cls}" data-f="${f}" ${extra}>${esc(txt)}</${tag}>`;
  const ICO = {
    cor: '<circle cx="24" cy="18" r="11"/><circle cx="17" cy="30" r="11"/><circle cx="31" cy="30" r="11"/>',
    som: '<path d="M6 24h4M14 14v20M22 6v36M30 16v16M38 11v26M44 24h-2"/>',
    corte: '<circle cx="12" cy="12" r="6"/><circle cx="12" cy="36" r="6"/><path d="M17 16l25 20M17 32L42 12"/>',
    movimento: '<path d="M6 16h22M6 32h14M32 8l12 12-12 12M20 24h24" />',
    imagem: '<rect x="5" y="9" width="38" height="30" rx="3"/><circle cx="16" cy="19" r="4"/><path d="M6 35l12-10 8 6 8-9 9 9"/>',
    legenda: '<rect x="4" y="9" width="40" height="30" rx="4"/><path d="M11 25h12M27 25h10M11 32h20"/>',
    limpeza: '<path d="M30 5L20 24M12 24h18l4 18H8zM16 33v9M24 33v9"/>',
    formato: '<rect x="4" y="15" width="27" height="18" rx="2"/><rect x="33" y="8" width="12" height="32" rx="2"/>',
    camera: '<rect x="4" y="13" width="28" height="22" rx="4"/><path d="M32 21l12-6v18l-12-6z"/>',
    mic: '<rect x="17" y="4" width="14" height="24" rx="7"/><path d="M10 22a14 14 0 0028 0M24 36v8M16 44h16"/>',
    tela: '<rect x="4" y="7" width="40" height="27" rx="3"/><path d="M18 43h12M24 34v9"/>',
    capa: '<rect x="11" y="4" width="26" height="40" rx="4"/><path d="M17 28h14M17 34h9"/><circle cx="24" cy="16" r="5"/>',
    texto: '<path d="M8 12h32M8 22h32M8 32h20"/>',
    ideia: '<path d="M17 36h14M19 43h10M24 5a14 14 0 00-8 25v6h16v-6a14 14 0 00-8-25z"/>'};
  const LUZ = `<svg class="luz" viewBox="0 0 760 330" role="img" aria-label="Três luzes em volta de quem grava: principal a 45 graus, preenchimento mais fraco do outro lado e contraluz atrás">
    <path class="f1" d="M130 270L330 130 400 220z"/><path class="f2" d="M640 262L430 140 385 215z"/><path class="f3" d="M560 30L405 95 360 140z"/>
    <circle cx="380" cy="160" r="38"/><path d="M318 238a62 50 0 01124 0"/><rect x="345" y="282" width="70" height="34" rx="6"/><circle cx="380" cy="299" r="10"/>
    <g><text x="40" y="300">1 principal · 45°</text><text x="560" y="300">2 preenchimento</text><text x="580" y="38">3 contraluz</text><text x="428" y="306">câmera</text></g></svg>`;
  const credito = c => c ? `<a class="cred" href="${esc(seguro(c.url))}" target="_blank" rel="noopener noreferrer">foto: ${esc(c.autor)} · ${esc(c.licenca)}</a>` : '';
  const marcadores = k => { const n = Aula.ex.NICHOS[k]; return `<img src="${Aula.ex.FOTO(n.foto)}" alt="${esc(n.ex)}" draggable="false"><div><h4>${esc(n.nome)}</h4><p>${esc(n.jeito)}</p><div class="mkc">${n.marcas.map(m => `<span>${esc(m)}</span>`).join('')}</div></div>`; };
  function conteudo(b) {
    const h = limpa(b.html), t = b.titulo ? ed('titulo', 'h3', 'bt', b.titulo) : '';
    switch (b.tipo) {
      case 'citacao': return `<span class="aspas">“</span><blockquote data-f="html">${h}</blockquote>${b.quem || b.citado || b.atribuicao || edit ? `<cite data-f="quem">${esc(b.quem || b.citado || b.atribuicao || '')}</cite>` : ''}`;
      case 'dado': return `${b.titulo ? ed('titulo', 'h3', 'bt', b.titulo) : ''}<div class="valor" data-f="valor">${esc(b.valor)}</div><div class="rotulo" data-f="rotulo">${esc(b.rotulo)}</div>`;
      case 'grafico': return `${t}<div class="gv">${graficoSVG(b.dados, cor(chave))}</div>`;
      case 'exemplo': return `<span class="chip">caso real</span>${t}<div class="corpo" data-f="html">${h}</div>`;
      case 'link': return `${b.titulo ? `<h3 class="bt"><a href="${esc(seguro(b.url))}" target="_blank" rel="noopener noreferrer" data-f="titulo">${esc(b.titulo)}</a></h3>` : ''}<div class="corpo" data-f="html">${h}</div><span class="url">${esc(b.url || '')}</span><input class="urlin" data-u="1" value="${esc(b.url || '')}" placeholder="https://…">`;
      case 'imagem': return `<img alt="${esc(b.legenda || '')}" src="${esc(seguro(b.src))}" draggable="false"><div class="leg" data-f="legenda">${esc(b.legenda)}</div>`;
      case 'pessoas': return `${t}<div class="pess ${b.destaque ? 'dest' : ''}" style="--n:${b.porlinha || 5}">${(b.itens || []).map(p => `<figure><img src="${esc(seguro(p.src))}" alt="${esc(p.nome)}" loading="lazy" draggable="false"><figcaption><b>${esc(p.rotulo)}</b><span>${esc(p.nome)}</span>${p.frase ? `<em>${esc(p.frase)}</em>` : ''}${credito(p.credito)}</figcaption></figure>`).join('')}</div>`;
      case 'nichos': { const k = Aula.ex.nichoAtual() || 'esportes'; return `${t}<div class="nchips">${Object.entries(Aula.ex.NICHOS).map(([c, n]) => `<button data-nicho="${c}" class="${c === k ? 'on' : ''}">${esc(n.nome)}</button>`).join('')}</div><div class="nmk">${marcadores(k)}</div>`; }
      case 'exercicio': return `<span class="chip">exercício</span>${t}<div class="corpo" data-f="html">${h}</div><div class="exb"><button class="comecar" data-ex="${esc(b.ex)}">Começar</button><span class="exr">${Aula.ex.curto(b.ex)}</span></div>`;
      case 'refs': return `${t}<ul class="refs">${(b.itens || []).map(f => `<li><a href="${esc(seguro(f.url))}" target="_blank" rel="noopener noreferrer">${esc(f.titulo)}</a><span>${esc([f.veiculo, f.data].filter(Boolean).join(', '))}</span>${f.nota ? `<em>${esc(f.nota)}</em>` : ''}</li>`).join('')}</ul>`;
      case 'alerta': return `<span class="chip">a conferir</span>${t}<div class="corpo" data-f="html">${h}</div>`;
      default: return `${b.foto ? `<div class="topo-foto"><img src="${esc(seguro(b.foto))}" alt="" draggable="false" style="object-position:${esc(b.foco || '50% 35%')}">${credito(b.credito)}</div>` : ''}${b.esquema === 'luz' ? LUZ : ''}${b.icone ? `<div class="ico"><svg viewBox="0 0 48 48" aria-hidden="true">${ICO[b.icone] || ''}</svg>${b.num ? `<b>${esc(b.num)}</b>` : ''}</div>` : b.num ? `<span class="nm">${esc(b.num)}</span>` : ''}${t}<div class="corpo" data-f="html">${h}</div>`;
    }
  }
  function rodape(b) {
    const fs = (b.fontes || []).map(f => `<a href="${esc(seguro(f.url))}" target="_blank" rel="noopener noreferrer" title="${esc(f.url)}">${esc(f.titulo || f.url)}${f.veiculo ? ' — ' + esc(f.veiculo) : ''}${f.data ? ', ' + esc(f.data) : ''}</a>`).join('');
    const exige = ['dado', 'grafico', 'exemplo'].includes(b.tipo) || b.autor === 'pesquisa';
    const aut = '';   // 11/12: sem selo de autor, o card é guia de conversa
    if (!fs && !exige && !aut) return '';
    return `<footer class="fontes">${fs ? `<span class="rot">fontes</span>${fs}` : exige ? '<span class="sem">sem fonte</span>' : ''}${aut ? `<span class="aut">${esc(aut)}</span>` : ''}</footer>`;
  }
  function montar(b) {
    const el = document.createElement('article');
    el.className = `bloco t-${TIPOS[b.tipo] ? b.tipo : 'texto'}${b.col > 1 ? ' larga' : ''}${b.foto ? ' comfoto' : ''}`; el.dataset.id = b.id;
    el.innerHTML = `<div class="alca"><span>${TIPOS[b.tipo] || 'Bloco'}</span><i class="sp"></i><button data-a="fontes">fontes</button>${b.tipo === 'grafico' ? '<button data-a="dados">dados</button>' : ''}<button class="ap" data-a="apagar">lixeira</button></div>
      <div class="clip"><div class="miolo">${conteudo(b)}</div>${rodape(b)}</div><i class="quina"></i>`;
    if (edit) tornarEditavel(el, true);
    return el;
  }
  function tornarEditavel(el, on) {
    el.querySelectorAll('[data-f]').forEach(f => { if (on) f.setAttribute('contenteditable', f.dataset.f === 'html' ? 'true' : 'plaintext-only'); else f.removeAttribute('contenteditable'); f.spellcheck = false; });
  }
  function pos(el, b) {
    el.style.left = b.x + 'px'; el.style.top = b.y + 'px'; el.style.width = b.w + 'px'; el.style.height = b.h + 'px';
  }
  const bloco = id => doc.blocos.find(b => b.id === id);

  function medir(el, b) {   // altura natural do bloco na largura b.w (imagem ainda sem carregar ganha proporção 16:10)
    el.style.width = b.w + 'px'; el.style.height = 'auto'; el.style.left = '-9999px';
    const im = el.querySelector('.t-imagem img') || (el.classList.contains('t-imagem') && el.querySelector('img'));
    if (im) { im.style.flex = 'none'; im.style.height = Math.round(b.w * .625) + 'px'; }
    const h = Math.ceil(el.offsetHeight);
    if (im) { im.style.flex = ''; im.style.height = ''; }
    return h;
  }
  /* ---------- layout em colunas (masonry) ---------- */
  function arrumar(todos = false) {
    const novos = doc.blocos.filter(b => todos || [b.x, b.y, b.w, b.h].some(v => v == null));
    if (!novos.length) return false;
    for (const b of novos) {
      const el = els.get(b.id);
      b.w = (todos ? null : b.w) ?? largura(b);
      const natural = medir(el, b);
      b.h = (todos ? null : b.h) ?? Math.max(natural, 90);
    }
    const fixos = doc.blocos.filter(b => !novos.includes(b));
    const fundo = Array.from({length: COLS}, (_, c) => {
      const xc = X0 + c * (COLW + GAP);
      return Math.max(Y0, ...fixos.filter(f => f.x < xc + COLW && f.x + (f.w || COLW) > xc).map(f => f.y + f.h + GAP));
    });
    const linha = [];   // cards de uma coluna que começam juntos ficam com a mesma altura
    const fecha = () => { if (linha.length > 1 && todosIguais(linha)) { const h = Math.max(...linha.map(b => b.h)); linha.forEach(b => { b.h = h; }); fundo.fill(linha[0].y + h + GAP); } linha.length = 0; };
    const todosIguais = l => l.every(b => b.y === l[0].y) && l.reduce((a, b) => a + vao(b), 0) === COLS;
    const vao = b => Math.max(1, Math.min(COLS, Math.round((b.w + GAP) / (COLW + GAP))));
    for (const b of novos) {
      const n = vao(b);
      let c = 0, y = Infinity;
      for (let i = 0; i + n <= COLS; i++) { const yi = Math.max(...fundo.slice(i, i + n)); if (yi < y) { y = yi; c = i; } }
      b.x = X0 + c * (COLW + GAP); b.y = y; for (let i = c; i < c + n; i++) fundo[i] = y + b.h + GAP;
      linha.push(b); if (linha.reduce((a, x) => a + vao(x), 0) >= COLS) fecha();
    }
    return true;
  }
  function flip(fn) {
    const antes = new Map(doc.blocos.map(b => [b.id, [b.x, b.y]]));
    fn();
    for (const b of doc.blocos) {
      const el = els.get(b.id), a = antes.get(b.id); if (!el) continue;
      pos(el, b);
      if (a && a[0] != null && (a[0] !== b.x || a[1] !== b.y))
        el.animate([{transform: `translate(${a[0] - b.x}px,${a[1] - b.y}px)`}, {transform: 'none'}], {duration: 650, easing: 'cubic-bezier(.2,1.1,.3,1)'});
    }
  }

  /* ---------- render ---------- */
  function desenhar() {
    mundo.replaceChildren(); els.clear();
    const t = document.createElement('div'); t.className = 'mt';
    t.innerHTML = `<span class="g">${esc(doc.numero || '')}</span><div class="t">${esc(doc.titulo || chave)}</div><div class="r">${esc(doc.resumo || '')}</div>`;
    mundo.appendChild(t);
    for (const b of doc.blocos) { const el = montar(b); els.set(b.id, el); mundo.appendChild(el); }
    $('#num').textContent = doc.numero || ''; $('#titulo').textContent = doc.titulo || chave; document.title = `${doc.numero || ''} ${doc.titulo || chave} — Mentoria`;
    $('#prov').hidden = !doc.provisorio; $('#lixoN').textContent = doc.lixeira.length;
    const mudou = fluxo() ? false : arrumar();   // no celular os cards fluem; posição nula não é salva
    doc.blocos.forEach(b => pos(els.get(b.id), b));
    return mudou;
  }
  function entrada() {
    [...els.values()].forEach((el, i) => {
      el.animate([{opacity: 0, transform: `translateY(40px) rotate(${(i % 2 ? 1 : -1) * 2.5}deg) scale(.94)`}, {opacity: 1, transform: 'none'}],
        {duration: 750, delay: 120 + i * 55, easing: 'cubic-bezier(.2,1.25,.35,1)', fill: 'backwards'});
      if (el.classList.contains('t-grafico')) animaGrafico(el);
    });
    $('.mt').animate([{opacity: 0, transform: 'translateX(-30px)'}, {opacity: 1, transform: 'none'}], {duration: 800, easing: 'cubic-bezier(.2,1,.3,1)'});
  }

  /* ---------- vista (pan/zoom) ---------- */
  function aplicarView() {
    mundo.style.transform = `translate(${view.x}px,${view.y}px) scale(${view.k})`;
    vista.style.backgroundSize = `${28 * view.k}px ${28 * view.k}px`; vista.style.backgroundPosition = `${view.x}px ${view.y}px`;
    $('#zv').textContent = Math.round(view.k * 100) + '%';
  }
  function zoomEm(px, py, k2) {
    k2 = Math.max(.2, Math.min(2.5, k2)); const r = k2 / view.k;
    view.x = px - (px - view.x) * r; view.y = py - (py - view.y) * r; view.k = k2; aplicarView();
  }
  function tween(alvo, ms = 650) {
    const a = {...view}, t0 = performance.now();
    (function f(t) { let p = Math.min(1, (t - t0) / ms); p = 1 - Math.pow(1 - p, 4);
      view = {x: lerp(a.x, alvo.x, p), y: lerp(a.y, alvo.y, p), k: lerp(a.k, alvo.k, p)}; aplicarView(); if (p < 1) requestAnimationFrame(f); })(t0);
  }
  function ajustar(anim = true) {
    const vw = vista.clientWidth, vh = vista.clientHeight;
    const xs = doc.blocos.map(b => b.x + b.w), k = Math.min(1.6, (vw - 80) / Math.max(1240, ...xs.map(x => x + 40)));
    const alvo = {x: Math.max(24, (vw - Math.max(1240, ...xs.map(x => x + 40)) * k) / 2), y: 16, k};
    if (anim) tween(alvo); else { view = alvo; aplicarView(); }
  }
  vista.addEventListener('wheel', e => {
    if (fluxo()) return;
    e.preventDefault();
    const r = vista.getBoundingClientRect();
    if (e.ctrlKey) zoomEm(e.clientX - r.left, e.clientY - r.top, view.k * Math.exp(-e.deltaY * .01));
    else { view.x -= e.deltaX; view.y -= e.deltaY; aplicarView(); }
  }, {passive: false});
  let pan = null;
  vista.addEventListener('pointerdown', e => {
    if (fluxo() || e.target.closest('.bloco')) return;
    pan = {x: e.clientX - view.x, y: e.clientY - view.y}; vista.classList.add('pan'); vista.setPointerCapture(e.pointerId);
  });
  vista.addEventListener('pointermove', e => { if (pan) { view.x = e.clientX - pan.x; view.y = e.clientY - pan.y; aplicarView(); } });
  vista.addEventListener('pointerup', () => { pan = null; vista.classList.remove('pan'); });
  const cent = () => { const r = vista.getBoundingClientRect(); return [r.width / 2, r.height / 2]; };
  $('#zp').onclick = () => zoomEm(...cent(), view.k * 1.2);
  $('#zm').onclick = () => zoomEm(...cent(), view.k / 1.2);
  $('#zfit').onclick = () => ajustar();

  /* ---------- salvar ---------- */
  const ind = (txt, s = 'ok') => { const e = $('#salvo'); e.textContent = txt; e.dataset.s = s; };
  function agendar() { sujo = true; ind('alterado…', 'pend'); clearTimeout(tSave); tSave = setTimeout(salvar, 1000); }
  async function salvar() {
    clearTimeout(tSave);
    if (ONLINE) { sujo = false; return; }
    if (salvando) { sujo = true; return; }
    salvando = true; sujo = false; ind('salvando…', 'pend');
    try {
      const r = await fetch('/api/conteudo/' + chave, {method: 'PUT', headers: {'Content-Type': 'application/json', ...(versao ? {'If-Match': versao} : {})}, body: JSON.stringify(doc)});
      if (r.status === 409) await reconciliar();
      else if (!r.ok) throw new Error(r.status);
      else { versao = (await r.json()).versao; ind('salvo ' + new Date().toLocaleTimeString('pt-BR')); }
    } catch (e) { sujo = true; ind('erro ao salvar', 'erro'); }
    salvando = false;
    if (sujo) { clearTimeout(tSave); tSave = setTimeout(salvar, 3000); }
  }
  async function reconciliar() {
    const r = await j('/api/conteudo/' + chave), novo = await r.json(), v = r.headers.get('X-Versao');
    const ids = new Set([...doc.blocos, ...doc.lixeira].map(b => b.id));
    const chegou = (novo.blocos || []).filter(b => !ids.has(b.id));
    for (const k of Object.keys(novo)) if (!(k in doc)) doc[k] = novo[k];
    chegou.forEach(b => { b.fontes ||= []; doc.blocos.push(b); const el = montar(b); els.set(b.id, el); mundo.appendChild(el); });
    versao = v; if (chegou.length) { arrumar(); doc.blocos.forEach(b => pos(els.get(b.id), b)); }
    toast(chegou.length ? `Chegaram ${chegou.length} blocos novos no arquivo; juntei com o seu quadro.` : 'O arquivo tinha mudado; mantive o seu quadro.');
    sujo = true; tSave = null; agendar();
  }
  if (!ONLINE) setInterval(async () => {   // pesquisa nova no disco → recarrega o quadro (só se você não está editando)
    if (edit || sujo || salvando || $('#dlg').open || document.body.classList.contains('exon')) return;
    try { const r = await fetch('/api/conteudo/' + chave); if (r.ok && r.headers.get('X-Versao') !== versao) { const v = r.headers.get('X-Versao'); doc = await r.json(); doc.blocos ||= []; doc.lixeira ||= []; versao = v; flip(() => {}); desenhar(); entrada(); toast('Conteúdo atualizado no disco.'); } } catch (e) {}
  }, 6000);

  /* ---------- edição inline ---------- */
  mundo.addEventListener('input', e => {
    const f = e.target.closest('[data-f]'), b = f && bloco(f.closest('.bloco').dataset.id);
    if (e.target.dataset.u) { const bb = bloco(e.target.closest('.bloco').dataset.id); bb.url = e.target.value.trim(); return agendar(); }
    if (!b) return;
    b[f.dataset.f] = f.dataset.f === 'html' ? limpa(f.innerHTML) : f.textContent;
    agendar();
  });
  mundo.addEventListener('paste', e => { const f = e.target.closest('[data-f]'); if (!f) return; e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); });
  mundo.addEventListener('keydown', e => { const f = e.target.closest('[data-f]'); if (f && f.dataset.f !== 'html' && e.key === 'Enter') { e.preventDefault(); f.blur(); } });
  const nichoNoCard = (c, k) => { c.querySelectorAll('[data-nicho]').forEach(x => x.classList.toggle('on', x.dataset.nicho === k)); const m = c.querySelector('.nmk'); m.innerHTML = marcadores(k); m.animate([{opacity: 0, transform: 'translateX(26px)'}, {opacity: 1, transform: 'none'}], {duration: 380, easing: 'cubic-bezier(.2,1,.3,1)'}); };
  mundo.addEventListener('click', e => {
    const n = e.target.closest('[data-nicho]'), x = e.target.closest('[data-ex]');
    if (n) nichoNoCard(n.closest('.bloco'), n.dataset.nicho);
    if (x && !edit) Aula.ex.abrir(x.dataset.ex, () => {   // ao fechar, o resultado aparece no card e o card de marcadores vai para o nicho dele
      mundo.querySelectorAll('[data-ex]').forEach(b => { b.parentElement.querySelector('.exr').innerHTML = Aula.ex.curto(b.dataset.ex); });
      const k = x.dataset.ex === 'nicho' && Aula.ex.nichoAtual(), c = k && mundo.querySelector('.t-nichos'); if (c) nichoNoCard(c, k);
    });
  });
  mundo.addEventListener('click', e => { if (edit && e.target.closest('.t-link a')) e.preventDefault(); const bt = e.target.closest('[data-a]'); if (!bt) return;
    const b = bloco(bt.closest('.bloco').dataset.id), a = bt.dataset.a;
    if (a === 'apagar') apagar(b); if (a === 'fontes') dlgFontes(b); if (a === 'dados') dlgGrafico(b); });

  // arrastar e redimensionar
  mundo.addEventListener('pointerdown', e => {
    const bl = e.target.closest('.bloco'); if (!edit || !bl) return;
    const b = bloco(bl.dataset.id), onAlca = e.target.closest('.alca') && !e.target.closest('button'), onQuina = e.target.closest('.quina');
    if (!onAlca && !onQuina) return;
    e.preventDefault(); bl.setPointerCapture(e.pointerId); bl.style.zIndex = ++zTop; bl.classList.add('drag');
    const x0 = e.clientX, y0 = e.clientY, b0 = {x: b.x, y: b.y, w: b.w, h: b.h};
    const mv = ev => { const dx = (ev.clientX - x0) / view.k, dy = (ev.clientY - y0) / view.k;
      if (onAlca) { b.x = Math.round(b0.x + dx); b.y = Math.round(b0.y + dy); }
      else { b.w = Math.max(180, Math.round(b0.w + dx)); b.h = Math.max(90, Math.round(b0.h + dy)); }
      pos(bl, b); };
    const up = () => { bl.removeEventListener('pointermove', mv); bl.removeEventListener('pointerup', up); bl.classList.remove('drag'); agendar(); };
    bl.addEventListener('pointermove', mv); bl.addEventListener('pointerup', up);
  });

  function modoEdicao(on) {
    edit = on; document.body.classList.toggle('edit', on);
    $('#editar').textContent = on ? 'Concluir' : 'Editar'; $('#add').hidden = !on; $('#arrumar').hidden = !on;
    els.forEach(el => tornarEditavel(el, on));
  }
  $('#editar').onclick = () => modoEdicao(!edit);
  $('#arrumar').onclick = () => { flip(() => { arrumar(true); }); agendar(); setTimeout(() => ajustar(), 50); };

  /* ---------- lixeira ---------- */
  function apagar(b) {
    const el = els.get(b.id);
    el.animate([{opacity: 1, transform: 'none'}, {opacity: 0, transform: 'scale(.8) rotate(-4deg) translateY(30px)'}], {duration: 380, easing: 'ease-in', fill: 'forwards'}).finished.then(() => {
      el.remove(); els.delete(b.id);
      doc.blocos = doc.blocos.filter(x => x !== b); doc.lixeira.push({...b, apagadoEm: new Date().toISOString()});
      $('#lixoN').textContent = doc.lixeira.length; listaLixo(); agendar(); toast('Foi para a lixeira (dá para recuperar).');
    });
  }
  function listaLixo() {
    const g = $('#glista'); g.replaceChildren();
    if (!doc.lixeira.length) { g.innerHTML = '<p class="vazio">A lixeira está vazia.</p>'; return; }
    [...doc.lixeira].reverse().forEach(b => {
      const d = document.createElement('div'); d.className = 'gi';
      const txt = (b.html || b.valor || b.legenda || b.url || '').replace(/<[^>]+>/g, ' ').trim();
      d.innerHTML = `<small>${esc(TIPOS[b.tipo] || b.tipo)} · ${esc((b.apagadoEm || '').slice(0, 16).replace('T', ' '))}</small><b>${esc(b.titulo || b.valor || '(sem título)')}</b><p>${esc(txt.slice(0, 160))}</p><button>Recuperar</button>`;
      d.querySelector('button').onclick = () => {
        doc.lixeira = doc.lixeira.filter(x => x !== b); const {apagadoEm, ...r} = b; r.x = null; r.y = null;
        doc.blocos.push(r); const el = montar(r); els.set(r.id, el); mundo.appendChild(el);
        flip(() => arrumar()); el.animate([{opacity: 0, transform: 'scale(.7)'}, {opacity: 1, transform: 'none'}], {duration: 700, easing: 'cubic-bezier(.2,1.4,.4,1)'});
        if (r.tipo === 'grafico') animaGrafico(el);
        $('#lixoN').textContent = doc.lixeira.length; listaLixo(); agendar();
      };
      g.appendChild(d);
    });
  }
  const gav = $('#gaveta');
  $('#lixo').onclick = () => { listaLixo(); gav.classList.toggle('on'); };
  $('#gx').onclick = () => gav.classList.remove('on');

  /* ---------- diálogos ---------- */
  const dlg = $('#dlg');
  const frHTML = (f = {}) => `<div class="fr"><input name="ft" placeholder="título" value="${esc(f.titulo || '')}"><input name="fu" placeholder="https://…" value="${esc(f.url || '')}"><input name="fv" placeholder="veículo" value="${esc(f.veiculo || '')}"><input name="fd" placeholder="AAAA-MM" value="${esc(f.data || '')}"><button type="button" class="x" title="remover">&times;</button></div>`;
  const fontesBloco = lista => `<h3>Fontes</h3><div id="fl">${(lista && lista.length ? lista : [{}]).map(frHTML).join('')}</div><button type="button" class="mais" id="fmais">+ fonte</button>`;
  function ligarFontes() {
    $('#fmais').onclick = () => { $('#fl').insertAdjacentHTML('beforeend', frHTML()); };
    dlg.addEventListener('click', e => { if (e.target.classList.contains('x') && e.target.closest('.fr')) e.target.closest('.fr').remove(); });
  }
  function lerFontes() {
    const out = [];
    for (const r of dlg.querySelectorAll('.fr')) {
      const [t, u, v, d] = [...r.querySelectorAll('input')].map(i => i.value.trim());
      if (!t && !u) continue;
      if (!/^https?:\/\//.test(u)) throw new Error('Cada fonte precisa de um endereço que comece com http:// ou https://');
      out.push({titulo: t || u, url: u, veiculo: v, data: d});
    }
    return out;
  }
  function abrirDlg(titulo, corpo, okTxt, aoOk) {
    dlg.innerHTML = `<form class="dform" onsubmit="return false"><h2>${esc(titulo)}</h2>${corpo}<div class="err" id="derr"></div><menu><button type="button" class="sec" id="dno">Cancelar</button><button type="button" class="pri" id="dok">${esc(okTxt)}</button></menu></form>`;
    $('#dno').onclick = () => dlg.close();
    $('#dok').onclick = async () => { try { await aoOk(dlg.querySelector('form')); dlg.close(); } catch (e) { $('#derr').textContent = e.message; } };
    dlg.showModal();
  }
  function dlgFontes(b) {
    abrirDlg('Fontes deste bloco', `<p class="dica">Só entra fonte que você abriu e conferiu. Fonte sem endereço não entra.</p>${fontesBloco(b.fontes)}`, 'Salvar fontes', () => {
      b.fontes = lerFontes(); refazer(b); agendar();
    });
    ligarFontes();
  }
  function refazer(b) {
    const el = els.get(b.id), n = montar(b); n.style.cssText = el.style.cssText; el.replaceWith(n); els.set(b.id, n);
    if (b.tipo === 'grafico') animaGrafico(n);
  }
  const tabHTML = (r = '', v = '') => `<div class="tab"><input name="gr" placeholder="rótulo" value="${esc(r)}"><input name="gv" placeholder="valor (número)" inputmode="decimal" value="${esc(v)}"><button type="button" class="x">&times;</button></div>`;
  function camposGrafico(d = {}) {
    const rows = (d.rotulos || []).map((r, i) => tabHTML(r, d.valores[i])).join('') || tabHTML() + tabHTML() + tabHTML();
    return `<div class="lin"><label>Tipo<select name="gt"><option value="barra">barras</option><option value="linha">linha</option><option value="pizza">pizza</option></select></label>
      <label>Unidade (ex.: %)<input name="gu" value="${esc(d.unidade || '')}"></label></div><h3>Tabela de dados</h3><div id="gtab">${rows}</div><button type="button" class="mais" id="gmais">+ linha</button>`;
  }
  function ligarTabela() {
    $('#gmais').onclick = () => $('#gtab').insertAdjacentHTML('beforeend', tabHTML());
    dlg.addEventListener('click', e => { if (e.target.classList.contains('x') && e.target.closest('.tab')) e.target.closest('.tab').remove(); });
  }
  function lerDados(f) {
    const rotulos = [], valores = [];
    for (const r of dlg.querySelectorAll('.tab')) {
      const [a, b] = [...r.querySelectorAll('input')].map(i => i.value.trim()); if (!a && !b) continue;
      const n = Number(b.replace(',', '.')); if (!a || !isFinite(n) || b === '') throw new Error('Cada linha da tabela precisa de rótulo e de um valor numérico.');
      rotulos.push(a); valores.push(n);
    }
    if (!rotulos.length) throw new Error('Coloque ao menos uma linha na tabela.');
    return {tipo: f.gt.value, rotulos, valores, unidade: f.gu.value.trim()};
  }
  function dlgGrafico(b) {
    abrirDlg('Dados do gráfico', `<label>Título<input name="tt" value="${esc(b.titulo || '')}"></label>${camposGrafico(b.dados)}`, 'Salvar', f => {
      b.dados = lerDados(f); b.titulo = f.tt.value; refazer(b); agendar();
    });
    dlg.querySelector('[name=gt]').value = (b.dados || {}).tipo || 'barra'; ligarTabela();
  }
  const paraHTML = t => t.trim().split(/\n{2,}/).map(p => `<p>${esc(p.trim()).replace(/\n/g, '<br>')}</p>`).join('');
  const CAMPOS = {
    texto: () => `<label>Título<input name="tt"></label><label>Texto (linha em branco = novo parágrafo)<textarea name="tx"></textarea></label>`,
    exemplo: () => `<label>Título<input name="tt"></label><label>O caso (linha em branco = novo parágrafo)<textarea name="tx"></textarea></label>`,
    alerta: () => `<label>Título<input name="tt"></label><label>O que precisa ser conferido<textarea name="tx"></textarea></label>`,
    citacao: () => `<label>A frase<textarea name="tx"></textarea></label><label>Quem disse<input name="qm"></label>`,
    dado: () => `<label>O número grande (ex.: 73%)<input name="vl"></label><label>O que ele mede<input name="rt"></label>`,
    grafico: () => `<label>Título<input name="tt"></label>${camposGrafico()}`,
    link: () => `<label>Endereço<input name="ur" placeholder="https://…"></label><label>Título<input name="tt"></label><label>O que tem lá (curto)<textarea name="tx" style="min-height:60px"></textarea></label>`,
    imagem: () => `<label>Enviar arquivo do Mac<input type="file" name="ar" accept="image/*"></label><label>ou colar o endereço da imagem<input name="iu" placeholder="https://…"></label><label>Legenda<input name="lg"></label>`,
  };
  function dlgNovo() {
    abrirDlg('Novo bloco', `<label>Tipo<select name="tp">${Object.entries(TIPOS).filter(([k]) => !FIXOS.includes(k)).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label><div id="cp"></div><div id="fo">${fontesBloco([])}</div>`, 'Adicionar', async f => {
      const tp = f.tp.value, b = {id: novoId(), tipo: tp, titulo: '', autor: 'arape', fontes: lerFontes(), x: null, y: null, w: null, h: null};
      const v = n => (f[n] ? f[n].value : '');
      if (['texto', 'exemplo', 'alerta'].includes(tp)) { if (!v('tx').trim()) throw new Error('Escreva o texto.'); b.titulo = v('tt').trim(); b.html = paraHTML(v('tx')); }
      if (tp === 'citacao') { if (!v('tx').trim()) throw new Error('Escreva a frase.'); b.html = `<p>${esc(v('tx').trim())}</p>`; b.quem = v('qm').trim(); }
      if (tp === 'dado') { if (!v('vl').trim()) throw new Error('Coloque o número.'); b.valor = v('vl').trim(); b.rotulo = v('rt').trim(); }
      if (tp === 'grafico') { b.titulo = v('tt').trim(); b.dados = lerDados(f); }
      if (tp === 'link') { if (!/^https?:\/\//.test(v('ur').trim())) throw new Error('O endereço precisa começar com http:// ou https://'); b.url = v('ur').trim(); b.titulo = v('tt').trim() || b.url; b.html = v('tx').trim() ? paraHTML(v('tx')) : ''; }
      if (tp === 'imagem') {
        const arq = f.ar.files[0];
        if (arq) { const r = await fetch('/api/upload?nome=' + encodeURIComponent(arq.name), {method: 'POST', body: arq}); const d = await r.json(); if (!r.ok) throw new Error(d.erro || 'falha no envio'); b.src = d.src; }
        else if (/^https?:\/\//.test(v('iu').trim())) b.src = v('iu').trim();
        else throw new Error('Escolha um arquivo ou cole o endereço (http…) da imagem.');
        b.legenda = v('lg').trim();
      }
      incluir(b);
    });
    const trocar = () => { $('#cp').innerHTML = CAMPOS[dlg.querySelector('[name=tp]').value](); if ($('#gmais')) ligarTabela(); };
    dlg.querySelector('[name=tp]').onchange = trocar; trocar(); ligarFontes();
  }
  const novoId = () => 'b' + (1 + Math.max(0, ...[...doc.blocos, ...doc.lixeira].map(b => +(String(b.id).match(/^b(\d+)$/) || [0, 0])[1])));
  function incluir(b) {
    doc.blocos.push(b); const el = montar(b); els.set(b.id, el); mundo.appendChild(el);
    b.w = largura(b); b.h = Math.max(90, medir(el, b));
    const r = vista.getBoundingClientRect();
    b.x = Math.round((r.width / 2 - view.x) / view.k - b.w / 2); b.y = Math.round((r.height / 2 - view.y) / view.k - b.h / 2);
    pos(el, b); el.style.zIndex = ++zTop;
    el.animate([{opacity: 0, transform: 'scale(.6) rotate(-6deg)'}, {opacity: 1, transform: 'none'}], {duration: 700, easing: 'cubic-bezier(.2,1.5,.4,1)'});
    if (b.tipo === 'grafico') animaGrafico(el);
    agendar();
  }
  $('#add').onclick = dlgNovo;

  /* ---------- navegação ---------- */
  let ordem = ORDEM; try { const p = JSON.parse(localStorage.getItem('aula.plano') || '[]'); if (p.includes(chave) && p.length > 1) ordem = p; } catch (e) {}
  const idx = ordem.indexOf(chave);
  function ir(delta) {
    if (sujo) salvar();
    const k = ordem[(idx + delta + ordem.length) % ordem.length];
    document.body.animate([{opacity: 1}, {opacity: 0}], {duration: 180, fill: 'forwards'}).finished.then(() => location.href = 'tema.html?t=' + k);
  }
  $('#ant').onclick = () => ir(-1); $('#prox').onclick = () => ir(1);
  $('#voltar').addEventListener('click', e => { if (sujo) salvar(); });
  addEventListener('keydown', e => {
    const campo = e.target.closest && e.target.closest('input,textarea,select,[contenteditable]');
    if ((e.metaKey || e.ctrlKey) && e.key === 's') { e.preventDefault(); salvar(); return; }
    if (e.key === 'Escape') { gav.classList.remove('on'); return; }
    if (campo || dlg.open || edit || document.body.classList.contains('exon')) return;
    if (e.key === 'ArrowLeft') ir(-1); else if (e.key === 'ArrowRight') ir(1);
    else if (e.key === '+' || e.key === '=') zoomEm(...cent(), view.k * 1.2); else if (e.key === '-') zoomEm(...cent(), view.k / 1.2); else if (e.key === '0') ajustar();
  });
  let larg = innerWidth; addEventListener('resize', () => { const era = larg < 900; larg = innerWidth; if (era !== fluxo()) { desenhar(); ajustar(false); } else aplicarView(); });

  /* ---------- início ---------- */
  if (ONLINE) { document.body.classList.add('online'); doc.blocos.forEach(b => { b.x = b.y = b.w = b.h = null; }); }   // outro aparelho, outra fonte: mede de novo
  await document.fonts.ready;
  const mudou = desenhar();
  ajustar(false); entrada();
  if (mudou) { await new Promise(r => setTimeout(r, 300)); await salvar(); }
  window.__tema = {get doc() { return doc; }, modoEdicao, salvar};
})();
