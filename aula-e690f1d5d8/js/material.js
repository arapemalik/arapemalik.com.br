/* Material final da mentoria em PDF (11/12/2026).
   Monta o PDF no próprio navegador, sem servidor nem biblioteca: funciona no 8788, no link online e no celular.
   Cada página é desenhada em canvas (mesmas letras e cores da aula) e vira imagem dentro do PDF, com o texto
   por baixo, invisível, para dar para procurar e copiar.
   Baixa sozinho quando o último exercício do plano do mentorado termina; o botão «PDF da mentoria» fica na
   página inicial, com o mentorado escolhido. */
(() => {
  const {esc, cor, ORDEM, toast} = Aula, X = Aula.ex, D = X.dados;
  const TITULO = {nicho: 'Nicho e Posicionamento', comunidade: 'Construção de Comunidade', persona: 'Criação de Persona', tendencia: 'Linha Editorial', algoritmo: 'Leitura de Algoritmo',
    roteiro: 'Roteiro, Gancho e Retenção', gravacao: 'Gravação, Luz e Áudio', edicao: 'Edição e Ritmo', ia: 'Inteligência Artificial', mercado: 'Mercado e Negociação'};
  const EXS = {nicho: ['nicho'], comunidade: ['valores', 'comunidade'], persona: ['persona'], tendencia: ['linha'], algoritmo: ['mitos']};
  // lição de casa de cada tema e, nos que não têm exercício na tela, a prática: a partir de app/guia.py
  const CASA = {nicho: 'Separe 3 perfis do seu nicho que o mercado reconhece, e escreva por quê.', comunidade: 'Escreva em uma frase o propósito da comunidade.', persona: 'Procure referências para os pilares que ficaram em aberto.',
    tendencia: 'Anote 5 pautas do nicho e classifique em quente ou fria.', algoritmo: 'Teste uma coisa por vez e anote a retenção.', roteiro: 'Pegue um roteiro seu e marque os três blocos.', gravacao: 'Grave o mesmo take em 2 posições de luz.',
    edicao: 'Refaça a edição de um vídeo curto com as etapas.', ia: 'Escolha um processo seu que a IA poderia acelerar.', mercado: 'Liste 5 marcas do nicho e o que elas pagam.'};
  const PRATICA = {roteiro: ['Os três blocos', ['Desmonte um roteiro de um criador do seu nicho.', 'Monte os três blocos de um vídeo seu: a história, a explicação e o ensaio.', 'Feche com uma provocação.']],
    gravacao: ['Luz com o que você tem', ['Monte a luz com o que já existe em casa.', 'Grave 30 segundos.', 'Mude a luz de lugar, grave de novo e compare.']], edicao: ['Um minuto inteiro', ['Escolha 1 minuto de vídeo bruto.', 'Passe pelas etapas na ordem: cor, áudio, decupagem, movimento, ilustração, legenda e limpeza.', 'Renderize e assista no celular.']],
    ia: ['Três caminhos', ['Peça à IA 3 caminhos para uma pauta sua.', 'Escolha um.', 'Desenvolva à mão, com o seu ponto de vista.']], mercado: ['Três preços', ['Escolha um trabalho que você já faz.', 'Escreva o preço mínimo, o justo e o ideal.', 'Anote o que muda na entrega de cada um.']]};

  const temas = () => { let p = []; try { p = D.alunoNome() ? JSON.parse(localStorage.getItem('aula.plano') || '[]') : []; } catch (e) {} return p.length ? p : ORDEM.filter(k => EXS[k]); };
  const faltam = () => temas().flatMap(k => EXS[k] || []).filter(id => !D.ler(id).feito);
  const nome = () => D.alunoNome() || 'Mentorado';

  /* ---------- página A4 em canvas ---------- */
  const L = 794, A = 1123, M = 64, E = 2.1, F = {d: 'Didot, "Bodoni 72", "Playfair Display", Georgia, serif', c: '"Avenir Next Condensed", "Arial Narrow", "Helvetica Neue", sans-serif', b: '"Avenir Next", "Helvetica Neue", Arial, sans-serif'};
  const PAPEL = '#f6f4fb', TINTA = '#120f1c', MUDO = '#5d5870';
  class Doc {
    constructor() { this.pgs = []; }
    nova(fundo = PAPEL) {
      const cv = document.createElement('canvas'); cv.width = Math.round(L * E); cv.height = Math.round(A * E);
      const c = this.c = cv.getContext('2d'); c.scale(E, E); c.textBaseline = 'alphabetic'; c.fillStyle = fundo; c.fillRect(0, 0, L, A);
      this.pgs.push({cv, linhas: []}); this.y = M; return this;
    }
    fonte(o) { this.c.font = `${o.it ? 'italic ' : ''}${o.p || 500} ${o.t}px ${F[o.f || 'b']}`; }
    quebrar(txt, w, o) {
      this.fonte(o); const out = [];
      for (const par of String(txt).split('\n')) { let l = ''; for (const p of par.split(/\s+/).filter(Boolean)) { const t = l ? l + ' ' + p : p; if (l && this.c.measureText(t).width > w) { out.push(l); l = p; } else l = t; } out.push(l); }
      return out;
    }
    // escreve e anda para baixo; devolve a altura usada
    txt(txt, o) {
      const x = o.x ?? M, w = o.w ?? L - M - x, al = o.al || 1.38, ls = this.quebrar(txt, w, o), solto = o.y === undefined; let a0 = o.y ?? this.y, n0 = 0;
      ls.forEach((l, i) => { if (solto && a0 + (i - n0 + 1) * o.t * al > A - M - 4) { this.nova(); a0 = this.y; n0 = i; } this.fonte(o); this.c.fillStyle = o.cor || TINTA; const by = a0 + o.t * .95 + (i - n0) * o.t * al; this.c.fillText(l, x, by); this.pgs.at(-1).linhas.push({l, x, y: by, t: o.t, w: this.c.measureText(l).width}); });
      const h = (ls.length - n0) * o.t * al; if (solto) this.y = a0 + h + (o.d || 0); return h;
    }
    alt(txt, o) { return this.quebrar(txt, o.w ?? L - 2 * M, o).length * o.t * (o.al || 1.38); }
    caixa(x, y, w, h, cor, r = [4, 22, 4, 4]) { const c = this.c; c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = cor; c.fill(); }
    chips(xs, o = {}) {
      const t = 13, x0 = o.x ?? M, max = x0 + (o.w ?? L - M - x0); let x = x0; this.fonte({t, p: 600});
      for (const s of xs) {
        const ls = this.quebrar(s, max - x0 - 26, {t, p: 600}), w = Math.max(...ls.map(l => this.c.measureText(l).width)) + 26, h = 10 + ls.length * 18;
        if (x > x0 && x + w > max) { x = x0; this.y += 36; }
        if (x === x0) this.cabe(h + 8);
        this.caixa(x, this.y, w, h, o.fundo || '#e4dff2', 14); ls.forEach((l, i) => this.txt(l, {t, p: 600, x: x + 13, w: 999, y: this.y + 6 + i * 18, cor: o.cor || TINTA}));
        x += w + 8; if (ls.length > 1) { this.y += h - 28; }
      }
      this.y += 28 + (o.d ?? 16);
    }
    cabe(h, voltar) { if (this.y + h > A - M - 20) { this.nova(); if (voltar) voltar(); return true; } return false; }
  }

  const imagem = src => new Promise(r => { if (!src) return r(null); const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  function foto(d, im, x, y, w, h, c) {
    d.caixa(x, y + 9, w, h, c, [4, 44, 4, 4]); const g = d.c; g.save(); g.beginPath(); g.roundRect(x, y, w, h, [4, 44, 4, 4]); g.clip();
    const k = Math.max(w / im.naturalWidth, h / im.naturalHeight), iw = im.naturalWidth * k, ih = im.naturalHeight * k; g.imageSmoothingQuality = 'high';
    g.drawImage(im, x - (iw - w) / 2, y - (ih - h) * .25, iw, ih); g.restore();
  }

  /* ---------- conteúdo ---------- */
  const baixo = t => t.charAt(0).toLowerCase() + t.slice(1);
  const rot = (d, t) => d.cabe(64) && 0 || d.txt(t, {t: 12.5, p: 600, cor: MUDO, d: 5});
  const corpo = (d, t, o = {}) => d.txt(t, {t: 15.5, al: 1.45, d: 14, ...o});
  function secao(d, n, chave, tit) {
    d.nova(); const c = cor(chave); d.c.fillStyle = '#0b0910'; d.c.fillRect(0, 0, L, 148); d.c.fillStyle = c; d.c.fillRect(0, 148, L, 7);
    d.txt(String(n), {t: 84, f: 'd', it: 1, p: 400, cor: c, x: M, y: 28}); d.txt(tit, {t: 35, f: 'c', p: 700, cor: '#fff', x: M + 84, y: 58});
    d.y = 190;
  }
  function conselhos(d, id, chave, tit = 'Como chegar lá') {
    const r = D.plano(id, null, nome()); if (!r || !r.dicas.length) return;
    const w = L - 2 * M - 22, h = 46 + r.dicas.reduce((s, t) => s + d.alt(t, {t: 15.5, al: 1.42, w}) + 13, 0);
    d.cabe(h); d.y += 8; d.txt(tit, {t: 23, f: 'c', p: 700, d: 8});
    r.dicas.forEach(t => { const y = d.y; d.txt(t, {t: 15.5, al: 1.42, x: M + 20, w, d: 13}); d.c.fillStyle = cor(chave); d.c.fillRect(M, y + 2, 4, d.y - y - 13); });
  }
  const pagina = {
    nicho(d) {
      const s = D.ler('nicho'), r = D.placarNicho(s); if (!r.length) return corpo(d, 'Este exercício ainda não foi feito.');
      const n = X.NICHOS[r[0][0]], m = r[1] && X.NICHOS[r[1][0]], mk = s.marcas || {}, tem = n.marcas.filter(x => mk[x]), falta = n.marcas.filter(x => !mk[x]);
      rot(d, 'O mercado te lê como'); d.txt(n.nome, {t: 52, f: 'd', it: 1, p: 400, al: 1.1, d: 12}); corpo(d, n.jeito, {t: 18});
      corpo(d, `${D.txt(s, 'produto') ? `O seu produto: ${baixo(D.txt(s, 'produto')).replace(/\.+$/, '')}. Ele não é o nicho: o nicho é o jeito de comunicar. ` : ''}${m ? `O tempero é ${m.nome}. ` : ''}${n.ex === nome() ? '' : `Referência do nicho: ${n.ex}.`}`);
      if (tem.length) { rot(d, 'Marcadores que já estão no seu conteúdo'); d.chips(tem); }
      if (falta.length) { rot(d, 'Marcadores para construir'); d.chips(falta, {fundo: '#ffd23f'}); }
      conselhos(d, 'nicho', 'nicho');
    },
    comunidade(d) {
      const v = D.ler('valores'), s = D.ler('comunidade'), c = D.comparar();
      if (D.lista(v, 'valores').length) {
        rot(d, 'O que você não negocia'); d.txt(D.lista(v, 'valores').join(' · '), {t: 31, f: 'd', it: 1, p: 400, al: 1.18, d: 14});
        if (D.txt(v, 'indigna')) { rot(d, 'O que te indigna'); corpo(d, D.txt(v, 'indigna')); }
        if (D.lista(v, 'proposito')[0]) { rot(d, 'O seu propósito com o público'); corpo(d, D.lista(v, 'proposito')[0]); }
      }
      if (c) {
        d.y += 6; d.txt('Você e a sua comunidade', {t: 23, f: 'c', p: 700, d: 8});
        for (let i = 0; i < c.de; i++) { d.c.beginPath(); d.c.arc(M + 13 + i * 34, d.y + 13, 12, 0, 7); d.c.fillStyle = i < c.n ? cor('comunidade') : '#d9d4e8'; d.c.fill(); }
        d.txt(`${c.n} de ${c.de} em comum`, {t: 16, p: 700, x: M + c.de * 34 + 10, y: d.y + 3}); d.y += 42;
        if (D.txt(s, 'quem')) { rot(d, 'Quem mais participa'); corpo(d, D.txt(s, 'quem')); }
        if (c.iguais.length) { rot(d, 'Já aparece na comunidade'); d.chips(c.iguais); }
        if (c.so.length) { rot(d, 'Falta aparecer'); d.chips(c.so, {fundo: '#ffd23f'}); }
        if (D.txt(s, 'procura')) { rot(d, 'O que o público também procura'); corpo(d, D.txt(s, 'procura')); }
        conselhos(d, 'comunidade', 'comunidade');
      }
      conselhos(d, 'valores', 'comunidade', 'Como os seus valores aparecem em vídeo');
    },
    persona(d) {
      const s = D.ler('persona'), f = D.frasesPersona(s); if (!f.length) return corpo(d, 'Este exercício ainda não foi feito.');
      rot(d, 'A sua persona pública'); d.txt(f.join(' '), {t: 20, al: 1.42, d: 16});
      const meus = D.valoresDe(null, s); if (meus.length) { rot(d, 'Não negocia'); d.chips(meus); }
      conselhos(d, 'persona', 'persona');
      d.nova(); d.txt('Os 10 pilares', {t: 30, f: 'c', p: 700, d: 14});
      D.PILARES.forEach(([t], i) => {
        const r = s['p' + (i + 1)] || {}, op = i === 1 ? meus.join(', ') : D.lista(s, 'p' + (i + 1))[0] || '', ab = (r.txt || '').trim(), jun = r.juntos ? `Para criar juntos${r.plano ? ': ' + r.plano : ''}` : '', w = L - 2 * M - 54;
        const h = 24 + (op ? d.alt(op, {t: 14, w}) : 0) + (ab ? d.alt(ab, {t: 14, w}) : 0) + (jun ? d.alt(jun, {t: 14, w}) + 6 : 0) + 20;
        d.cabe(h); const y = d.y; d.txt(String(i + 1), {t: 32, f: 'd', it: 1, p: 400, cor: cor('persona'), y: y - 6}); const x = M + 54;
        d.txt(t, {t: 17, f: 'c', p: 700, x, d: 1});
        if (op) d.txt(op, {t: 14, p: 600, x}); if (ab) d.txt(ab, {t: 14, x, cor: '#3b3650'});
        if (jun) { d.caixa(x - 8, d.y + 2, w + 8, d.alt(jun, {t: 14, p: 600, w}) + 4, '#ffd23f', 6); d.y += 4; d.txt(jun, {t: 14, p: 600, x, w, d: 3}); }
        if (!op && !ab && !jun) d.txt('Em aberto.', {t: 14, x, cor: MUDO});
        d.y += 8; d.c.fillStyle = '#d9d4e8'; d.c.fillRect(x, d.y, w, 1); d.y += 10;
      });
    },
    tendencia(d) {
      const s = D.ler('linha'), r = D.placar(s); if (!r.length) return corpo(d, 'Este exercício ainda não foi feito.');
      const l = D.LINHAS[r[0][0]], m = r[1] && D.LINHAS[r[1][0]], ln = id => D.txt(s, id).split('\n').map(x => x.trim()).filter(Boolean);
      rot(d, 'O seu ponto de partida'); d.txt(l[0], {t: 48, f: 'd', it: 1, p: 400, al: 1.12, d: 10}); corpo(d, l[1], {t: 18});
      l[2].forEach((x, i) => { d.txt(`${i + 1}.`, {t: 16, p: 700, y: d.y}); d.txt(x, {t: 16, x: M + 28, d: 4}); }); d.y += 10;
      if (m) corpo(d, `Combina com: ${m[0]}. ${m[1]}`);
      if (ln('entra').length) { rot(d, 'O que entra'); d.chips(ln('entra')); } if (ln('fora').length) { rot(d, 'O que nunca entra'); d.chips(ln('fora'), {fundo: TINTA, cor: '#fff'}); }
      conselhos(d, 'linha', 'tendencia');
    },
    algoritmo(d) {
      const s = D.ler('mitos'), ps = X.EX.mitos.passos, f = ps.filter(p => D.lista(s, p.id).length); if (!f.length) return corpo(d, 'Este exercício ainda não foi feito.');
      rot(d, 'Mito ou verdade: os seus acertos'); d.txt(`${D.acertos(s)} de ${ps.length}`, {t: 48, f: 'd', it: 1, p: 400, al: 1.12, d: 14});
      ps.forEach(p => { const w = L - 2 * M - 96, h = d.alt(p.t, {t: 15.5, p: 600, w}) + d.alt(p.porque, {t: 14, w}) + 16; d.cabe(h); const y = d.y;
        d.caixa(M, y, 80, 26, p.certo ? '#bff0cf' : '#ffd0d8', 13); d.txt(p.certo ? 'Verdade' : 'Mito', {t: 13, p: 700, x: M + (p.certo ? 14 : 26), y: y + 4}); d.txt(p.t, {t: 15.5, p: 600, x: M + 96, w}); d.txt(p.porque, {t: 14, x: M + 96, w, cor: '#3b3650', d: 14}); });
      conselhos(d, 'mitos', 'algoritmo');
    },
  };

  async function montar() {
    const d = new Doc(), ts = temas(), notas = D.ler('notas'), nm = nome(), im = await imagem(D.alunoFoto());
    await Promise.all([F.d, F.c, F.b].map(f => document.fonts.load(`20px ${f}`).catch(() => 0)));
    const hoje = new Date().toLocaleDateString('pt-BR', {day: 'numeric', month: 'long', year: 'numeric'});
    // capa
    d.nova('#0b0910'); const g = d.c; let gr = g.createRadialGradient(L * .95, -60, 0, L * .95, -60, 820); gr.addColorStop(0, '#1702a7'); gr.addColorStop(1, '#1702a700'); g.fillStyle = gr; g.fillRect(0, 0, L, A);
    gr = g.createRadialGradient(0, A, 0, 0, A, 720); gr.addColorStop(0, '#61065e'); gr.addColorStop(1, '#61065e00'); g.fillStyle = gr; g.fillRect(0, 0, L, A);
    d.txt('Mentoria de conteúdo com Arapê Malik', {t: 16, p: 600, cor: '#fff', y: 58});
    if (im) { const w = Math.min(390, Math.max(230, im.naturalWidth * 1.3)), h = w * 1.12; foto(d, im, L - M - w, 118, w, h, cor(ts[0])); }
    d.y = im ? 600 : 420; d.txt(nm, {t: nm.length > 22 ? 58 : 76, f: 'd', it: 1, p: 400, al: 1.04, cor: '#fff', d: 14}); d.txt('O guia da sua presença nas redes', {t: 24, f: 'c', p: 700, cor: '#fff', d: 22});
    ts.forEach((k, i) => { d.txt(`${i + 1}`, {t: 22, f: 'd', it: 1, p: 400, cor: cor(k), y: d.y - 2}); d.txt(TITULO[k], {t: 16, p: 600, cor: '#e9e6f5', x: M + 30, d: 5}); });
    d.txt(hoje, {t: 14, cor: '#c9c4dc', y: A - 70});
    // um tema por página
    ts.forEach((k, i) => {
      if (!pagina[k] && !(notas[k] || '').trim()) return;   // sem exercício e sem anotação: entra só no plano das semanas
      secao(d, i + 1, k, TITULO[k]); if (pagina[k]) pagina[k](d);
      if ((notas[k] || '').trim()) { d.cabe(90); rot(d, 'O que combinamos'); corpo(d, notas[k].trim(), {t: pagina[k] ? 15.5 : 18}); }
    });
    // plano das semanas
    secao(d, ts.length + 1, 'roteiro', 'O plano das próximas semanas'); corpo(d, 'Um treino por semana, na ordem da nossa conversa. Faça, confira se funcionou e só então passe para o próximo.');
    ts.forEach((k, i) => {
      const trs = (EXS[k] || []).map(id => D.plano(id, null, nm)).filter(Boolean).map(r => r.treino); if (!trs.length && PRATICA[k]) trs.push(PRATICA[k]);
      const w = L - 2 * M - 44, o = {t: 14.5, al: 1.4, w: w - 22}, alt = 24 + 24 + trs.reduce((s, [, ps, sin]) => s + 30 + ps.reduce((a, p) => a + d.alt(p, o) + 3, 0) + (sin ? d.alt('Funcionou se: ' + baixo(sin), {...o, w, p: 600}) + 8 : 0) + 8, 0) + d.alt('Para casa: ' + baixo(CASA[k]), {...o, w}) + 18;
      d.cabe(alt + 16); const y = d.y; d.caixa(M, y, L - 2 * M, alt, '#fff'); d.c.fillStyle = cor(k); d.c.fillRect(M, y, 6, alt); d.y = y + 16; const x = M + 26;
      d.txt(`Semana ${i + 1} · ${TITULO[k]}`, {t: 13, p: 600, cor: MUDO, x, d: 4});
      trs.forEach(([t, ps, sin]) => { d.txt(t, {t: 21, f: 'c', p: 700, x, d: 1}); ps.forEach((p, n) => { d.txt(`${n + 1}`, {t: 14.5, p: 700, x, y: d.y}); d.txt(p, {...o, x: x + 22, d: 3}); }); if (sin) { d.y += 4; d.txt('Funcionou se: ' + baixo(sin), {...o, p: 600, x, w, d: 4}); } d.y += 8; });
      d.txt('Para casa: ' + baixo(CASA[k]), {...o, x, w, cor: '#3b3650'}); d.y = y + alt + 16;
    });
    if ((notas.geral || '').trim()) { d.cabe(110); d.txt('Combinados', {t: 23, f: 'c', p: 700, d: 6}); corpo(d, notas.geral.trim()); }
    d.pgs.forEach((p, i) => { if (!i) return; d.c = p.cv.getContext('2d'); const q = d.pgs; d.pgs = [p]; d.txt(nm, {t: 11.5, cor: MUDO, y: A - 42}); d.txt(String(i + 1), {t: 11.5, cor: MUDO, x: L - M - 14, w: 40, y: A - 42}); d.pgs = q; });
    return {blob: await pdf(d.pgs, `Mentoria de ${nm}`), paginas: d.pgs};
  }

  /* ---------- escrever o arquivo PDF ---------- */
  const WIN = {'€': 128, '…': 133, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151};
  const cod = s => [...s.normalize('NFC')].map(ch => { const n = WIN[ch] || ch.charCodeAt(0); return ch.length > 1 || n > 255 ? '' : '()\\'.includes(ch) ? '\\' + ch : n > 126 ? '\\' + n.toString(8).padStart(3, '0') : ch; }).join('');
  async function pdf(pgs, titulo) {
    const enc = new TextEncoder(), partes = [], pos = []; let tam = 0;
    const por = b => { if (typeof b === 'string') b = enc.encode(b); partes.push(b); tam += b.length; }, obj = (n, ...bs) => { pos[n] = tam; por(`${n} 0 obj\n`); bs.forEach(por); por('\nendobj\n'); };
    const W = 595.28, H = 841.89, k = W / L, med = document.createElement('canvas').getContext('2d');
    por('%PDF-1.4\n'); por(new Uint8Array([37, 226, 227, 207, 211, 10]));
    obj(1, '<</Type/Catalog/Pages 2 0 R/Lang(pt-BR)>>'); obj(2, `<</Type/Pages/Count ${pgs.length}/Kids[${pgs.map((_, i) => `${5 + i * 3} 0 R`).join(' ')}]>>`);
    obj(3, '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>'); obj(4, `<</Title(${cod(titulo)})/Author(${cod('Arapê Malik')})>>`);
    for (let i = 0; i < pgs.length; i++) {
      const p = pgs[i], n = 5 + i * 3, jpg = new Uint8Array(await (await new Promise(r => p.cv.toBlob(r, 'image/jpeg', .9))).arrayBuffer());
      const t = p.linhas.filter(l => l.l.trim()).map(l => { med.font = `${l.t}px Helvetica, Arial`; const z = l.w / (med.measureText(l.l).width || 1) * 100; return `/F1 ${(l.t * k).toFixed(2)} Tf ${z.toFixed(1)} Tz 1 0 0 1 ${(l.x * k).toFixed(2)} ${(H - l.y * k).toFixed(2)} Tm (${cod(l.l)} ) Tj`; }).join('\n');
      const c = `q ${W} 0 0 ${H} 0 0 cm /I Do Q\nBT 3 Tr\n${t}\nET`;
      obj(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</Font<</F1 3 0 R>>/XObject<</I ${n + 2} 0 R>>>>/Contents ${n + 1} 0 R>>`);
      obj(n + 1, `<</Length ${enc.encode(c).length}>>\nstream\n${c}\nendstream`);
      obj(n + 2, `<</Type/XObject/Subtype/Image/Width ${p.cv.width}/Height ${p.cv.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>\nstream\n`, jpg, '\nendstream');
    }
    const x = tam; por(`xref\n0 ${pos.length}\n0000000000 65535 f \n${pos.slice(1).map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${pos.length}/Root 1 0 R/Info 4 0 R>>\nstartxref\n${x}\n%%EOF`);
    return new Blob(partes, {type: 'application/pdf'});
  }
  const arquivo = () => `Mentoria - ${nome().replace(/[\\/:*?"<>|]/g, '')} - ${new Date().toLocaleDateString('sv')}.pdf`;
  async function baixar() {
    const {blob, paginas} = await montar(), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = arquivo(); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    return paginas.length;
  }

  /* ---------- tela «PDF da mentoria» ---------- */
  function abrir(sozinho) {
    if (document.querySelector('.xo')) return;
    const ts = temas(), fal = faltam(), notas = D.ler('notas'), el = document.createElement('div'), sem = ts.filter(k => !EXS[k]);
    el.className = 'xo xmat'; el.style.setProperty('--c', '#e04cff'); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'PDF da mentoria'); el.tabIndex = -1;
    el.innerHTML = `<header><b>PDF da mentoria</b><span class="xquem">${D.alunoFoto() ? `<img src="${esc(D.alunoFoto())}" alt="">` : ''}${esc(nome())}</span><span style="flex:1"></span><button class="xf" title="Fechar (Esc)">&times;</button></header>
      <main><div class="xtr"><section><h2>${fal.length ? 'Ainda falta' : 'Mentoria completa'}</h2><ul>${ts.map(k => { const f = (EXS[k] || []).filter(id => fal.includes(id)); return `<li>${esc(TITULO[k])}${f.length ? `<small>falta: ${f.map(id => esc(X.EX[id].titulo)).join(' e ')}</small>` : ''}</li>`; }).join('')}</ul></section>
      <section class="xcomb"><h2>O que combinamos</h2>${[...sem, 'geral'].map(k => `<label>${esc(k === 'geral' ? 'Combinados finais' : TITULO[k])}<textarea data-nota="${k}" placeholder="Opcional. Entra no PDF.">${esc(notas[k] || '')}</textarea></label>`).join('')}</section></div></main>
      <footer><button class="xb sec" data-f>Fechar</button><button class="xb pri" data-b>Baixar PDF</button></footer>`;
    document.body.appendChild(el); document.body.classList.add('exon'); el.focus(); el.animate([{opacity: 0}, {opacity: 1}], {duration: 220});
    const bt = el.querySelector('[data-b]'), fechar = () => { document.removeEventListener('keydown', tecla, true); el.remove(); document.body.classList.remove('exon'); };
    const tecla = e => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); fechar(); } else if (!['Enter', ' ', 'Tab'].includes(e.key)) e.stopPropagation(); };
    document.addEventListener('keydown', tecla, true);
    el.querySelectorAll('[data-nota]').forEach(t => t.oninput = () => { notas[t.dataset.nota] = t.value; D.gravar('notas', null, notas); });
    el.querySelector('.xf').onclick = el.querySelector('[data-f]').onclick = fechar;
    bt.onclick = async () => { bt.disabled = true; bt.textContent = 'Montando…'; try { const n = await baixar(); toast(`PDF baixado: ${n} páginas.`); } catch (e) { console.error(e); toast('Não deu para montar o PDF. Tente de novo.'); } bt.disabled = false; bt.textContent = 'Baixar de novo'; };
    if (sozinho) bt.click();
  }
  Aula.material = {abrir, montar, faltam, temas};
})();
