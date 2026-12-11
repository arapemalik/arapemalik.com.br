/* Conselhos e treinos do fim de cada exercício (11/12/2026).
   Base: o PDF «Guia de Nicho para Criadores» (pilares, vozes, propósito, três blocos, regra quebrada).
   Só texto e escolha do texto: para mudar um conselho, mude a frase aqui.
   Cada função recebe as respostas e devolve {tem, falta, dicas (até 3), treino: [nome, passos, sinal de que funcionou]}. */
window.CONSELHOS = (() => {
  const op = (s, id) => (s[id] && s[id].op) || [], txt = (s, id) => ((s[id] && s[id].txt) || '').trim();
  const com = (t, obj) => obj[Object.keys(obj).find(k => t && t.startsWith(k))];

  /* ---------- persona: um conselho e um treino para cada pilar ---------- */
  const PILAR = {   // [conselho quando falta, treino]
    1: ['Escolha uma ideia só. Quem defende cinco não é lembrado por nenhuma.', ['A ideia em uma frase', ['Escreva em uma frase a ideia que você quer plantar.', 'Grave a mesma ideia de 3 jeitos, com 15 segundos cada.', 'Mostre a 3 pessoas, sem explicar.'], 'Elas repetem a ideia com as próprias palavras.']],
    2: ['Valor aparece no que você recusa. Comece listando os seus «não».', ['O seu não', ['Imagine uma marca que paga muito bem e fere um valor seu.', 'Escreva a recusa em 3 linhas.', 'Leia em voz alta, sem pedir desculpas.'], 'A recusa explica quem você é, sem atacar ninguém.']],
    3: ['Parta da voz que você usa com quem te ama. A voz da padaria não serve para a câmera.', ['Uma história, três vozes', ['Conte a mesma história como se falasse com um desconhecido.', 'Conte de novo, como no trabalho. Depois, como para um amigo.', 'Grave a quarta: a autoridade do trabalho com a proximidade do amigo.'], 'Um amigo ouve a quarta e diz: «é você falando».']],
    4: ['Escolha dois elementos e repita. Mude a pauta, nunca a moldura.', ['Sem som', ['Coloque 5 vídeos seus lado a lado, sem som.', 'Anote o que se repete e o que parece de outra pessoa.', 'Escolha 2 elementos e use nos próximos 5 vídeos.'], 'Alguém reconhece que é seu antes de ouvir.']],
    5: ['Sem origem, o público não tem por quem torcer. Escolha uma virada, não a vida inteira.', ['A origem em um minuto', ['Escreva 3 frases: como era, o que virou, o que você faz hoje por causa disso.', 'Conte em 1 minuto, com uma cena concreta.', 'Corte tudo o que for explicação.'], 'Quem ouve quer saber o que veio depois.']],
    6: ['Misture o seu assunto com algo que ninguém espera de você.', ['A mistura', ['Liste 3 assuntos e 3 coisas que você sabe fazer.', 'Cruze os dois e escreva 5 títulos.', 'Grave o mais estranho, não o mais seguro.'], 'Nenhum outro criador do seu nicho poderia assinar esse vídeo.']],
    7: ['Escolha uma postura e mantenha. Ela diz ao público o que esperar de você.', ['A mesma notícia, três posturas', ['Escolha uma notícia do seu nicho.', 'Comente como 3 arquétipos diferentes, 30 segundos cada.', 'Assista e fique com o que deu menos trabalho.'], 'Você não precisou atuar.']],
    8: ['Persona forte não agrada a todos. Decida para quem você não fala.', ['Terça, 22h', ['Escreva o desabafo de quem te assiste, em primeira pessoa.', 'Responda em vídeo, como se fosse só para essa pessoa.', 'Não diga «pessoal» nem «galera».'], 'Alguém comenta que parecia falar com ele.']],
    9: ['Comece pelo que você já repete sem perceber. Bordão inventado soa falso.', ['Cinco vezes igual', ['Pergunte a 3 amigos qual frase ou gesto é a sua cara.', 'Escolha um e coloque no mesmo ponto de 5 vídeos seguidos.', 'Não mude antes do quinto.'], 'Alguém repete nos comentários.']],
    10: ['Decida os limites antes da crise. Persona sem porta vira prisão.', ['As três gavetas', ['Faça 3 listas: conto sempre, conto só depois de resolvido, nunca conto.', 'Passe seus últimos 10 posts pelas listas.', 'Cole as listas onde você grava.'], 'Você sabe dizer não para uma pauta sem pensar muito.']],
  };
  const VOZ = {
    Direta: 'Fala direta: diga a conclusão primeiro e use a história para provar.',
    Calorosa: 'Fala próxima: coloque uma opinião firme em cada vídeo, para o carinho vir com autoridade.',
    'Irônica': 'Fala irônica: mostre também do que você gosta. Só ironia afasta.',
    Calma: 'Fala calma: comece pela frase mais forte, para a pessoa esperar o resto.',
  };
  const ARQ = {
    'O Sábio': 'Todo Sábio precisa de uma dúvida em público. Mostre também o que você ainda não sabe.',
    'O Rebelde': 'Rebelde precisa de causa. Diga contra o que você está e a favor de quê.',
    'O Bobo': 'O humor abre a porta: termine com uma coisa séria que só você diria.',
    'O Criador': 'Mostre o processo, não só a obra pronta. É o seu jeito de ver que prende.',
    'O Cara Comum': 'Gente como a gente precisa de detalhe real: preço, lugar, erro.',
  };
  const SENTE = {
    Parte: 'Para virar grupo, repita as referências internas e explique uma por vídeo a quem chegou agora.',
    Acolhida: 'Para acolher, responda comentários com perguntas, não só com obrigado.',
    'Mais inteligente': 'Dê à pessoa uma frase que ela consiga repetir no almoço.',
    Energizada: 'Termine com uma coisa pequena que dê para fazer hoje.',
  };
  const TENSAO = [   // respostas que puxam para lados opostos
    [{3: 'Irônica', 8: 'Acolhida'}, 'Cuidado: a fala é ácida e a promessa é acolher. A ironia mira o problema, nunca quem assiste.'],
    [{3: 'Calma', 7: 'O Bobo'}, 'Fala calma e humor combinam no contraste: diga o absurdo com cara séria.'],
    [{3: 'Calma', 7: 'O Rebelde'}, 'Rebelde de voz calma é raro e fica na memória. Não grite: escolha palavras duras.'],
    [{1: 'Entreter', 7: 'O Sábio'}, 'Você quer divertir com postura de Sábio. Comece pela curiosidade e deixe a aula para o meio.'],
    [{5: 'O sobrevivente', 10: 'Baixa'}, 'A sua história é de dor e a exposição é baixa. Conte a virada e o que aprendeu, sem os detalhes íntimos.'],
    [{5: 'O explorador', 7: 'O Sábio'}, 'Você se vê como explorador e quer ser o Sábio. Ensine o que descobriu ontem, não o que sempre soube.'],
    [{7: 'O Cara Comum', 8: 'Parte'}, 'Gente como a gente e grupo exclusivo puxam para lados opostos. Crie piada interna que qualquer um aprenda em um vídeo.'],
    [{10: 'Alta'}, 'Exposição alta pede uma porta trancada. Escolha hoje um assunto que nunca vai entrar.'],
  ];
  function persona(s, c) {
    const nomes = c.pilares, ids = nomes.map((_, i) => i + 1), ok = i => i === 2 ? c.valores.length : op(s, 'p' + i).length;
    const falta = ids.filter(i => (s['p' + i] || {}).juntos || !ok(i)), raso = ids.filter(i => !falta.includes(i) && !txt(s, 'p' + i));
    const t = TENSAO.find(([cond]) => Object.entries(cond).every(([i, v]) => (op(s, 'p' + i)[0] || '').startsWith(v)));
    const jeito = [com(op(s, 'p3')[0], VOZ), com(op(s, 'p7')[0], ARQ), com(op(s, 'p8')[0], SENTE)];
    const dicas = [t && t[1], ...falta.slice(0, 2).map(i => `${nomes[i - 1]}: ${PILAR[i][0].charAt(0).toLowerCase() + PILAR[i][0].slice(1)}`), ...jeito];
    const alvo = falta[0] || [9, 6, 4, 5, 3, 8, 1, 7, 2, 10].find(i => raso.includes(i)) || 3;
    if (c.quem) return {tem: ids.filter(i => ok(i)).map(i => nomes[i - 1]), falta: [], dicas: jeito,
      treino: [`Imite ${c.nome}`, [`Fale 30 segundos sobre a sua semana como ${c.nome} falaria.`, 'Quem assiste anota o que entregou: voz, gesto, roupa, palavra.', 'Escolha um desses recursos e procure o seu equivalente.'], 'Dá para reconhecer sem dizer o nome. O grande comunicador é aquele que pode ser imitado.']};
    return {tem: ids.filter(i => !falta.includes(i)).map(i => nomes[i - 1]), falta: falta.map(i => nomes[i - 1]), dicas, treino: PILAR[alvo][1]};
  }

  /* ---------- nicho ---------- */
  const NICHO = {   // treino de cada nicho
    esportes: ['Reação com lado', ['Escolha um lance ou uma notícia do dia.', 'Grave a reação na hora, sem roteiro.', 'Termine com uma opinião que divide a torcida.'], 'Os comentários discutem o lance, não o vídeo.'],
    games: ['Jogo em voz alta', ['Jogue 10 minutos narrando tudo o que pensa.', 'Marque os 3 momentos em que você se esqueceu da câmera.', 'Corte só esses.'], 'A graça aparece para quem nunca jogou.'],
    lifestyle: ['A rotina com fio', ['Filme 5 momentos do seu dia.', 'Escolha uma pergunta que ligue os cinco.', 'Narre por cima respondendo a pergunta.'], 'O vídeo não funciona com a rotina de outra pessoa.'],
    beleza: ['Do zero ao pronto', ['Grave o começo sem nada, com luz limpa.', 'Mostre cada passo de perto, com o nome do produto.', 'Diga uma coisa de que você não gostou.'], 'Alguém pergunta sobre um passo, não só sobre o produto.'],
    humor: ['A cena reconhecível', ['Anote 3 situações que irritam todo mundo na sua casa.', 'Transforme uma em cena de 30 segundos, com 2 personagens.', 'Corte até a primeira risada cair no começo.'], 'Alguém marca um amigo.'],
    moda: ['Uma peça, três histórias', ['Escolha uma peça sua.', 'Monte 3 combinações para 3 situações reais.', 'Explique a escolha, não a etiqueta.'], 'A pessoa usa a ideia com a roupa que já tem.'],
    gastronomia: ['Receita em três planos', ['Grave o prato pronto, as mãos fazendo e a primeira mordida.', 'Conte de onde veio a receita enquanto cozinha.', 'Corte o que não dá fome.'], 'Alguém manda foto do prato feito.'],
    financas: ['Conta de verdade', ['Escolha uma dúvida real do público.', 'Resolva com valores de um mês comum.', 'Termine com um passo para hoje.'], 'Alguém conta que fez a conta.'],
    educacao: ['Pergunta e prova', ['Escreva uma pergunta que uma criança faria.', 'Mostre a resposta antes de explicar.', 'Cite a fonte na tela.'], 'A pessoa consegue explicar para outra.'],
    saude: ['Mito contra fato', ['Pegue um mito que você ouve toda semana.', 'Responda em 3 frases, sem termo técnico.', 'Diga quando procurar atendimento.'], 'Alguém de fora da área entende na primeira vez.'],
    popcultura: ['A notícia com o seu tempero', ['Escolha a novidade do dia.', 'Conte em 20 segundos.', 'Use outros 20 para dizer o que ninguém comentou.'], 'O comentário seu é mais lembrado que a notícia.'],
    sociedade: ['Os três blocos', ['Comece por uma obra ou uma história.', 'Dê a explicação que a pessoa precisa para acompanhar.', 'Feche com a sua conclusão e uma provocação.'], 'A pessoa discorda ou concorda, mas não fica neutra.'],
  };
  function nicho(s, c) {
    const [a, b] = c.placar; if (!a) return null;
    const n = c.nichos[a[0]], mk = s.marcas || {}, falta = n.marcas.filter(m => !mk[m]), tem = n.marcas.filter(m => mk[m]), prod = txt(s, 'produto');
    return {tem, falta, dicas: [
      falta.length ? `Escolha um marcador só e repita nos próximos 3 vídeos: ${falta[0].charAt(0).toLowerCase() + falta[0].slice(1)}.` : 'Os marcadores já estão aí. Agora é repetir até o mercado reconhecer de longe.',
      b && a[1] - b[1] <= 2 ? `${n.nome} e ${c.nichos[b[0]].nome} quase empataram. Escolha qual vem na frente: a agência precisa de uma gaveta só.` : b && `${n.nome} é a moldura. ${c.nichos[b[0]].nome} entra como tempero, dentro do vídeo.`,
      prod && 'O que você vende aparece dentro da história, não no título.',
    ], treino: NICHO[a[0]]};
  }

  /* ---------- valores ---------- */
  const VALOR = {
    'Liberdade / Autenticidade': 'mostre uma escolha que foi contra o esperado.', 'Rigor / Profundidade': 'mostre a fonte e o que você descartou.',
    'Empatia / Acolhimento': 'conte a história do outro antes da sua.', 'Ousadia / Irreverência': 'diga logo no começo o que os outros evitam.',
    'Transparência / Vulnerabilidade': 'conte um erro e o que ele custou.', 'Excelência / Estética': 'mostre o cuidado: o detalhe que ninguém pediu.',
    Questionamento: 'transforme uma certeza de todo mundo em pergunta.', 'Mudança de vida': 'mostre o passo possível, não só a chegada.',
    Desejo: 'mostre o que se sonha e o caminho até lá.', 'Consciência': 'conte de onde vem algo que parece natural.',
    'Fé / Família': 'mostre na prática do dia, sem pregar.', Humor: 'use a graça para dizer o que seria duro a seco.',
  };
  const INCOMODO = ['O vídeo do incômodo', ['Lembre da última coisa que te deixou indignado.', 'Conte a cena em 30 segundos, sem dizer qual é o valor.', 'Pergunte a alguém: o que eu defendo nesse vídeo?'], 'A pessoa adivinha um dos seus valores.'];
  function valores(s) {
    const v = op(s, 'valores'); if (!v.length) return null;
    const falta = [!txt(s, 'indigna') && 'O que te indigna', !op(s, 'proposito').length && 'Propósito'].filter(Boolean);
    return {tem: v, falta, dicas: v.map(x => `${x.split(' / ')[0]}: ${VALOR[x]}`), treino: INCOMODO};
  }

  /* ---------- comunidade ---------- */
  function comunidade(s, c) {
    const r = c.comparar; if (!r) return null;
    const ap = op(s, 'apoio'), p = r.n / r.de, um = r.iguais[0], dois = r.so[0], curto = x => x.split(' / ')[0].toLowerCase();
    const apoio = ap.includes('Apoiou com dinheiro') || ap.includes('Comprou algo meu') ? 'Ela já paga por você. Pense em algo contínuo, não só em vendas soltas.'
      : ap.includes('Comprou por indicação') ? 'Ela já confia na sua indicação. Só indique o que passa pelos seus valores.'
      : ap.includes('Me defendeu') ? 'Quem te defende quer fazer parte. Dê um nome e um papel para essas pessoas.'
      : ap.includes('Comentou e compartilhou') ? 'Ela participa, mas ainda não apoia. Peça uma coisa pequena e clara por vídeo.' : 'Antes de vender, converse. Responda todo comentário por algumas semanas.';
    const treino = p >= .6 ? ['O ritual da turma', ['Escolha uma frase, um nome ou um dia que seja só de vocês.', 'Use em 4 publicações seguidas.', 'Agradeça pelo nome quem repetir.'], 'Alguém usa o ritual sem você pedir.']
      : um && dois ? ['O vídeo-ponte', [`Comece pelo que a comunidade já reconhece: ${curto(um)}.`, `No meio, mostre algo que ainda falta: ${curto(dois)}.`, 'Feche com uma pergunta que junte os dois.'], `Os comentários falam de ${curto(dois)}.`]
      : ['Cinco conversas', ['Escolha 5 pessoas que sempre comentam.', 'Pergunte por que seguem e o que pulam.', 'Anote as palavras delas, não a sua versão.'], 'Você descobre um motivo que não imaginava.'];
    return {tem: r.iguais, falta: r.so, dicas: [
      dois ? `Para ${curto(dois)} aparecer nos comentários, precisa aparecer antes em você.` : 'A comunidade já fala a sua língua. Aprofunde em vez de ampliar.',
      r.prop && r.prop !== 'Quase sempre' && 'Olhe o vídeo mais compartilhado: o que ele entregou que não estava no seu propósito?', apoio], treino};
  }

  /* ---------- linha editorial ---------- */
  const TRAVA = {
    'Não sei': 'Pauta não nasce na hora de gravar. Anote uma ideia por dia, mesmo ruim.', 'Começo': 'Escolha o ritmo da sua pior semana, não da melhor.',
    'Sei demais': 'Uma pergunta por vídeo. O resto vira o próximo.', 'A notícia': 'Só entre na notícia se tiver algo próprio a dizer. Chegar depois com ideia vale mais.',
    'Gravar': 'Separe o dia de escrever do dia de gravar. Cansa menos que fazer tudo junto.',
  };
  const CAMINHO = {
    pilares: ['Dez em cada', ['Escreva os seus pilares no alto de uma folha.', 'Liste 10 ideias embaixo de cada um, em 20 minutos.', 'O pilar que não chegou a 10 sai ou muda de nome.'], 'Você tem pauta para o mês sem abrir a rede.'],
    quadros: ['Três antes de estrear', ['Dê nome, dia e abertura ao quadro.', 'Grave 3 episódios antes de publicar o primeiro.', 'Mostre os 3 a alguém e pergunte o que se repete.'], 'A pessoa descreve o quadro em uma frase.'],
    mistura: ['Quente ou fria', ['Anote 5 pautas do seu nicho desta semana.', 'Marque as que ainda valem daqui a 6 meses: são as frias.', 'Grave duas frias e deixe guardadas.'], 'Uma semana corrida não te deixa sem publicar.'],
    mae: ['Um vira quatro', ['Grave 20 minutos respondendo uma pergunta grande.', 'Marque 4 trechos que se entendem sozinhos.', 'Escreva uma primeira frase nova para cada um.'], 'Cada corte funciona para quem não viu o original.'],
    lote: ['A tarde de gravação', ['Deixe 3 roteiros prontos na véspera.', 'Grave os 3 com a mesma luz, trocando só a roupa.', 'Anote onde você cansou.'], 'Você termina com energia para mais um.'],
  };
  function linha(s, c) {
    const a = c.placar[0]; if (!a) return null;
    const e = txt(s, 'entra'), f = txt(s, 'fora'), n = e.split('\n').filter(x => x.trim()).length;
    return {tem: [e && 'O que entra', f && 'O que nunca entra', op(s, 'tempo').length && 'Tempo definido'].filter(Boolean), falta: [!e && 'O que entra', !f && 'O que nunca entra'].filter(Boolean), dicas: [
      com(op(s, 'trava')[0], TRAVA), !f ? 'Decida o que nunca entra. É isso que te salva nos dias de assunto em alta.' : 'Releia a lista do que não entra antes de aceitar uma pauta em alta.',
      !e ? 'Escolha de 3 a 5 assuntos seus antes de pensar em formato.' : n > 5 && `São ${n} assuntos. Corte até 5 para o público saber o que esperar.`], treino: CAMINHO[a[0]]};
  }

  /* ---------- mitos ---------- */
  function mitos(s, c) {
    if (!c.respondidas) return null;
    return {tem: [], falta: [], dicas: [c.erros.length ? `Para rever: ${c.erros[0]}` : 'Você separa bem mito de regra. Use isso para arriscar.', 'Regra quebrada precisa de motivo. Vídeo longo no Instagram pede horário em que a pessoa tenha tempo.', 'Pesquise o seu caminho: o que vale para outro conteúdo pode não valer para o seu.'],
      treino: ['Quebre uma regra', ['Escolha uma regra que não combina com o seu conteúdo.', 'Mude só ela em 3 vídeos e mantenha todo o resto.', 'Anote a retenção e os envios de cada um.'], 'Você sabe dizer se a regra vale para você, com os seus números.']};
  }
  return {persona, nicho, valores, comunidade, linha, mitos};
})();
