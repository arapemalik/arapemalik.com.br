/* Exercícios interativos da aula (11/12/2026) — pedido do PDF «Guia de Nicho para Criadores».
   Tela cheia, animados. Respostas ficam só neste navegador (localStorage), separadas por mentorado:
   nunca entram no conteudo/<tema>.json, para não criar versão nem recarregar o quadro no meio da aula. */
(() => {
  const {esc, toast} = Aula;

  /* ---------- dados: nichos ---------- */
  const NICHOS = {
    esportes:  {nome: 'Esportes', foto: 'casimiro', ex: 'Casimiro', jeito: 'Torce, reage e comenta junto com quem assiste.',
      marcas: ['Calendário de jogos na pauta', 'Reação na hora', 'Opinião com lado', 'Gíria de torcida', 'Convidados do meio']},
    games:     {nome: 'Games', foto: 'alanzoka', ex: 'Alanzoka', jeito: 'Joga com o público, não para o público.',
      marcas: ['Tela do jogo visível', 'Reação espontânea', 'Série por jogo', 'Live e cortes', 'Piada interna']},
    lifestyle: {nome: 'Lifestyle', foto: 'virginia', ex: 'Virginia Fonseca', jeito: 'A própria vida é o programa.',
      marcas: ['Rotina em série', 'Casa, família e viagens', 'Bastidor constante', 'Produto dentro da rotina', 'Rosto em quase tudo']},
    beleza:    {nome: 'Beleza', foto: 'bianca', ex: 'Bianca Andrade (Boca Rosa)', jeito: 'Mostra no próprio rosto, do começo ao fim.',
      marcas: ['Antes e depois', 'Close e luz limpa', 'Tutorial passo a passo', 'Nome do produto na tela', 'Resenha sincera']},
    humor:     {nome: 'Humor', foto: 'whindersson', ex: 'Whindersson Nunes', jeito: 'Transforma o cotidiano em cena.',
      marcas: ['Piada nos primeiros segundos', 'Personagens que voltam', 'Situação reconhecível', 'Ritmo de corte', 'Vontade de marcar um amigo']},
    moda:      {nome: 'Moda', foto: 'camila', ex: 'Camila Coutinho', jeito: 'Cura: escolhe, combina e explica.',
      marcas: ['Look inteiro em cena', 'Assinatura visual', 'Tendência explicada', 'Marca marcada', 'Cobertura de evento']},
    gastronomia: {nome: 'Gastronomia', foto: 'paola', ex: 'Paola Carosella', jeito: 'A mão faz, a voz acompanha.',
      marcas: ['Prato pronto no começo', 'Mãos em cena', 'Som da comida', 'Receita na legenda', 'História do prato']},
    financas:  {nome: 'Finanças e carreira', foto: 'nath', ex: 'Nath Finanças', jeito: 'Traduz o difícil para a vida de quem trabalha.',
      marcas: ['Exemplo com valor real', 'Passo que dá para fazer hoje', 'Fonte na tela', 'Sem promessa de ganho', 'Dúvida do público vira pauta']},
    educacao:  {nome: 'Educação e ciência', foto: 'ibere', ex: 'Iberê Thenório (Manual do Mundo)', jeito: 'Começa com uma pergunta e prova na frente da câmera.',
      marcas: ['Pergunta no título', 'Demonstração', 'Fonte citada', 'Série por tema', 'Conclusão clara']},
    saude:     {nome: 'Saúde e bem-estar', foto: 'drauzio', ex: 'Drauzio Varella', jeito: 'Autoridade calma, sem assustar.',
      marcas: ['Formação ou vivência dita', 'Mito contra fato', 'Linguagem simples', 'Fonte citada', 'Limite: não é consulta']},
    popcultura: {nome: 'Entretenimento e cultura pop', foto: 'hugo', ex: 'Hugo Gloss', jeito: 'Conta a novidade antes e com tempero.',
      marcas: ['Velocidade', 'Imagem do assunto na tela', 'Bordão ou comentário próprio', 'Quadro de notícias', 'Presença em evento']},
    sociedade: {nome: 'Cultura e sociedade', foto: 'arape', ex: 'Arapê Malik', jeito: 'Usa uma história para explicar o mundo.',
      marcas: ['Tese clara', 'Contexto histórico', 'Fonte na tela', 'Opinião assumida', 'Provocação no fim']},
  };
  const FOTO = k => `midia/${k === 'arape' ? 'arape' : 'p-' + k}.jpg`;

  const VALORES = ['Liberdade / Autenticidade', 'Rigor / Profundidade', 'Empatia / Acolhimento', 'Ousadia / Irreverência', 'Transparência / Vulnerabilidade', 'Excelência / Estética',
    'Questionamento', 'Mudança de vida', 'Desejo', 'Consciência', 'Fé / Família', 'Humor'];
  const PROPOSITOS = ['Fazer rir', 'Criticar ou melhorar o mundo', 'Compartilhar desejos', 'Referenciar um estilo de vida'];

  /* ---------- dados: exercícios ---------- */
  const COMUNICADORES = [['silvio', 'Silvio Santos'], ['anamaria2', 'Ana Maria Braga'], ['lula', 'Lula'], ['marina', 'Marina Silva'], ['brown2', 'Mano Brown'], ['ivete', 'Ivete Sangalo']];
  const PILARES = [
    ['Propósito e causa', 'Por que você cria, além de fama e dinheiro.', 'Se você pudesse plantar uma única ideia ou provocar uma única mudança na cabeça de quem te acompanha, qual seria?',
      'Qual é o impacto principal que você busca gerar na sua audiência?', ['Inspirar e motivar pessoas a agirem.', 'Educar, informar e trazer clareza sobre temas difíceis.', 'Entreter, divertir e oferecer um alívio da rotina.', 'Provocar reflexão, questionar padrões e gerar debate.']],
    ['Valores inegociáveis', 'O filtro para marcas, temas e crises.', 'Que tipo de comportamento, discurso ou proposta comercial você recusaria imediatamente, mesmo que pagasse muito bem?',
      'Escolha até 3 palavras que melhor definem sua ética de trabalho:', VALORES.slice(0, 6), 3],
    ['Voz e tom', 'Voz de palco = a voz de objetivo (autoridade) + a voz íntima (proximidade). Fuja da voz neutra.', 'Se o seu conteúdo fosse uma conversa em um bar ou café, como seus amigos descreveriam o seu jeito de falar? Qual é a diferença entre a sua voz de palco e a do dia a dia?',
      'Como você prefere conduzir sua comunicação?', ['Direta, rápida e sem rodeios.', 'Calorosa, próxima e como um conselho de amigo.', 'Irônica, ácida e cheia de referências pop.', 'Calma, reflexiva e quase poética.']],
    ['Identidade visual', '«TV é hábito», dizia o Boni. A pauta é original; a moldura é sempre a mesma.', 'Quais são os 2 ou 3 elementos visuais (uma cor, um acessório, um tipo de enquadramento, um cenário) que você pode repetir em quase tudo o que produz?',
      'Qual universo visual mais combina com a sua energia?', ['Minimalista, limpo e organizado.', 'Vibrante, colorido e cheio de estímulos.', 'Urbano, cru e com estética de bastidores («vida real»).', 'Dramático, contrastado e cinematográfico.']],
    ['Narrativa de origem', 'A história que faz o público torcer por você.', 'Qual foi o maior obstáculo, fracasso ou «virada de chave» da sua vida que explica por que você faz o que faz hoje?',
      'Qual papel você ocupa na sua própria história hoje?', ['O explorador que está descobrindo as coisas junto com o público.', 'O especialista que já trilhou o caminho e agora ensina os atalhos.', 'O inconformado que decidiu fazer diferente do que o mercado exige.', 'O sobrevivente que transformou uma dor pessoal em arte ou trabalho.']],
    ['Diferencial', 'O cruzamento de habilidades que só você tem.', 'Complete: «Existem várias pessoas falando sobre o meu tema, mas eu sou a única pessoa que mistura [tema principal] com [interesse ou habilidade inusitada].»',
      'Onde está a sua maior vantagem criativa?', ['Na minha bagagem técnica ou experiência de vida única.', 'Na minha capacidade de traduzir coisas complexas de um jeito simples.', 'No meu carisma, humor e timing de edição/atuação.', 'Na curadoria e no olhar estético que aplico ao conteúdo.']],
    ['Arquétipo', 'Um clichê que funciona: o público entende rápido quem você é.', 'Qual personagem de filme, série, livro ou figura histórica tem uma postura parecida com a que você quer projetar?',
      'Qual dessas posturas mais te representa?', ['O Sábio: busca a verdade, analisa dados e ensina com profundidade.', 'O Rebelde: quebra regras, desafia o senso comum e fala o que ninguém tem coragem.', 'O Bobo da Corte: usa o humor, a leveza e a brincadeira para conectar e criticar.', 'O Criador: foca na expressão artística, na originalidade e em construir algo novo.', 'O Cara Comum: é acessível, pé no chão e gera identificação imediata («gente como a gente»).']],
    ['Público e comunidade', 'Persona potente não agrada a todos. O que você não faz também te define.', 'Qual é a maior frustração ou desejo secreto da pessoa que assiste ao seu conteúdo às 22h de uma terça-feira?',
      'Como você quer que a sua audiência se sinta ao fazer parte da sua comunidade?', ['Parte de um grupo exclusivo que entende referências internas.', 'Acolhida em um espaço seguro sem julgamentos.', 'Mais inteligente e preparada para o mundo.', 'Energizada e com vontade de criar ou mudar algo.']],
    ['Rituais e bordões', 'Repetição gera confiança. O público espera pelo que conhece.', 'Que frase de abertura, encerramento, gesto ou quadro fixo você pode instaurar? Que frase sua (ou de alguém à sua volta) já é marca registrada?',
      'Qual formato de ritual faz mais sentido para o seu estilo?', ['Uma saudação ou bordão verbal logo nos primeiros 3 segundos.', 'Um quadro semanal fixo com nome próprio.', 'Uma forma específica de interagir nos comentários ou responder dúvidas.', 'Um elemento físico recorrente em cena (uma caneca, um objeto, uma música de fundo).']],
    ['Limites: você e a persona', 'A força que fez a Karol Conká no palco virou vilã no reality. Saber a diferença te protege.', 'Quais assuntos da sua vida pessoal (relacionamentos, família, rotina íntima, opiniões políticas) estão totalmente fora do seu conteúdo?',
      'Qual nível de exposição você considera saudável para manter a longo prazo?', ['Alta: compartilho minha rotina e bastidores quase em tempo real.', 'Moderada: mostro minha personalidade e opiniões, mas preservo minha intimidade e família.', 'Baixa / focada no trabalho: 90% no meu tema ou arte e 10% na vida pessoal.']],
  ];
  const o = (t, v) => ({t, v});
  const EX = {
    nicho: {
      titulo: 'Qual é o seu nicho?', passos: [
        {id: 'produto', t: 'O que você vende?', s: 'Anote e esqueça por um minuto. Nicho não é produto: é o jeito de comunicar.', aberta: 'Ex.: aulas de inglês, consultas, shows…'},
        {id: 'conta', t: 'Quando você conta seu assunto para um amigo, o que sai primeiro?', auto: 1, ops: [o('Uma história engraçada', {humor: 3, popcultura: 1}), o('Uma explicação', {educacao: 3, financas: 1, saude: 1}), o('Uma dica para usar hoje', {beleza: 1, gastronomia: 1, financas: 2, saude: 2, moda: 1}), o('Uma opinião sobre o mundo', {sociedade: 3, esportes: 1}), o('Um pedaço do meu dia', {lifestyle: 3, moda: 1})]},
        {id: 'camera', t: 'O que a câmera mostra quase sempre?', auto: 1, ops: [o('Eu falando', {sociedade: 2, educacao: 2, financas: 2, saude: 2, humor: 1}), o('Minhas mãos fazendo', {gastronomia: 3, beleza: 2, educacao: 1}), o('Meu rosto, meu corpo, minha roupa', {moda: 3, beleza: 3}), o('Minha rotina, casa e viagens', {lifestyle: 3}), o('Uma tela: jogo, partida, vídeo, notícia', {games: 3, esportes: 2, popcultura: 2, sociedade: 1})]},
        {id: 'volta', t: 'Por que a pessoa volta?', auto: 1, ops: [o('Para rir', {humor: 3}), o('Para aprender', {educacao: 2, financas: 2, saude: 2}), o('Para se inspirar no meu jeito de viver', {lifestyle: 3, moda: 1, beleza: 1}), o('Para entender o que está acontecendo', {sociedade: 3, popcultura: 3, esportes: 1}), o('Para testar em casa', {gastronomia: 3, beleza: 2}), o('Para torcer ou jogar junto', {esportes: 3, games: 3})]},
        {id: 'ano', t: 'Sem o seu produto, sobre o que você falaria por um ano inteiro?', auto: 1, ops: Object.entries(NICHOS).map(([k, n]) => o(n.nome, {[k]: 4}))},
        {id: 'lista', t: 'Em que foto da agência você entraria?', s: 'Ao lado de quem a marca te colocaria?', auto: 1, ops: Object.entries(NICHOS).map(([k, n]) => ({t: n.ex, sub: n.nome, foto: FOTO(n.foto), v: {[k]: 3}}))},
      ], fim: fimNicho, curto: s => { const r = placarNicho(s); return r.length ? `Nicho: <b>${esc(NICHOS[r[0][0]].nome)}</b>${r[1] ? ` · tempero: ${esc(NICHOS[r[1][0]].nome)}` : ''}` : ''; }},
    valores: {
      titulo: 'Quais são os seus valores?', passos: [
        {id: 'indigna', t: 'O que te deixa indignado?', aberta: 'A resposta costuma apontar um valor.'},
        {id: 'valores', t: 'Escolha até 3 valores que você não negocia', multi: 3, ops: VALORES.map(v => o(v))},
        {id: 'proposito', t: 'Qual é o seu propósito com o público?', ops: PROPOSITOS.map(v => o(v))},
      ], fim: fimValores, curto: s => lista(s, 'valores').length ? `Valores: <b>${esc(lista(s, 'valores').join(' · '))}</b>` : ''},
    comunidade: {
      titulo: 'Que comunidade já existe?', passos: [
        {id: 'quem', t: 'Quem mais comenta e responde?', s: 'Abra o perfil agora e leia os últimos comentários.', sp: 'Pense na plateia, nos fãs e em quem defende essa pessoa.', aberta: 'Quem são, como falam, o que pedem.'},
        {id: 'valores', t: 'Quais desses valores aparecem nos comentários?', s: 'São os valores do exercício 1. O que o público elogia e defende?', multi: 4, dinamica: quem => [...lista(ler('valores', quem), 'valores'), 'Nenhum deles'].map(v => o(v)), falta: 'valores'},
        {id: 'procura', t: 'O que o público procura que não está nessa lista?', aberta: 'Ex.: companhia, dica rápida, polêmica…'},
        {id: 'proposito', t: 'Os vídeos mais compartilhados cumprem o propósito?', sd: quem => { const v = lista(ler('valores', quem), 'proposito')[0]; return v ? `O propósito escolhido foi: ${v}.` : ''; }, ops: ['Quase sempre', 'Às vezes', 'Não: servem para outra coisa'].map(v => o(v))},
        {id: 'apoio', t: 'O que essa comunidade já fez por você?', multi: 5, ops: ['Comentou e compartilhou', 'Comprou por indicação', 'Comprou algo meu', 'Apoiou com dinheiro', 'Me defendeu', 'Ainda nada'].map(v => o(v))},
      ], fim: fimComunidade, curto: s => { const c = comparar(); return c ? `Em comum com você: <b>${c.n} de ${c.de}</b>` : ''; }},
    persona: {
      titulo: 'Quem é essa pessoa em público?', passos: PILARES.map(([t, s, aberta, perg, ops, multi], i) => ({id: 'p' + (i + 1), n: i + 1, t, s, pergunta: aberta, aberta: 'Resposta curta…', perg, multi, ops: ops.map(x => o(x)), juntos: 1, ...(i === 1 ? {valores: 1} : {})})),
      fim: fimPersona, curto: s => { const n = PILARES.filter((_, i) => i === 1 ? valoresDe(null, s).length : lista(s, 'p' + (i + 1)).length).length; return n ? `<b>${n} de 10</b> pilares respondidos` : ''; }},
    linha: {
      titulo: 'Qual organização cabe na sua vida?', passos: [
        {id: 'tempo', t: 'Quanto tempo você tem por semana?', auto: 1, ops: [o('Um turno', {lote: 2, mae: 2}), o('Dois ou três turnos', {pilares: 2, quadros: 2, mae: 1}), o('Todo dia um pouco', {mistura: 3, quadros: 1})]},
        {id: 'trava', t: 'O que mais te trava?', auto: 1, ops: [o('Não sei sobre o que falar', {pilares: 3}), o('Começo e abandono', {quadros: 3}), o('Sei demais e não sei resumir', {mae: 3}), o('A notícia passa e eu perco', {mistura: 3}), o('Gravar cansa', {lote: 3})]},
        {id: 'assunto', t: 'Seu assunto vence?', auto: 1, ops: [o('Não: serve o ano todo', {pilares: 1, mae: 2, lote: 2}), o('Sim: depende do dia', {mistura: 3}), o('Um pouco dos dois', {quadros: 2, mistura: 1, pilares: 1})]},
        {id: 'entra', t: 'O que entra?', s: 'De 3 a 5 assuntos que são seus.', aberta: 'Um por linha.'},
        {id: 'fora', t: 'O que nunca entra?', s: 'O que você vai ignorar, mesmo que esteja em alta.', aberta: 'Um por linha.'},
      ], fim: fimLinha, curto: s => { const r = placar(s); return r.length ? `Caminho: <b>${esc(LINHAS[r[0][0]][0])}</b>` : ''; }},
    mitos: {
      titulo: 'Mito ou verdade?', passos: [
        ['Um vídeo que foi mal derruba o canal inteiro.', 0, 'O YouTube diz que olha a resposta a cada vídeo, um por um.', 'YouTube Ajuda', 'https://support.google.com/youtube/answer/141805?hl=en'],
        ['Se eu parar uma semana, o algoritmo me pune.', 0, 'O YouTube estudou milhares de canais e não achou relação entre a pausa e a mudança nas views.', 'YouTube Ajuda', 'https://support.google.com/youtube/answer/141805?hl=en'],
        ['O algoritmo procura vídeos para a pessoa, não pessoas para o vídeo.', 1, 'É o que o YouTube explica: ele acha vídeos para o seu público, não empurra o seu vídeo.', 'YouTube Ajuda', 'https://support.google.com/youtube/answer/141805?hl=en'],
        ['Enviar o vídeo para um amigo pesa mais que curtir, para alcançar gente nova.', 1, 'Segundo Adam Mosseri, do Instagram, o envio pesa um pouco mais para quem ainda não te segue.', 'Buffer', 'https://buffer.com/resources/instagram-algorithms/'],
        ['Quanto mais seguidores, mais o TikTok entrega.', 0, 'O TikTok diz que seguidores não são fator direto na recomendação.', 'TikTok', 'https://newsroom.tiktok.com/en-us/how-tiktok-recommends-videos-for-you/'],
        ['Vídeo vertical tem que ter menos de 3 minutos.', 0, 'O Arapê publica vídeos de até 20 minutos no Instagram, e virou referência de roteiro com eles.', 'caso do Arapê', ''],
      ].map(([t, certo, porque, fonte, url], i) => ({id: 'm' + i, t, certo, porque, fonte, url, ops: [o('Mito'), o('Verdade')]})),
      fim: fimMitos, curto: s => { const n = EX.mitos.passos.filter(p => lista(s, p.id).length).length; return n ? `Acertos: <b>${acertos(s)} de ${EX.mitos.passos.length}</b>` : ''; }},
  };
  const LINHAS = {
    pilares: ['Pilares', 'De 3 a 5 temas fixos, em rodízio. Toda ideia cabe em um deles ou não entra.', ['Escolher os pilares', 'Listar 10 ideias em cada um', 'Rodar um por publicação']],
    quadros: ['Quadros fixos', 'Um ou dois quadros com nome, dia e formato. Muda o assunto, nunca a moldura.', ['Dar nome ao quadro', 'Fixar o dia', 'Gravar 3 episódios antes de estrear']],
    mistura: ['Quente e fria', 'Uma reserva de pautas frias gravadas + espaço livre para a pauta do dia.', ['Gravar 4 pautas frias', 'Guardar um espaço livre na semana', 'Só entrar na quente se tiver algo próprio a dizer']],
    mae: ['Um conteúdo vira vários', 'Uma aula ou conversa longa por quinzena, cortada em vídeos curtos.', ['Escolher uma pergunta grande', 'Gravar sem pressa', 'Tirar de 4 a 6 cortes']],
    lote: ['Gravação em lote', 'Um dia para gravar, os outros para editar e viver.', ['Separar roteiros prontos', 'Gravar tudo com a mesma luz', 'Agendar e descansar']],
  };

  /* ---------- guardar ---------- */
  const alunoId = () => { try { return sessionStorage.getItem('aula.sel') || 'geral'; } catch (e) { return 'geral'; } };
  const alunoNome = () => { try { return (sessionStorage.getItem('aula.sel') && localStorage.getItem('aula.aluno')) || ''; } catch (e) { return ''; } };
  const K = (id, quem) => `aula.ex.${quem || alunoId()}.${id}`;
  const ler = (id, quem) => { try { return JSON.parse(localStorage.getItem(K(id, quem)) || '{}'); } catch (e) { return {}; } };
  const gravar = (id, quem, s) => { try { localStorage.setItem(K(id, quem), JSON.stringify(s)); } catch (e) {} };
  const lista = (s, id) => (s[id] && s[id].op) || [];
  const valoresDe = (quem, s) => { const v = lista(ler('valores', quem), 'valores'); return v.length ? v : lista(s, 'p2'); };   // um lugar só para os valores
  const alunoFoto = () => { try { return (sessionStorage.getItem('aula.sel') && sessionStorage.getItem('aula.foto')) || ''; } catch (e) { return ''; } };
  const fotoDe = quem => quem ? FOTO(quem) : alunoFoto();
  const exemplo = () => { try { return sessionStorage.getItem('aula.exemplo') || ''; } catch (e) { return ''; } };   // a mesma personalidade segue de um exercício para o outro

  /* ---------- contas ---------- */
  function soma(ex, s) {
    const p = {};
    ex.passos.forEach(q => lista(s, q.id).forEach(t => { const op = (q.ops || []).find(x => x.t === t); Object.entries((op && op.v) || {}).forEach(([k, v]) => p[k] = (p[k] || 0) + v); }));
    return Object.entries(p).sort((a, b) => b[1] - a[1]);
  }
  const placarNicho = s => soma(EX.nicho, s), placar = s => soma(EX.linha, s);
  const acertos = s => EX.mitos.passos.filter(p => lista(s, p.id)[0] === (p.certo ? 'Verdade' : 'Mito')).length;
  function comparar(quem) {
    const a = ler('valores', quem), b = ler('comunidade', quem), meus = lista(a, 'valores');
    if (!meus.length || !lista(b, 'valores').length) return null;
    const iguais = meus.filter(v => lista(b, 'valores').includes(v)), prop = lista(b, 'proposito')[0];
    return {iguais, so: meus.filter(v => !iguais.includes(v)), prop, n: iguais.length + (prop === 'Quase sempre' ? 1 : 0), de: meus.length + 1, a, b};
  }
  /* ---------- telas finais ---------- */
  const chips = (xs, c = '') => `<div class="xchips">${xs.map(x => `<span class="${c}">${esc(x)}</span>`).join('')}</div>`;
  const txt = (s, id) => ((s[id] && s[id].txt) || '').trim();
  const baixo = t => t.charAt(0).toLowerCase() + t.slice(1).replace(/\.$/, '');
  const retrato = quem => { const f = fotoDe(quem); return f ? `<img src="${esc(f)}" alt="">` : ''; };
  function fimNicho(s, el, quem) {
    const r = placarNicho(s);
    if (!r.length) return vazio;
    const n = NICHOS[r[0][0]], m = r[1] && NICHOS[r[1][0]], mk = s.marcas || {};
    setTimeout(() => el.querySelectorAll('[data-mk]').forEach(b => b.onclick = () => { const k = b.dataset.mk; mk[k] = !mk[k]; s.marcas = mk; b.classList.toggle('on', mk[k]); gravar('nicho', quem, s); }));
    return `<div class="xres">${retrato(quem)}<div>
      <small>o mercado te lê como</small><h2>${esc(n.nome)}</h2>
      ${txt(s, 'produto') ? `<p class="xp">O produto é <b>${esc(txt(s, 'produto'))}</b>. O nicho é outro: é o jeito de comunicar.</p>` : `<p class="xp">${esc(n.jeito)}</p>`}
      <p class="xp">${m ? `Com tempero de <b>${esc(m.nome)}</b>. ` : ''}Referência do nicho: ${esc(n.ex)}.</p>
      <small>marcadores: toque no que já existe no perfil. O resto é lição.</small>
      <div class="xmk">${n.marcas.map(x => `<button data-mk="${esc(x)}" class="${mk[x] ? 'on' : ''}">${esc(x)}</button>`).join('')}</div></div></div>`;
  }
  const vazio = '<div class="xres"><div><h2>Falta responder</h2><p class="xp">Volte e escolha as respostas para ver o resultado.</p></div></div>';
  function fimValores(s, el, quem) {
    if (!lista(s, 'valores').length) return vazio;
    return `<div class="xres">${retrato(quem)}<div><small>o que sustenta o seu conteúdo</small><h2>${esc(lista(s, 'valores').join(' · '))}</h2>
      ${lista(s, 'proposito')[0] ? `<p class="xp">Propósito: <b>${esc(lista(s, 'proposito')[0])}</b></p>` : ''}
      <p class="xp">Não vamos perguntar de novo: esses valores seguem para a comunidade e para a persona.</p></div></div>`;
  }
  function fimComunidade(s, el, quem, nome) {
    const c = comparar(quem);
    if (!c) return vazio;
    const tit = c.n / c.de >= .6 ? 'Estão alinhados' : c.n > 0 ? 'Alinhados em parte' : 'Falam línguas diferentes';
    const fazer = c.n / c.de >= .6 ? 'Aprofundar: dar nome, ritual e lugar para essa comunidade.' : c.n > 0 ? 'Começar pelo que já é comum e apresentar o resto aos poucos.' : 'Escolher: mudar a entrega ou formar outra comunidade, sabendo que leva tempo.';
    return `<div class="xres">${retrato(quem)}<div><small>${esc(nome)} × a comunidade</small><h2>${tit}</h2><div class="xpt">${Array.from({length: c.de}, (_, i) => `<i class="${i < c.n ? 'on' : ''}"></i>`).join('')}<b>${c.n} de ${c.de} em comum</b></div>
      <div class="x2"><div><small>já aparece na comunidade</small>${chips(c.iguais.length ? c.iguais : ['Nada ainda'])}</div><div><small>falta aparecer</small>${chips(c.so.length ? c.so : ['Nada: está tudo lá'], 'ab')}</div></div>
      ${c.prop ? `<p class="xp">Propósito nos mais compartilhados: <b>${esc(baixo(c.prop))}</b>.</p>` : ''}${txt(s, 'procura') ? `<p class="xp">O público também procura: <b>${esc(txt(s, 'procura'))}</b>.</p>` : ''}
      <p class="xp">${fazer}</p></div></div>`;
  }
  function frasesPersona(s) {
    const g = i => lista(s, 'p' + i)[0], cab = t => t.split(':')[0];
    const f = [];
    if (g(1)) f.push(`Cria para ${baixo(g(1))}.`);
    if (g(3)) f.push(`A comunicação é ${baixo(g(3))}.`);
    if (g(4)) f.push(`O visual é ${baixo(g(4))}.`);
    if (g(5)) f.push(`Na própria história, é ${baixo(g(5))}.`);
    if (g(6)) f.push(`A vantagem está ${baixo(g(6)).replace('minha', 'sua').replace('meu', 'seu').replace('aplico', 'aplica')}.`);
    if (g(7)) f.push(`Em público, é ${baixo(cab(g(7)))}.`);
    if (g(8)) f.push(`A pessoa que acompanha se sente ${baixo(g(8))}.`);
    if (g(9)) f.push(`O ritual é ${baixo(g(9))}.`);
    if (g(10)) f.push(`A exposição da vida pessoal é ${baixo(cab(g(10)))}.`);
    return f;
  }
  function fimPersona(s, el, quem, nome) {
    const meus = valoresDe(quem, s), f = frasesPersona(s);
    if (!f.length) return vazio;
    const juntos = PILARES.map((p, i) => [p[0], s['p' + (i + 1)] || {}]).filter(([, r]) => r.juntos);
    const texto = `${nome}: ${f.join(' ')}${meus.length ? ` Não negocia: ${meus.join(', ')}.` : ''}${juntos.length ? `\n\nPara criar juntos:\n${juntos.map(([t, r]) => `- ${t}${r.plano ? ': ' + r.plano : ''}`).join('\n')}` : ''}`;
    setTimeout(() => { const b = el.querySelector('#xcop'); if (b) b.onclick = () => navigator.clipboard.writeText(texto).then(() => toast('Copiado.'), () => toast('Não deu para copiar.')); });
    return `<div class="xres">${retrato(quem)}<div><small>persona pública</small><h2>${esc(nome)}</h2>
      <p class="xq">${f.map(esc).join(' ')}</p>${meus.length ? `<small>não negocia</small>${chips(meus)}` : ''}
      ${txt(s, 'p1') ? `<p class="xp">A ideia que quer plantar: <b>${esc(txt(s, 'p1'))}</b></p>` : ''}
      ${juntos.length ? `<small>para criar juntos</small>${chips(juntos.map(([t, r]) => r.plano ? `${t}: ${r.plano}` : t), 'ab')}` : ''}<button id="xcop" class="xb sec">Copiar o texto</button></div></div>`;
  }
  function fimLinha(s, el, quem) {
    const r = placar(s); if (!r.length) return vazio;
    const l = LINHAS[r[0][0]], m = r[1] && LINHAS[r[1][0]];
    const ln = id => txt(s, id).split('\n').map(x => x.trim()).filter(Boolean);
    return `<div class="xres">${retrato(quem)}<div><small>ponto de partida</small><h2>${esc(l[0])}</h2><p class="xq">${esc(l[1])}</p><ol class="xol">${l[2].map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      ${m ? `<p class="xp">Combina com: <b>${esc(m[0])}</b>.</p>` : ''}<div class="x2"><div><small>entra</small>${chips(ln('entra'))}</div><div><small>não entra</small>${chips(ln('fora'), 'ab')}</div></div></div></div>`;
  }
  function fimMitos(s) { return `<div class="xres"><img src="midia/v-eua.jpg" alt=""><div><small>resultado</small><h2>${acertos(s)} de ${EX.mitos.passos.length}</h2><p class="xp">Agora a pergunta que importa: qual regra faz sentido quebrar no seu conteúdo?</p></div></div>`; }

  /* ---------- depois da análise: conselho e treino (textos em conselhos.js) ---------- */
  function plano(id, quem, nome) {
    const s = ler(id, quem), c = {quem, nome};
    if (id === 'persona') Object.assign(c, {pilares: PILARES.map(p => p[0]), valores: valoresDe(quem, s)});
    if (id === 'nicho') Object.assign(c, {placar: placarNicho(s), nichos: NICHOS});
    if (id === 'comunidade') c.comparar = comparar(quem);
    if (id === 'linha') c.placar = placar(s);
    if (id === 'mitos') { const f = EX.mitos.passos.filter(p => lista(s, p.id).length); Object.assign(c, {respondidas: f.length, erros: f.filter(p => lista(s, p.id)[0] !== (p.certo ? 'Verdade' : 'Mito')).map(p => `«${p.t}» é ${p.certo ? 'verdade' : 'mito'}.`)}); }
    const r = CONSELHOS[id](s, c);
    if (r) r.dicas = r.dicas.filter(Boolean).slice(0, 3);
    return r;
  }
  function telaTreino(id, quem, nome, el) {
    const r = plano(id, quem, nome); if (!r) return vazio;
    const [t, passos, sinal] = r.treino, tit = quem ? `O que aprender com ${nome}` : 'Como chegar lá';
    const texto = `${EX[id].titulo} ${id === 'mitos' ? '' : `(${nome})`}\n\n${tit}\n${r.dicas.map(d => '- ' + d).join('\n')}\n\nTreino: ${t}\n${passos.map((p, i) => `${i + 1}. ${p}`).join('\n')}\nFuncionou se: ${sinal}`;
    setTimeout(() => { const b = el.querySelector('#xcop'); if (b) b.onclick = () => navigator.clipboard.writeText(texto).then(() => toast('Copiado.'), () => toast('Não deu para copiar.')); });
    return `<div class="xtr"><section><h2>${esc(tit)}</h2><ul>${r.dicas.map(d => `<li>${esc(d)}</li>`).join('')}</ul>
      ${!quem && r.tem.length ? `<small>já tem</small>${chips(r.tem)}` : ''}${!quem && r.falta.length ? `<small>falta firmar</small>${chips(r.falta, 'ab')}` : ''}</section>
      <section class="xtc"><small>treino</small><h2>${esc(t)}</h2><ol>${passos.map(p => `<li>${esc(p)}</li>`).join('')}</ol><p><b>Funcionou se:</b> ${esc(sinal)}</p><button id="xcop" class="xb sec">Copiar</button></section></div>`;
  }

  /* ---------- tela cheia ---------- */
  function abrir(id, aoFechar, ja) {
    const ex = EX[id]; if (!ex) return;
    const pessoas = id !== 'mitos', mentorado = alunoNome() || 'Você';
    let quem = null, i = pessoas ? -1 : 0, s = ler(id), nome = mentorado;
    const escolher = k => { quem = k || null; nome = quem ? COMUNICADORES.find(x => x[0] === quem)[1] : mentorado; s = ler(id, quem); i = 0; if (quem) { try { sessionStorage.setItem('aula.exemplo', quem); } catch (e) {} } desenha(1); };
    const antes = document.activeElement;
    if (document.querySelector('.xo')) return;
    const el = document.createElement('div'); el.className = 'xo'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', ex.titulo); el.tabIndex = -1;
    el.innerHTML = `<header><b>${esc(ex.titulo)}</b><span class="xquem"></span><div class="xbar"><i></i></div><span class="xn"></span><button class="xf" title="Fechar (Esc)">&times;</button></header><main></main><footer><button class="xb sec" data-n="-1">Voltar</button><button class="xb ref">Refazer</button><button class="xb pri" data-n="1">Próxima</button></footer>`;
    document.body.appendChild(el); document.body.classList.add('exon'); el.focus();
    el.animate([{opacity: 0}, {opacity: 1}], {duration: 220});
    const main = el.querySelector('main'), q = x => el.querySelector(x);
    let trava = false;
    const fechar = () => { document.removeEventListener('keydown', tecla, true); el.remove(); document.body.classList.remove('exon'); if (antes && antes.focus) antes.focus(); if (aoFechar) aoFechar(); };
    const salvar = () => gravar(id, quem, s);
    const ir = d => {
      const min = pessoas ? -1 : 0, novo = Math.max(min, Math.min(ex.passos.length + 1, i + d));
      if ((i > ex.passos.length || i === ex.passos.length && !plano(id, quem, nome)) && d > 0) { if (quem) return escolher(null); fechar(); if (i > ex.passos.length && Aula.material && !Aula.material.faltam().length) Aula.material.abrir(true); return; }   // terminou a personalidade → o mesmo exercício com o mentorado
      if (novo === i) return; i = novo; desenha(d);
    };
    function desenha(d = 1) {
      const p = ex.passos[i], n = ex.passos.length;
      q('.xbar i').style.width = Math.min(n, Math.max(0, i)) / n * 100 + '%';
      q('.xn').textContent = i < 0 ? '' : i > n ? 'treino' : i === n ? 'resultado' : `${i + 1} / ${n}`;
      q('.xquem').innerHTML = i < 0 || !pessoas ? '' : `${fotoDe(quem) ? `<img src="${esc(fotoDe(quem))}" alt="">` : ''}${esc(nome)}`;
      q('[data-n="-1"]').style.visibility = i <= (pessoas ? -1 : 0) ? 'hidden' : ''; q('.ref').style.display = i >= n ? '' : 'none';
      q('[data-n="1"]').textContent = i === n && plano(id, quem, nome) ? (quem ? 'O que aprender' : 'Como chegar lá') : i >= n ? (quem ? `Agora: ${alunoNome() ? alunoNome().split(' ')[0] : 'você'}` : 'Concluir') : i === n - 1 ? 'Ver resultado' : 'Próxima'; q('[data-n="1"]').style.visibility = i < 0 ? 'hidden' : '';
      if (i < 0) {
        const ja = exemplo(), f = alunoFoto();
        main.innerHTML = `<div class="xt"><h2>Quem vamos analisar?</h2><p>Primeiro uma personalidade: respondam como ela responderia. No fim, o mesmo exercício com ${esc(alunoNome() || 'você')}.</p></div><div class="xops fotos quem">${COMUNICADORES.map(([k, t]) => `<button class="xop f ${k === ja ? 'on' : ''}" data-q="${k}"><img src="${FOTO(k)}" alt=""><span>${esc(t)}</span></button>`).join('')}<button class="xop f eu ${f ? 'cf' : ''}" data-q="">${f ? `<img src="${esc(f)}" alt="">` : ''}<span>${esc(alunoNome() || 'Agora é com você')}</span></button></div>`;
        main.querySelectorAll('[data-q]').forEach(b => b.onclick = () => escolher(b.dataset.q));
      } else if (i > n) { main.innerHTML = telaTreino(id, quem, nome, el); if (!quem) { s.feito = 1; salvar(); } }   // feito: conta para o PDF final
      else if (i === n) main.innerHTML = ex.fim(s, el, quem, nome);
      else {
        const r = s[p.id] ||= {op: []}; r.op ||= [];
        const herda = p.valores ? lista(ler('valores', quem), 'valores') : [];   // já escolhidos no exercício de valores: só mostra
        const ops = p.dinamica ? p.dinamica(quem) : herda.length ? null : p.ops;
        if (p.dinamica) r.op = r.op.filter(t => ops.some(x => x.t === t));
        const fotos = ops && ops[0].foto, retr = pessoas && !fotos && !(ops && ops.length > 8) && fotoDe(quem), sub = p.sd ? p.sd(quem) : quem && p.sp || p.s;
        const falta = (ex.passos.find(x => x.falta) || {}).falta;   // avisa já na primeira pergunta, não no meio
        if (falta && !lista(ler(falta, quem), 'valores').length) {
          main.innerHTML = `<div class="xt"><h2>Primeiro, os valores</h2><p>Faça o exercício 1 com ${esc(nome)}. As respostas aparecem aqui sozinhas, sem perguntar de novo.</p><button class="xb pri" id="xval" style="margin-top:24px">Ir para o exercício 1</button></div>`;
          main.querySelector('#xval').onclick = () => { const k = quem; fechar(); abrir('valores', aoFechar, k); };
          q('[data-n="1"]').style.visibility = 'hidden'; return;
        }
        main.innerHTML = `<div class="xq1 ${retr ? 'cf' : ''}">${retr ? `<figure><img src="${esc(retr)}" alt="${esc(nome)}">${p.n ? `<b class="xnum">${p.n}</b>` : ''}</figure>` : ''}
          <div class="xt"><h2>${esc(p.t)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}
          ${p.pergunta ? `<h3>${esc(p.pergunta)}</h3>` : ''}${p.aberta ? `<textarea aria-label="${esc(p.pergunta || p.t)}" placeholder="${esc(p.aberta)}">${esc(r.txt || '')}</textarea>` : ''}
          ${herda.length ? `<h3>Já escolhidos no exercício de valores:</h3>${chips(herda)}` : p.perg ? `<h3>${esc(p.perg)}</h3>` : ''}
          ${ops ? `<div class="xops ${fotos ? 'fotos' : ''} ${ops.length > 6 && !fotos ? 'muitas' : ''}">${ops.map((x, k) => `<button class="xop ${x.foto ? 'f' : ''} ${r.op.includes(x.t) ? 'on' : ''}" aria-pressed="${r.op.includes(x.t)}" data-k="${k}">${x.foto ? `<img src="${x.foto}" alt="">` : `<i>${k + 1}</i>`}<span>${esc(x.t)}${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</span></button>`).join('')}</div>` : ''}
          <div class="xpq"></div>
          ${p.juntos ? `<div class="xj"><button class="xb sec ${r.juntos ? 'on' : ''}" id="xjun">${r.juntos ? 'Vamos criar juntos' : 'Não está claro? Criar juntos'}</button><input id="xpl" aria-label="Plano e referências" placeholder="Plano e referências" value="${esc(r.plano || '')}" ${r.juntos ? '' : 'hidden'}></div>` : ''}</div></div>`;
        const ta = main.querySelector('textarea'); if (ta) ta.oninput = () => { r.txt = ta.value; salvar(); };
        const pq = () => { if (p.porque && r.op.length) { const ok = r.op[0] === (p.certo ? 'Verdade' : 'Mito'); main.querySelector('.xpq').innerHTML = `<div class="xrev ${ok ? 'ok' : ''}"><b>${p.certo ? 'Verdade' : 'Mito'}</b><p>${esc(p.porque)}</p>${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.fonte)}</a>` : `<small>${esc(p.fonte)}</small>`}</div>`; } };
        pq();
        main.querySelectorAll('.xop').forEach(b => b.onclick = () => {
          if (trava) return;
          const t = ops[+b.dataset.k].t, tem = r.op.includes(t), max = p.multi || 1;
          if (tem) r.op = r.op.filter(x => x !== t); else if (p.dinamica && (t === 'Nenhum deles' || r.op.includes('Nenhum deles'))) r.op = [t]; else if (max === 1) r.op = [t]; else if (r.op.length < max) r.op.push(t); else return toast(`Escolha até ${max}. Toque em um para soltar.`);
          main.querySelectorAll('.xop').forEach(x => { const on = r.op.includes(ops[+x.dataset.k].t); x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
          b.animate([{transform: 'scale(1)'}, {transform: 'scale(1.05)'}, {transform: 'scale(1)'}], {duration: 320, easing: 'ease-out'});
          salvar(); pq();
          if (p.auto && !tem) { trava = true; setTimeout(() => { trava = false; if (el.isConnected) ir(1); }, 520); }
        });
        const jb = main.querySelector('#xjun'), pl = main.querySelector('#xpl');
        if (jb) { jb.onclick = () => { r.juntos = !r.juntos; jb.classList.toggle('on', r.juntos); jb.textContent = r.juntos ? 'Vamos criar juntos' : 'Não está claro? Criar juntos'; pl.hidden = !r.juntos; if (r.juntos) pl.focus(); salvar(); }; pl.oninput = () => { r.plano = pl.value; salvar(); }; }
      }
      main.scrollTop = 0;
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        main.querySelectorAll('h2,h3,.xt>p,textarea,figure,.xres>img').forEach((x, k) => x.animate([{opacity: 0, transform: `translateX(${d * 50}px)`}, {opacity: 1, transform: 'none'}], {duration: 480, delay: k * 40, easing: 'cubic-bezier(.2,1,.3,1)', fill: 'backwards'}));
        main.querySelectorAll('.xop,.xmk button,.xchips span,.xpt i,.xtr li').forEach((x, k) => x.animate([{opacity: 0, transform: 'translateY(34px) scale(.94)'}, {opacity: 1, transform: 'none'}], {duration: 520, delay: 140 + k * 45, easing: 'cubic-bezier(.2,1.35,.4,1)', fill: 'backwards'}));
      }
    }
    function tecla(e) {
      const campo = e.target.closest && e.target.closest('input,textarea');
      if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); return campo ? campo.blur() : fechar(); }
      if (campo) return;
      if (e.key === 'Tab') { const fs = [...el.querySelectorAll('button,textarea,input,a')].filter(x => x.offsetParent); const a = document.activeElement; if (e.shiftKey && (a === fs[0] || a === el)) { e.preventDefault(); fs[fs.length - 1].focus(); } else if (!e.shiftKey && a === fs[fs.length - 1]) { e.preventDefault(); fs[0].focus(); } return; }
      if (e.key === 'ArrowRight') { e.stopPropagation(); if (i >= 0 && i < ex.passos.length) ir(1); }
      else if (e.key === 'ArrowLeft') { e.stopPropagation(); ir(-1); }
      else if (/^[1-9]$/.test(e.key) && i >= 0) { const b = main.querySelector(`.xop[data-k="${e.key - 1}"]`); if (b) b.click(); }
      if (!['Enter', ' '].includes(e.key)) e.stopPropagation();
    }
    document.addEventListener('keydown', tecla, true);
    el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => ir(+b.dataset.n));
    q('.xf').onclick = fechar;
    q('.ref').onclick = () => { if (!confirm('Apagar as respostas deste exercício e começar de novo?')) return; s = {}; salvar(); i = 0; desenha(-1); };
    if (ja !== undefined) escolher(ja); else desenha(1);
  }
  Aula.ex = {dados: {ler, gravar, lista, txt, plano, comparar, placarNicho, placar, acertos, valoresDe, frasesPersona, alunoNome, alunoFoto, LINHAS, PILARES}, abrir, EX, NICHOS, FOTO, curto: id => EX[id] ? EX[id].curto(ler(id)) : '', nichoAtual: () => { const r = placarNicho(ler('nicho')); return r.length ? r[0][0] : null; }};
})();
