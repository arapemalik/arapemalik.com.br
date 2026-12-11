(async () => {
  const {cor, voar, pousar, rnd, j, esc, ORDEM} = Aula;
  const $ = s => document.querySelector(s);
  const palco = $('#palco'), fios = $('#fios'), bolas = $('#bolas'), legenda = $('#legenda');
  const NS = 'http://www.w3.org/2000/svg';
  let temas = [], alunos = [], exemplo = false, sel = null, tok = 0;
  const cards = {}; let convite = null;
  let W, H, cw, ch;

  /* ---------- dados ---------- */
  try { temas = await (await j('/api/temas')).json(); } catch (e) { temas = ORDEM.map((k, i) => ({chave:k, numero:String(i+1).padStart(2,'0'), titulo:k, resumo:''})); }
  try {
    const d = await (await j('/api/alunos')).json();
    exemplo = !!d.exemplo;
    alunos = (d.alunos || []).map((a, i) => {
      const id = a.id ?? i;
      let plano = (a.plano || a.temas || []).map(p => typeof p === 'string' ? p : (p.chave || p.tema || p.assunto || p.id));
      plano = plano.filter((k, n) => ORDEM.includes(k) && plano.indexOf(k) === n);
      let foto = null;
      if (a.foto || a.foto_url) foto = String(a.foto || '').startsWith('data:') ? a.foto : `/api/foto/${id}`;
      return {id, nome: a.nome || `Aluno ${i + 1}`, foto, plano};
    });
  } catch (e) { exemplo = true; }
  if (exemplo) { const av = $('#aviso'); av.hidden = false; av.textContent = 'dados de exemplo · app Mentoria (8786) sem a rota de alunos'; }
  $('#todos small').textContent = `${temas.length} temas`;

  /* ---------- medidas ---------- */
  function medir() {
    W = innerWidth; H = innerHeight;
    cw = Math.max(210, Math.min(285, W * .152)); ch = cw * .86;
  }
  const JIT = [[-14,10,-4.5],[22,-26,3],[-8,30,-2.5],[26,-12,5],[-18,18,-3.5],[10,-20,4],[-24,14,-5],[16,30,2.5],[-10,-14,-3],[20,22,4.5]];
  function repouso(i) {
    const col = i % 5, row = Math.floor(i / 5), mx = Math.max(70, cw * .42), sp = (W - 2 * mx) / 5;
    const top = 90, area = H - 150 - top;
    const [jx, jy, r] = JIT[i % 10];
    const cx = mx + sp * (col + .5) + (row ? sp * .1 : -sp * .1) + jx * .55;
    const cy = top + area * (row ? .745 : .27) + jy;
    return {x: cx - cw / 2, y: cy - ch / 2, r, s: 1};
  }
  const nome1 = n => n.length <= 10 ? n : n.split(' ')[0];

  /* ---------- cartões ---------- */
  function criarCard(t, i) {
    const el = document.createElement('a');
    el.className = 'card'; el.href = `tema.html?t=${t.chave}`; el.dataset.k = t.chave;
    el.style.setProperty('--c', cor(t.chave));
    el.innerHTML = `<div class="peek"><div class="float"><div class="face">
      <div class="num"><b>${esc(t.numero)}</b><i></i></div>
      <div class="tit">${esc(t.titulo)}</div><div class="res">${esc(t.resumo)}</div>
      <span class="passo"></span></div></div></div>`;
    el.addEventListener('click', ev => { ev.preventDefault(); abrir(t.chave); });
    palco.appendChild(el);
    const fl = el.querySelector('.float');
    fl.animate([{transform:'translate(0,0) rotate(0deg)'}, {transform:`translate(${rnd(-7,7)}px,${rnd(-11,11)}px) rotate(${rnd(-1.4,1.4)}deg)`}],
      {duration: rnd(3800, 6800), direction:'alternate', iterations:Infinity, easing:'ease-in-out', delay: -rnd(0, 4000)});
    cards[t.chave] = el;
  }
  function tamanhos() {
    for (const el of [...Object.values(cards), convite].filter(Boolean)) { el.style.width = cw + 'px'; el.style.height = ch + 'px'; }
  }
  function guardar() {
    try { localStorage.setItem('aula.plano', JSON.stringify(sel ? sel.plano : [])); localStorage.setItem('aula.aluno', sel ? sel.nome : ''); sessionStorage.setItem('aula.sel', sel ? String(sel.id) : ''); sessionStorage.setItem('aula.foto', (sel && sel.foto) || ''); } catch (e) {}
  }
  function abrir(k) {
    guardar();
    document.body.animate([{opacity:1},{opacity:0}], {duration:200, fill:'forwards'}).finished.then(() => location.href = `tema.html?t=${k}`);
  }

  /* ---------- linha do tempo ---------- */
  function nos(n) {
    const total = n + 1, perRow = total <= 4 ? total : total <= 8 ? Math.ceil(total / 2) : 4, rows = Math.ceil(total / perRow);
    const L = 70, R = W - 70, T = 135, B = H - 165, cellW = (R - L) / perRow, cellH = (B - T) / rows;
    const s = Math.min(1.1, cellW * .8 / cw, cellH * .72 / ch);
    const out = [];
    for (let r = 0; r < rows; r++) {
      const c = Math.min(perRow, total - r * perRow);
      for (let jx = 0; jx < c; jx++) {
        const jj = r % 2 ? c - 1 - jx : jx;
        out.push({cx: L + cellW * ((perRow - c) / 2 + jj + .5), cy: T + cellH * (r + .5) + (jx % 2 ? 9 : -9), s, r: [-1.6,1.2,-.8,1.7][(r * perRow + jx) % 4], row: r});
      }
    }
    return out;
  }
  function limparFios() { fios.replaceChildren(); }
  function ligar(a, b, k, sw, sh) {
    let p0, p1, c1, c2;
    if (a.row === b.row) {
      const d = Math.sign(b.cx - a.cx), z = k % 2 ? -1 : 1;
      p0 = [a.cx + d * (sw / 2 + 5), a.cy + z * 8]; p1 = [b.cx - d * (sw / 2 + 14), b.cy - z * 6];
      c1 = [p0[0] + (p1[0] - p0[0]) * .35, p0[1] + z * 14]; c2 = [p0[0] + (p1[0] - p0[0]) * .7, p1[1] - z * 14];
    } else {
      const dx = (b.cx - a.cx);
      p0 = [a.cx, a.cy + sh / 2 + 5]; p1 = [b.cx, b.cy - sh / 2 - 15];
      const dy = p1[1] - p0[1], z = (k % 2 ? 1 : -1) * 34;
      c1 = [p0[0] + z, p0[1] + dy * .55]; c2 = [p1[0] - z + dx * .2, p1[1] - dy * .55];
    }
    return {d: `M${p0[0]},${p0[1]} C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p1[0]},${p1[1]}`, tip: p1, ang: Math.atan2(p1[1] - c2[1], p1[0] - c2[0])};
  }
  function desenharFios(ns, animar, base = 420) {
    limparFios();
    const sw = cw * ns[0].s, sh = ch * ns[0].s;
    for (let k = 0; k < ns.length - 1; k++) {
      const g = ligar(ns[k], ns[k + 1], k, sw, sh);
      const delay = animar ? base + k * 150 : 0;
      for (const cls of ['fio fundo2', 'fio']) {
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('d', g.d); p.setAttribute('class', cls); p.setAttribute('pathLength', '1');
        p.style.strokeDasharray = '1';
        fios.appendChild(p);
        if (animar) { p.style.strokeDashoffset = '1'; p.animate([{strokeDashoffset: 1}, {strokeDashoffset: 0}], {duration: 520, delay, easing:'cubic-bezier(.65,0,.35,1)', fill:'forwards'}); }
        else p.style.strokeDashoffset = '0';
      }
      const [tx, ty] = g.tip, s = 12, a = g.ang, pt = (da, r) => `${tx + Math.cos(a + da) * r},${ty + Math.sin(a + da) * r}`;
      const pg = document.createElementNS(NS, 'polygon');
      pg.setAttribute('points', `${tx},${ty} ${pt(Math.PI - .42, s)} ${pt(Math.PI + .42, s)}`);
      fios.appendChild(pg);
      if (animar) { pg.style.opacity = '0'; pg.animate([{opacity: 0},{opacity: 1}], {duration: 180, delay: delay + 430, fill:'forwards'}); }
    }
  }

  /* ---------- selecionar / desfazer ---------- */
  function destinoFora(el, i) {
    const e0 = el.__e || repouso(i), cx = e0.x + cw / 2, cy = e0.y + ch / 2;
    const dist = {l: cx, r: W - cx, t: cy * 1.45};
    const lado = Object.keys(dist).sort((a, b) => dist[a] - dist[b])[0];
    const rot = (6 + (i * 7) % 12) * (lado === 'l' ? -1 : lado === 'r' ? 1 : (i % 2 ? 1 : -1));
    const rad = Math.abs(rot) * Math.PI / 180, hw = (cw * Math.cos(rad) + ch * Math.sin(rad)) / 2, hh = (ch * Math.cos(rad) + cw * Math.sin(rad)) / 2;
    const peek = 46; let x = e0.x, y = e0.y, hx = '0px', hy = '0px';
    // x,y = canto superior esquerdo; só uma "pontinha" (peek px) fica visível dentro da tela
    if (lado === 'l') { x = (peek - hw) - cw / 2; hx = '30px'; }
    if (lado === 'r') { x = (W - peek + hw) - cw / 2; hx = '-30px'; }
    if (lado === 't') { y = (peek - hh) - ch / 2; hy = '30px'; }
    if (lado !== 't') y = Math.max(70, Math.min(H - 230, y));
    else x = Math.max(40, Math.min(W - cw - 40, x));
    el.style.setProperty('--hx', hx); el.style.setProperty('--hy', hy);
    return {x, y, r: rot, s: 1};
  }
  function ir(el, alvo, o, imediato) { if (imediato) pousar(el, alvo); else voar(el, alvo, o); }

  function aplicar(aluno, imediato = false) {
    sel = aluno; const meu = ++tok;
    const plano = aluno.plano.filter(k => cards[k]);
    document.querySelectorAll('.bola').forEach(b => b.classList.toggle('on', b.dataset.id == aluno.id));
    $('#todos').classList.remove('on');
    legenda.innerHTML = `${esc(aluno.nome)} · plano da aula<small>${plano.length} ${plano.length === 1 ? 'tema' : 'temas'} · na ordem em que vamos conversar</small><button class="lpdf">PDF da mentoria</button>`;
    const pb = legenda.querySelector('.lpdf'); if (pb) pb.onclick = () => { guardar(); Aula.material.abrir(); };
    legenda.classList.add('on');
    if (!plano.length) { legenda.innerHTML = `${esc(aluno.nome)}<small>ainda sem plano de aula no app Mentoria</small>`; }
    const ns = plano.length ? nos(plano.length) : [];
    temas.forEach((t, i) => {
      const el = cards[t.chave], k = plano.indexOf(t.chave); el.style.order = k < 0 ? 99 : k;
      if (k < 0) { el.classList.add('fora'); el.classList.remove('linha'); el.querySelector('.passo').style.opacity = 0;
        ir(el, destinoFora(el, i), {rigidez: 90, amort: 14, atraso: imediato ? 0 : rnd(0, 140)}, imediato); }
      else {
        el.classList.remove('fora'); el.classList.add('linha');
        const n = ns[k], passo = el.querySelector('.passo');
        passo.textContent = k + 1;
        ir(el, {x: n.cx - cw / 2, y: n.cy - ch / 2, r: n.r, s: n.s}, {rigidez: 120, amort: 15, atraso: imediato ? 0 : 160 + k * 90}, imediato);
        passo.getAnimations().forEach(a => a.cancel());
        if (imediato) { passo.style.opacity = 1; passo.style.transform = 'scale(1)'; }
        else passo.animate([{opacity: 0, transform: 'scale(.3)'}, {opacity: 1, transform: 'scale(1.25)', offset: .6}, {opacity: 1, transform: 'scale(1)'}],
          {duration: 520, delay: 520 + k * 90, easing: 'ease-out', fill: 'forwards'});
      }
    });
    // cartão-convite
    if (plano.length) {
      const n = ns[plano.length];
      convite.querySelector('.res').textContent = `Abrir ${plano.length > 1 ? 'o primeiro tema' : 'o tema'} do plano de ${nome1(aluno.nome)}.`;
      convite.hidden = false; convite.__plano0 = plano[0];
      if (!convite.__e || convite.__e.s < .05) pousar(convite, {x: W / 2 - cw / 2, y: H / 2 - ch / 2, r: 14, s: .01});
      ir(convite, {x: n.cx - cw / 2, y: n.cy - ch / 2, r: -2.4, s: n.s}, {rigidez: 110, amort: 11, atraso: 160 + plano.length * 90 + 120}, imediato);
      desenharFios([...plano.map((_, k) => ns[k]), n], !imediato, 380);
    } else { fecharConvite(imediato); limparFios(); }
  }
  function fecharConvite(imediato) {
    if (!convite.__e || convite.__e.s < .05) return;
    const e = {x: W / 2 - cw / 2, y: H / 2 - ch / 2, r: 20, s: .01};
    if (imediato) pousar(convite, e); else voar(convite, e, {rigidez: 160, amort: 22});
  }
  function desfazer(imediato = false) {
    sel = null; ++tok; try { sessionStorage.removeItem('aula.sel'); } catch (e) {}
    document.querySelectorAll('.bola').forEach(b => b.classList.remove('on'));
    $('#todos').classList.add('on'); legenda.classList.remove('on');
    fios.animate([{opacity: 1}, {opacity: 0}], {duration: 260, fill: 'forwards'}).finished.then(() => { if (!sel) { limparFios(); fios.getAnimations().forEach(a => a.cancel()); } });
    fecharConvite(imediato);
    temas.forEach((t, i) => {
      const el = cards[t.chave]; el.style.order = ''; el.classList.remove('fora', 'linha');
      const p = el.querySelector('.passo'); p.getAnimations().forEach(a => a.cancel()); p.style.opacity = 0;
      ir(el, repouso(i), {rigidez: 140, amort: 13, atraso: imediato ? 0 : i * 45}, imediato);
    });
  }
  const alternar = a => { if (sel && sel.id === a.id) desfazer(); else { fios.getAnimations().forEach(x => x.cancel()); limparFios(); aplicar(a); } };

  /* ---------- montagem ---------- */
  medir();
  temas.forEach(criarCard);
  convite = document.createElement('a'); convite.className = 'card convite linha'; convite.hidden = true; convite.href = '#';
  convite.innerHTML = `<div class="peek"><div class="float"><div class="face"><div class="tit">Bora começar?</div><div class="res"></div><div class="seta">Começar &rarr;</div></div></div></div>`;
  convite.addEventListener('click', ev => { ev.preventDefault(); if (convite.__plano0) abrir(convite.__plano0); });
  palco.appendChild(convite); pousar(convite, {x: 0, y: 0, r: 0, s: .01});
  convite.querySelector('.float').animate([{transform:'translate(0,0)'},{transform:'translate(3px,-6px) rotate(.8deg)'}], {duration: 3400, direction:'alternate', iterations: Infinity, easing:'ease-in-out'});
  tamanhos();

  alunos.forEach(a => {
    const b = document.createElement('button'); b.className = 'bola'; b.dataset.id = a.id; b.title = `${a.nome} · ${a.plano.length} temas`;
    const ini = a.nome.split(/\s+/).map(p => p[0]).slice(0, 2).join('').toUpperCase();
    b.innerHTML = `<div class="av"><span style="max-width:none;color:inherit;font:inherit">${esc(ini)}</span>${a.foto ? `<img alt="" src="${esc(a.foto)}">` : ''}</div><span>${esc(nome1(a.nome))}</span>`;
    const img = b.querySelector('img'); if (img) img.addEventListener('error', () => img.remove());
    b.addEventListener('click', () => alternar(a));
    bolas.appendChild(b);
  });
  $('#todos').addEventListener('click', () => { if (sel) desfazer(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && sel) desfazer(); });
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { medir(); tamanhos(); if (sel) aplicar(sel, true); else temas.forEach((t, i) => pousar(cards[t.chave], repouso(i))); }, 120); });

  // voltando de um tema pelo «início»: reabre com o mesmo aluno escolhido (só nesta aba)
  let volta = null; try { volta = sessionStorage.getItem('aula.sel'); } catch (e) {}
  const ultimo = volta ? alunos.find(a => String(a.id) === volta) : null;
  // entrada: cartões caem espalhados, com mola
  if (ultimo) aplicar(ultimo, true); else $('#todos').classList.add('on');
  if (!ultimo) temas.forEach((t, i) => {
    const el = cards[t.chave], f = repouso(i);
    pousar(el, {x: f.x + rnd(-120, 120), y: H + 120 + rnd(0, 200), r: rnd(-30, 30), s: .9});
    voar(el, f, {rigidez: 95, amort: 12, atraso: 150 + i * 75});
  });
  window.__aula = {alternar, desfazer, alunos, get sel() { return sel; }};
})();
