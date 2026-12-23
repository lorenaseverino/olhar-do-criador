// ============================================================================
// Base estruturada da operação Zampri × Fernanda Lima (@fernandalimapediatria)
// Auditada nas 20 reuniões (27/07 a 07/12/2026), 35 docs do Drive e pesquisa IG
// Regras editoriais: sentence case em títulos · zero palavra "real" · zero hashtags
// ============================================================================

export interface QuadrantPlayer {
  id: string;
  name: string;
  handle: string;
  followers: string;
  x: number; // 0..100
  y: number; // 0..100
  category: 'target' | 'current' | 'pediatra' | 'sono' | 'amamentacao' | 'parentalidade' | 'volume';
  quadrant: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  note: string;
}

export const QUADRANT_PLAYERS: QuadrantPlayer[] = [
  {
    id: 'fernanda-2027',
    name: 'Fernanda Lima (meta 2027)',
    handle: '@fernandalimapediatria',
    followers: 'Oceano azul 2027',
    x: 90,
    y: 88,
    category: 'target',
    quadrant: 'Q1',
    note: 'Clínica pediátrica 0 a 3 anos + biologia evolutiva + autópsias ácidas da indústria + série Lado B do berço + esteira na Mamaoca.',
  },
  {
    id: 'fernanda-2026',
    name: 'Fernanda Lima (hoje 2026)',
    handle: '@fernandalimapediatria',
    followers: '~100k · oferta oculta',
    x: 73,
    y: 57,
    category: 'current',
    quadrant: 'Q1',
    note: 'Autoridade fisiológica reconhecida, mas presa abaixo do teto por oferta online invisível no perfil e nomes de produto genéricos.',
  },
  {
    id: 'daniel-becker',
    name: 'Dr. Daniel Becker',
    handle: '@pediatriaintegralbr',
    followers: '~1,6M a 2,2M',
    x: 81,
    y: 72,
    category: 'pediatra',
    quadrant: 'Q1',
    note: 'Pediatria integral e ativismo cultural amplo em formato lo-fi. Não opera autópsias comerciais nem esteira prática 0 a 3 anos.',
  },
  {
    id: 'kelly-oliveira',
    name: 'Dra. Kelly Oliveira',
    handle: '@pediatriadescomplicada',
    followers: '~1,1M a 1,4M',
    x: 54,
    y: 67,
    category: 'pediatra',
    quadrant: 'Q1',
    note: 'Tela dividida em pautas quentes e catálogo amplo de cursos 0 a 6 anos. Mais próxima da cartilha institucional de mídia.',
  },
  {
    id: 'ana-escobar',
    name: 'Dra. Ana Escobar',
    handle: '@draanaescobar',
    followers: '~1,5M',
    x: 22,
    y: 82,
    category: 'pediatra',
    quadrant: 'Q2',
    note: 'Professora da USP e presença clássica em TV. Polo tradicional do jaleco e da medicina de consenso.',
  },
  {
    id: 'ana-jannuzzi',
    name: 'Dra. Ana Jannuzzi',
    handle: '@drajannuzzi',
    followers: 'Consolidado',
    x: 29,
    y: 68,
    category: 'pediatra',
    quadrant: 'Q2',
    note: 'Pediatra focada em protocolos e rotina de sono infantil (autora de O ano de ouro).',
  },
  {
    id: 'mame-bem',
    name: 'Instituto Mame Bem',
    handle: '@mamebem',
    followers: 'Referência B2B',
    x: 41,
    y: 61,
    category: 'amamentacao',
    quadrant: 'Q2',
    note: 'Tati Vargas (IBCLC): maior escola de formação de consultoras no paradigma técnico tradicional.',
  },
  {
    id: 'ana-teresa-muri',
    name: 'Dra. Ana Teresa Muri',
    handle: '@anateresamuri',
    followers: '~1M · GO + app IA',
    x: 31,
    y: 53,
    category: 'pediatra',
    quadrant: 'Q2',
    note: 'Ginecologista e obstetra com aplicativo de IA para mães e gravações em consultório.',
  },
  {
    id: 'paulo-telles',
    name: 'Dr. Paulo Telles',
    handle: '@drpaulotelles',
    followers: 'Consolidado',
    x: 42,
    y: 46,
    category: 'pediatra',
    quadrant: 'Q3',
    note: 'Pediatra e neonatologista de puericultura tradicional leve e tranquilizadora.',
  },
  {
    id: 'eliana-dias',
    name: 'Eliana Dias',
    handle: '@elianadiassonoinfantil',
    followers: 'Sono 0 a 36m · app',
    x: 12,
    y: 39,
    category: 'sono',
    quadrant: 'Q3',
    note: 'Consultoria comportamental de sono com método estruturado de rotina e aplicativo Zleep Baby.',
  },
  {
    id: 'fabiano-tebas',
    name: 'Dr. Fabiano Tebas',
    handle: '@dr.fabianotebas',
    followers: '~1,5M',
    x: 29,
    y: 31,
    category: 'pediatra',
    quadrant: 'Q3',
    note: 'Alto volume diário de caixinhas de pergunta + curso de sono e e-book de 10 passos de rotina.',
  },
  {
    id: 'karla-mendonca',
    name: 'Karla Mendonça',
    handle: '@bebedorminhoco',
    followers: 'Grande alcance',
    x: 10,
    y: 26,
    category: 'sono',
    quadrant: 'Q3',
    note: 'Polo extremo de treinamento preventivo de rotina e sono desde os primeiros dias.',
  },
  {
    id: 'macetes-de-mae',
    name: 'Macetes de Mãe',
    handle: '@macetesdemae',
    followers: 'Grande alcance',
    x: 21,
    y: 15,
    category: 'volume',
    quadrant: 'Q3',
    note: 'Shirley Hilgert: dicas cotidianas, achados e rotina materna em grande volume.',
  },
  {
    id: 'bianca-balassiano',
    name: 'Bianca Balassiano',
    handle: '@biancabala',
    followers: 'Psicóloga · IBCLC',
    x: 75,
    y: 45,
    category: 'amamentacao',
    quadrant: 'Q4',
    note: 'Forte em fisiologia da amamentação e desmame gentil, sem atuação clínica pediátrica 0 a 3 anos.',
  },
  {
    id: 'maya-eigenmann',
    name: 'Maya Eigenmann',
    handle: '@maya_eigenmann',
    followers: 'Grande alcance',
    x: 83,
    y: 34,
    category: 'parentalidade',
    quadrant: 'Q4',
    note: 'Pedagoga best-seller em educação positiva e neuroeducação com foco comportamental.',
  },
  {
    id: 'isa-minatel',
    name: 'Isa Minatel',
    handle: '@isa.minatel',
    followers: 'Grande alcance',
    x: 68,
    y: 23,
    category: 'parentalidade',
    quadrant: 'Q4',
    note: 'Psicopedagoga autora da Disciplina do equilíbrio, fora da clínica dos primeiros 1.000 dias.',
  },
  {
    id: 'samia-marsili',
    name: 'Samia Marsili',
    handle: '@samiamarsili',
    followers: '~1,6M a 1,7M',
    x: 54,
    y: 29,
    category: 'volume',
    quadrant: 'Q4',
    note: 'Pediatra fora da clínica ativa, mãe de 8 filhos, comunidade voltada à vida no lar.',
  },
];

export const FERNANDA_FIVE_CITIES = [
  {
    num: '01',
    name: 'Olhar',
    phrase: 'Criança vista de verdade dispensa conserto. Ela pede leitura.',
    proof: 'Caso Juliana e Ana Júlia · caso Archangelo (6 anos sem cortar frênulo) · foto dela pequena emburrada no consultório · fala em 08/08: "eu traduzo a criança para os pais".',
    filter: 'Isso ensina os pais a lerem o próprio filho ou entrega só mais uma regra para decorar?',
  },
  {
    num: '02',
    name: 'Biologia',
    phrase: 'A fisiologia não mudou: o bebê já nasce sabendo mamar, sentir e amadurecer.',
    proof: 'Mais de 1.000 pacientes em aleitamento exclusivo sem mamadeira · mais de 80% exclusivos · caso Ludi · tese contra anestesiar processos naturais (13/11).',
    filter: 'Essa conduta respeita a fisiologia do bebê ou tenta anestesiar um processo que gera resiliência?',
  },
  {
    num: '03',
    name: 'Verdade',
    phrase: 'Quando quem educa a mãe lucra com o medo dela, a ciência perde de WO.',
    proof: 'Parou de ir a congressos patrocinados · zero convênio · vetou Nestlé, Danone, farmacêuticas e permuta de vacinas · parou em 2018 de indicar consultoras de sono.',
    filter: 'Essa frase sobrevive à pergunta "qual é a fonte primária e quem lucra com isso?"?',
  },
  {
    num: '04',
    name: 'Protagonismo horizontal',
    phrase: 'Eu tiro o jaleco, sento no chão e ensino os pais a se defenderem do sistema.',
    proof: 'Saiu do SUS de "4 por hora" após episódio na madrugada · consultório sem mesa, colchão no chão e pantufa · depoimento da Mãe do Caetano.',
    filter: 'Isso devolve critério e coragem para os pais ou mantém a mãe dependente de validação externa?',
  },
  {
    num: '05',
    name: 'Aldeia e fundação',
    phrase: 'Nenhuma mãe foi feita para atravessar os primeiros três anos sozinha.',
    proof: 'Brandbook da oca e 3 anéis da árvore · plataforma Mamaoca · decisão de 07/12 pelo grupo longitudinal trimestral com Hot Seat quinzenal.',
    filter: 'Essa entrega fortalece o ambiente e a rede de apoio ou adiciona culpa e peso solitário?',
  },
];

export const NAMING_LAB = {
  frontend: [
    {
      id: 'fe-1',
      name: 'Primeira semana no peito',
      timeframe: '7 dias',
      subtitle: 'O mapa de 7 dias da sala de parto à descida do leite para ler o seu bebê sem pega forçada',
      recommended: true,
    },
    {
      id: 'fe-2',
      name: 'Pega de ninho em 7 dias',
      timeframe: '7 dias',
      subtitle: 'O mecanismo fisiológico para o bebê abocanhar o peito sem manejo forçado, da primeira hora à apojadura',
      recommended: true,
    },
    {
      id: 'fe-3',
      name: 'Blindagem das 48 horas',
      timeframe: '48 horas',
      subtitle: 'Como proteger a hora de ouro, impedir intervenções desnecessárias na maternidade e iniciar pelo instinto',
      recommended: true,
    },
    {
      id: 'fe-4',
      name: 'Protocolo 48h: amamentação sem boneco',
      timeframe: '48 horas',
      subtitle: 'Preparo prático para sair do parto sabendo traduzir o seu recém-nascido nas 48 horas decisivas',
      recommended: false,
    },
    {
      id: 'fe-5',
      name: 'Peito sem manual em 15 dias',
      timeframe: '15 dias',
      subtitle: 'Leitura fisiológica para estabilizar a mamada nas duas primeiras semanas sem empurrar a nuca',
      recommended: false,
    },
    {
      id: 'fe-6',
      name: 'Os 7 dias que definem o peito',
      timeframe: '7 dias',
      subtitle: 'Guia clínico minuto a minuto, hora a hora e dia a dia até a descida do leite sem fórmula por pânico',
      recommended: false,
    },
  ],
  backend: [
    {
      id: 'be-1',
      name: 'Programa especialista no seu filho (0 a 3 anos)',
      timeframe: 'Ciclos trimestrais · 0 a 3 anos',
      subtitle: 'Acompanhamento pediátrico longitudinal com Hot Seat quinzenal na submarca Mamaoca',
      recommended: true,
    },
    {
      id: 'be-2',
      name: 'Os primeiros 1.000 dias sem manual',
      timeframe: '1.000 dias',
      subtitle: 'Da gestação aos 3 anos traduzindo amamentação, sono, febre, alimentação e rotina com ciência limpa',
      recommended: true,
    },
    {
      id: 'be-3',
      name: 'Fundação 0 a 3',
      timeframe: '0 a 3 anos',
      subtitle: 'O programa trimestral da Mamaoca nos três anos que constroem a base de uma vida inteira',
      recommended: true,
    },
    {
      id: 'be-4',
      name: 'Bússola dos primeiros 3 anos',
      timeframe: '3 anos',
      subtitle: 'Orientação pediátrica contínua em grupo para decidir cada fase sem culpa e sem excesso de terapias',
      recommended: false,
    },
    {
      id: 'be-5',
      name: 'Aldeia dos primeiros 3 anos (by Mamaoca)',
      timeframe: '0 a 3 anos',
      subtitle: 'Comunidade longitudinal de famílias fora da linha de montagem com Hot Seat quinzenal',
      recommended: false,
    },
  ],
  territory: [
    { id: 'tr-1', name: 'Infância original', note: 'Favorito Lorena · resgate da criança antes dos manuais industriais', recommended: true },
    { id: 'tr-2', name: 'Infância sem manual', note: 'Favorito Lorena · direto, comercial e oposto aos cursos de boneco', recommended: true },
    { id: 'tr-3', name: 'Filhos mandam, pais obedecem', note: 'Frase contraintuitiva aprovada elevada a bandeira-território', recommended: true },
    { id: 'tr-4', name: 'Contra o manual do bebê', note: 'Motor direto de Autópsias da indústria e raiva inteligente', recommended: false },
    { id: 'tr-5', name: 'Biologia sem anestesia', note: 'Nascido da tese literal da Fernanda em 13/11 contra anestesiar processos', recommended: false },
    { id: 'tr-6', name: 'Pediatria da tradução', note: 'Nascido da frase literal em 08/08: "eu traduzo a criança para os pais"', recommended: false },
  ],
};

export interface BlindspotItem {
  id: string;
  meetingDate: string;
  fearTitle: string;
  evidence: string;
  protectionAction: string;
  severity: 'critico' | 'alto' | 'medio';
  resolved: boolean;
}

export const INITIAL_BLINDSPOTS: BlindspotItem[] = [
  {
    id: 'bs-1',
    meetingDate: '07/11 e 12/12',
    fearTitle: 'Pendência de comissões e "desalinhamento energético" financeiro',
    evidence: 'Na reunião de 07/11, a Fernanda apontou literalmente que travas na Hubla e pendências contratuais geravam desalinhamento energético. Já existem 4 vendas feitas e nenhum repasse foi enviado ainda.',
    protectionAction: 'Usar a aba Financeiro e repasses hoje mesmo para calcular e enviar o primeiro Pix de comissão das 4 vendas + fechar o contrato revisado (meta das 10 primeiras vendas → sociedade).',
    severity: 'critico',
    resolved: false,
  },
  {
    id: 'bs-2',
    meetingDate: '14/11, 17/11 e 01/12',
    fearTitle: 'Compliance de imagem: acordo Amanda encerrado, alerta Paula Philipson ativo',
    evidence: 'O processo judicial da Amanda (@mrs.marraschino) foi encerrado em 01/12 via acordo de R$ 500. Mas em 17/11 a consultora Paula Philipson (@amamentaremdobro) notificou o anúncio id=1837430660845643 pedindo remoção de trecho de vídeo dela. Ela também teme processos maiores da indústria nas Autópsias.',
    protectionAction: 'Confirmar que o anúncio 1837430660845643 está pausado, proibir clipes de terceiros sem autorização nos anúncios e ancorar as Autópsias da indústria 100% em estudos publicados e documentos históricos.',
    severity: 'critico',
    resolved: false,
  },
  {
    id: 'bs-3',
    meetingDate: '13/11 e 07/12',
    fearTitle: 'Esgotamento emocional no 1:1 e sobrecarga cognitiva (TDAH)',
    evidence: 'Relatou luto por cancelamentos, teto físico no consultório e afirmou em 07/12: "não consigo gerenciar múltiplos funis de idades diferentes ao mesmo tempo".',
    protectionAction: 'Proteger a regra de 1 único funil longitudinal por vez (gestantes subindo juntas por trimestre) e evitar metas rígidas sufocantes; priorizar esforço e clareza semanal.',
    severity: 'alto',
    resolved: false,
  },
  {
    id: 'bs-4',
    meetingDate: '07/11 e 07/12',
    fearTitle: 'Desconforto ético com VSL longa e promessas exageradas',
    evidence: 'Vetou chamar vídeo de 30 min de "apresentação de 3 minutos" e insistiu em 07/12 que mães com privação de sono abandonam no minuto 18.',
    protectionAction: 'Reescrever VSL curta (12 a 16 min, pitch aos 10 a 12 min, Derick Carneiro + 16 palavras) E rodar teste A/B paralelo com página escrita direta, respeitando 100% a ética clínica dela.',
    severity: 'alto',
    resolved: false,
  },
  {
    id: 'bs-5',
    meetingDate: '07/11 e 14/11',
    fearTitle: 'Ceticismo com volume cego de anúncios e públicos misturados',
    evidence: 'Questionou gravar 166 anúncios sem análise prévia, desconfiou do ranking da IA nos criativos e vetou rodar vídeo viral de desmame para vender curso de gestante.',
    protectionAction: 'Rodar poucos criativos cirúrgicos (carrossel de objeções e comentários "gabaritei" escritos por humanos) e dar transparência total no Espelhamento de anúncios para ela ver cada centavo e resultado.',
    severity: 'alto',
    resolved: false,
  },
  {
    id: 'bs-6',
    meetingDate: '13/11/2026',
    fearTitle: 'Rejeição a stories comerciais montados e roteiros robotizados',
    evidence: 'Apontou que stories engessados da equipe soavam distantes da voz dela; prefere abertura orgânica em tom de conversa e bastidor antes de qualquer oferta.',
    protectionAction: 'Aprovar com ela a nova sequência de 12 stories (Storiestelling Zampri) abrindo por bastidor e direct orgânico antes de apresentar o grupo de gestantes.',
    severity: 'medio',
    resolved: false,
  },
  {
    id: 'bs-7',
    meetingDate: '07/12 e 14/11',
    fearTitle: 'Gargalo operacional na Hubla/Rubla e organização das gravações',
    evidence: 'Ainda falta confirmar o limite de alunos gratuitos na Hubla para embutir o curso no pré-natal presencial, e houve atrito com arquivos de vídeo picados enviados aos editores.',
    protectionAction: 'Validar regra de acesso manual na Hubla esta semana e padronizar entrega de gravação com numeração limpa e blocos curtos (compatíveis com TDAH).',
    severity: 'medio',
    resolved: false,
  },
  {
    id: 'bs-8',
    meetingDate: '07/12 e 28/09',
    fearTitle: 'Antecipação de caixa presencial + aviso da viagem de 30 dias em 2027',
    evidence: 'Em 07/12 ela planejou mandar mensagem de antecipação anual para a base de Floripa (incluindo aviso da viagem de 30 dias com 1 consulta online), mas essa entrega ainda não está rastreada.',
    protectionAction: 'Incluir a mensagem de antecipação de caixa presencial nas entregas de dezembro para garantir fôlego financeiro imediato antes do Workshop 30/01.',
    severity: 'medio',
    resolved: false,
  },
];

export interface ActionStepItem {
  id: string;
  phase: string;
  title: string;
  owner: 'Lorena' | 'Matheus' | 'Fernanda' | 'Comercial' | 'Editores' | 'Lorena + Matheus';
  dueDate: string;
  kpi: string;
  done: boolean;
}

export const INITIAL_ACTION_STEPS: ActionStepItem[] = [
  {
    id: 'act-wa-1',
    phase: 'Urgente (WhatsApp Funil · 12/12)',
    title: 'Confirmar remoção do anúncio 1837430660845643 (notificação Paula Philipson) e bloquear Reels soltos na Hubla',
    owner: 'Matheus',
    dueDate: '13/12/2026',
    kpi: 'Anúncio pausado + Hubla limpa',
    done: false,
  },
  {
    id: 'act-1',
    phase: 'Urgente (esta semana)',
    title: 'Calcular e enviar repasse das 4 vendas Hubla + formalizar contrato (meta 10 vendas para sociedade)',
    owner: 'Lorena + Matheus',
    dueDate: '15/12/2026',
    kpi: '4 repasses pagos + contrato assinado',
    done: false,
  },
  {
    id: 'act-wa-2',
    phase: 'Relançamento Funil (dez/2026)',
    title: 'Finalizar edição das 4 novas microleads da VSL e restante das aulas do curso (pasta EDITADAS com leve aceleração)',
    owner: 'Editores',
    dueDate: '16/12/2026',
    kpi: '4 microleads + aulas prontas',
    done: false,
  },
  {
    id: 'act-wa-3',
    phase: 'Relançamento Funil (dez/2026)',
    title: 'Subir nova campanha com as 4 microleads + 3 anúncios já gravados usando público mais segmentado',
    owner: 'Matheus',
    dueDate: '17/12/2026',
    kpi: 'Novos dados de play rate no VTurb',
    done: false,
  },
  {
    id: 'act-2',
    phase: 'Imediato (esta semana)',
    title: 'Escrever carrossel de anúncio com objeções do orgânico e DMs (redação 100% humana)',
    owner: 'Lorena',
    dueDate: '17/12/2026',
    kpi: '1 carrossel pronto p/ tráfego pago',
    done: false,
  },
  {
    id: 'act-wa-4',
    phase: 'Relançamento Funil (dez/2026)',
    title: 'Gravar o restante dos anúncios da Leva 2 (já gravou 3 de 12) e aprovar aulas editadas na pasta Drive',
    owner: 'Fernanda',
    dueDate: '19/12/2026',
    kpi: 'Leva 2 gravada + aulas aprovadas',
    done: false,
  },
  {
    id: 'act-3',
    phase: 'Imediato (esta semana)',
    title: 'Enviar formulário de qualificação de matrícula às 4 compradoras da Hubla + escolher novo nome do produto',
    owner: 'Lorena',
    dueDate: '18/12/2026',
    kpi: '4 respostas coletadas + naming definido',
    done: false,
  },
  {
    id: 'act-4',
    phase: 'Workshop 30/01/2027 (Etapa 1 e 2)',
    title: 'Escrever anúncios do Workshop 30/01/2027, página de ingresso e alinhar oferta do Grupo trimestral de gestantes (R$ 997)',
    owner: 'Lorena',
    dueDate: '30/12/2026',
    kpi: 'Anúncios + página + roteiro da aula',
    done: false,
  },
  {
    id: 'act-6',
    phase: 'Captação (14/01 a 29/01)',
    title: 'Rodar 2 semanas de captação paga + atendimento diário no Direct (meta 20 conversas por dia)',
    owner: 'Comercial',
    dueDate: '29/01/2027',
    kpi: '160+ gestantes inscritas · 20 DMs/dia',
    done: false,
  },
  {
    id: 'act-7',
    phase: 'Reescrita VSL (jan/2027)',
    title: 'Reescrever VSL (Derick Carneiro + 16 palavras) para 12 a 16 min eliminando queda no min 18',
    owner: 'Lorena',
    dueDate: '12/01/2027',
    kpi: 'Retenção 1º min >70% · pitch min 12',
    done: false,
  },
  {
    id: 'act-9',
    phase: 'Infraestrutura Meta (Matheus)',
    title: 'Conectar Meta Marketing API oficial (System User ads_read + Hubla webhook) para espelhamento sem robô',
    owner: 'Matheus',
    dueDate: '05/01/2027',
    kpi: 'Espelho de anúncios automático ativo',
    done: false,
  },
  {
    id: 'act-8',
    phase: 'Dia D (30/01/2027) e carrinho até 06/02',
    title: 'Workshop fechado ao vivo para gestantes (Zoom) + abertura do Grupo trimestral (repescagem até 10/02)',
    owner: 'Fernanda',
    dueDate: '30/01/2027',
    kpi: '30 a 50 famílias no Grupo trimestral',
    done: false,
  },
];

export interface StoryFrame {
  frame: number;
  stage: string;
  format: string;
  visualNote: string;
  copy: string;
}

export const STORIES_GESTANTES_SEQUENCE: StoryFrame[] = [
  {
    frame: 1,
    stage: 'Abertura orgânica (quebra de padrão)',
    format: 'Foto estática / bastidor no consultório no chão',
    visualNote: 'Foto natural da Fernanda sentada no colchão do consultório com caderno aberto e xícara de café, sem produção comercial.',
    copy: 'Chegou uma mensagem no meu direct hoje de manhã que me fez parar a consulta no meio para pensar numa coisa séria.',
  },
  {
    frame: 2,
    stage: 'Lacuna de curiosidade + print',
    format: 'Print anonimizado do direct com texto curto',
    visualNote: 'Print limpo borrando nome e foto: "Dra, eu e meu marido sonhávamos em consultar contigo, pena que tu só atende em Florianópolis".',
    copy: 'Primeiro susto: metade de quem me acompanha aqui acha que eu só atendo em Florianópolis (eu atendo online no Brasil inteiro e fora do país!). Mas o segundo susto foi pior.',
  },
  {
    frame: 3,
    stage: 'Conflito cotidiano (dor latente)',
    format: 'Vídeo curto falando (15 a 20s, tom de conversa)',
    visualNote: 'Fernanda olhando para a câmera em tom de conversa de bastidor, sem parecer roteiro decorado.',
    copy: 'Essa gestante já comprou dois cursos de pré-natal, contratou consultora, seguiu vinte perfis no Instagram... e chegou no oitavo mês com mais medo do que quando descobriu a gravidez.',
  },
  {
    frame: 4,
    stage: 'Interação (enquete de algoritmo)',
    format: 'Fundo limpo ou foto no consultório + enquete',
    visualNote: 'Enquete: "Se tu está grávida ou tem bebê pequeno, hoje tu sente mais..." [Paz e clareza] / [Overdose de regra contraditória]',
    copy: 'Me responde aqui rapidinho para eu ver se é só no meu direct ou se está geral assim:',
  },
  {
    frame: 5,
    stage: 'Micro-story (prova clínica sem culpa)',
    format: 'Vídeo falando (20s)',
    visualNote: 'Fernanda contando de forma fluida o contraste entre o boneco de curso e o bebê vivo (caso Juliana e Ana Júlia).',
    copy: 'Sabe por que isso acontece? Porque ensinaram vocês a cuidar de um boneco imóvel. Quando o bebê nasce, mexe a cabeça, dá bicadas no peito e chora às três da manhã, nenhum manual encaixa e a culpa cai nas costas da mãe.',
  },
  {
    frame: 6,
    stage: 'Quebra de crença (tese da Fernanda)',
    format: 'Texto forte em fundo sólido da marca',
    visualNote: 'Frase central destacada com respiro, sem excesso de texto.',
    copy: 'O bebê humano não veio com defeito de fábrica. Você não precisa de mais quarenta regras soltas: você precisa de uma pediatra te ensinando a ler o seu próprio filho fase por fase.',
  },
  {
    frame: 7,
    stage: 'Bastidor da virada (por que o grupo nasceu)',
    format: 'Vídeo falando (20s)',
    visualNote: 'Tom honesto: explicando o limite físico da agenda individual e a ideia de acompanhar gestantes juntas.',
    copy: 'Minha agenda individual em Florianópolis bateu no teto. E eu percebi que, quando acompanho gestantes desde a barriga e vou subindo junto com elas trimestre por trimestre: gestação, recém-nascido, introdução alimentar, um ano: os bebês quase não chegam em crise.',
  },
  {
    frame: 8,
    stage: 'Revelação da solução (Grupo longitudinal 0 a 3)',
    format: 'Card visual limpo + áudio ou texto em tópicos curtos',
    visualNote: 'Listar apenas 3 pilares claros sem cara de panfleto.',
    copy: 'Por isso, em janeiro vamos abrir a primeira turma piloto do nosso acompanhamento longitudinal em grupo para gestantes (da barriga aos primeiros anos), com encontros ao vivo quinzenais em formato de Hot Seat materno comigo.',
  },
  {
    frame: 9,
    stage: 'Diferencial concreto (o que acontece lá dentro)',
    format: 'Vídeo falando (15s)',
    visualNote: 'Foco em alívio prático: ter uma pediatra e uma aldeia no mesmo momento da vida.',
    copy: 'Em vez de ficar caçando resposta no Google às três da manhã ou pagando uma consulta desesperada a cada fase nova, você entra com outras famílias na mesma etapa, aprende fisiologia aplicada e tira dúvidas ao vivo comigo a cada quinze dias.',
  },
  {
    frame: 10,
    stage: 'Ponte para o Workshop 30/01 (porta de entrada)',
    format: 'Card visual de convite + data marcada',
    visualNote: 'Destaque visual para a data: Sábado, 30 de janeiro · Aula fechada ao vivo.',
    copy: 'E antes de abrir as vagas do grupo, no sábado dia 30 de janeiro eu vou dar uma aula fechada ao vivo só para gestantes sobre o tema que define tudo no começo: as primeiras 48 horas da amamentação.',
  },
  {
    frame: 11,
    stage: 'Qualificação (para quem é e para quem não é)',
    format: 'Texto limpo sobre foto de bastidor',
    visualNote: 'Deixar claro o critério sem elitismo: atraindo quem quer critério científico.',
    copy: 'Essa turma e essa aula são para gestantes (1ª ou 2ª viagem) que querem ciência sem patrocínio da indústria e autonomia para se defender na maternidade: não para quem busca fórmula mágica ou treino de sono.',
  },
  {
    frame: 12,
    stage: 'CTA único (disparo para o comercial 1:1 no Direct)',
    format: 'Vídeo curto (10s) + caixinha ou palavra-chave no Direct',
    visualNote: 'Instrução clara: responder "GESTANTE" no direct (gera entrada quente imediata para a equipe comercial abordar no 1:1!).',
    copy: 'Se tu está grávida e quer receber em primeira mão o convite da aula fechada de 30 de janeiro e os detalhes do grupo de acompanhamento, responde GESTANTE aqui nesse story que eu vou anotar teu nome no direct agora.',
  },
];

export interface DirectLead {
  id: string;
  date: string;
  name: string;
  handle: string;
  origin: 'Novo seguidor' | 'Comentário orgânico' | 'Respondeu story' | 'Compradora curso' | 'Lead Workshop';
  targetProduct: 'Curso amamentação (R$ 188)' | 'Consulta online / Express (R$ 800)' | 'Grupo de gestantes (0 a 3 anos)' | 'Workshop 30/01';
  contacted: boolean;
  replied: boolean;
  converted: boolean;
  value: number;
  notes: string;
}

export const INITIAL_DIRECT_LEADS: DirectLead[] = [
  {
    id: 'dl-1',
    date: '2026-12-10',
    name: 'Mariana C.',
    handle: '@marianac.mae',
    origin: 'Respondeu story',
    targetProduct: 'Consulta online / Express (R$ 800)',
    contacted: true,
    replied: true,
    converted: true,
    value: 800,
    notes: 'Mora fora do Brasil, achava que só atendia em Floripa. Fechou Express após áudio.',
  },
  {
    id: 'dl-2',
    date: '2026-12-10',
    name: 'Beatriz S.',
    handle: '@biasouza_gestante',
    origin: 'Comentário orgânico',
    targetProduct: 'Curso amamentação (R$ 188)',
    contacted: true,
    replied: true,
    converted: true,
    value: 188,
    notes: '2ª gestação (31 semanas), teve fissura no 1º filho. Comprou no mesmo dia.',
  },
  {
    id: 'dl-3',
    date: '2026-12-11',
    name: 'Camila R.',
    handle: '@camilarocha',
    origin: 'Respondeu story',
    targetProduct: 'Grupo de gestantes (0 a 3 anos)',
    contacted: true,
    replied: true,
    converted: false,
    value: 0,
    notes: '24 semanas, super interessada no grupo trimestral. Aguardando link do Workshop 30/01.',
  },
  {
    id: 'dl-4',
    date: '2026-12-11',
    name: 'Juliana M.',
    handle: '@jumartins.arq',
    origin: 'Novo seguidor',
    targetProduct: 'Curso amamentação (R$ 188)',
    contacted: true,
    replied: false,
    converted: false,
    value: 0,
    notes: 'Enviada abertura leve sobre gravidez. Agendar follow-up 48h.',
  },
  {
    id: 'dl-5',
    date: '2026-12-12',
    name: 'Elisa Tomasi',
    handle: '@elisatomasi',
    origin: 'Compradora curso',
    targetProduct: 'Grupo de gestantes (0 a 3 anos)',
    contacted: true,
    replied: true,
    converted: false,
    value: 0,
    notes: 'Já comprou o curso na Hubla (alto consumo). Enviar formulário de matrícula e convite VIP.',
  },
];

export interface DirectFlowTemplate {
  id: string;
  productLabel: string;
  trigger: string;
  approvalStatus: 'pendente' | 'aprovado' | 'ajustar';
  fernandaNote: string;
  steps: { stepName: string; message: string }[];
}

export const INITIAL_DIRECT_FLOWS: DirectFlowTemplate[] = [
  {
    id: 'flow-mamar',
    productLabel: 'Venda 1:1: Curso de amamentação (ex-MAMAR · R$ 188)',
    trigger: 'Comentou em Reel de amamentação, respondeu enquete ou seguiu estando grávida',
    approvalStatus: 'pendente',
    fernandaNote: '',
    steps: [
      {
        stepName: '1. Abertura humana (zero cara de robô)',
        message: 'Oi, [Nome]! Tudo bem? Aqui é da equipe da Fernanda Lima. Vi seu comentário no vídeo sobre amamentação e fiquei curiosa: você está grávida agora ou já está com o bebê no colo?',
      },
      {
        stepName: '2. Diagnóstico em 1 pergunta',
        message: 'Que fase especial! Me conta uma coisa sincera: hoje o que mais te dá insegurança sobre a chegada da amamentação na maternidade (ou o que mais pesou na tua primeira experiência)?',
      },
      {
        stepName: '3. Ponte + oferta leve',
        message: 'Faz todo sentido sentir isso: quase toda mãe chega na maternidade cheia de técnica de boneco e na hora H ninguém ensina a ler o bebê vivo. A Fernanda montou um preparo enxuto focado exatamente nos primeiros minutos, horas e dias (com a plataforma Mamaoca e o Botão vermelho da primeira semana para emergências de madrugada) por R$ 188. Quer que eu te mande o link para dar uma olhada sem compromisso?',
      },
      {
        stepName: '4. Follow-up ético (48h depois)',
        message: 'Oi, [Nome]! Passando só para ver se ficou alguma dúvida sobre a preparação da Fernanda para as primeiras horas na maternidade. Se quiser, te conto direitinho o que tem dentro da Mamaoca!',
      },
    ],
  },
  {
    id: 'flow-consulta',
    productLabel: 'Venda 1:1: Consulta online / Express (R$ 800)',
    trigger: 'Perguntou sobre atendimento, mora fora de Floripa ou tem dor clínica imediata',
    approvalStatus: 'pendente',
    fernandaNote: '',
    steps: [
      {
        stepName: '1. Quebra do mito da distância',
        message: 'Oi, [Nome]! Tudo bem? Vi sua mensagem por aqui. Só para você saber: a Fernanda atende presencialmente em Florianópolis, mas também faz acompanhamento e Consultoria Express online para famílias no Brasil inteiro e fora do país!',
      },
      {
        stepName: '2. Qualificação rápida',
        message: 'Para eu te indicar o melhor formato: quantos meses tem o seu bebê (ou de quantas semanas você está) e qual é a principal questão que você gostaria de resolver com ela agora?',
      },
      {
        stepName: '3. Apresentação do formato Express',
        message: 'Perfeito! Para esse cenário, a Consultoria Express funciona super bem: são 2 horas ao vivo com a Fernanda para ler o seu caso específico, montar o plano prático da família e mais 15 dias de acompanhamento direto com ela (R$ 800). Posso ver os próximos horários disponíveis na agenda dela para você?',
      },
    ],
  },
  {
    id: 'flow-grupo',
    productLabel: 'Venda 1:1: Workshop 30/01 e Grupo trimestral de gestantes (R$ 997)',
    trigger: 'Respondeu "GESTANTE" no story ou já comprou o curso de amamentação na Hubla',
    approvalStatus: 'pendente',
    fernandaNote: '',
    steps: [
      {
        stepName: '1. Acolhimento + qualificação de semanas',
        message: 'Oi, [Nome]! Que alegria receber tua mensagem! Você está de quantas semanas agora: é primeira ou segunda viagem?',
      },
      {
        stepName: '2. Convite para a aula fechada 30/01',
        message: 'Que momento perfeito! No sábado dia 30 de janeiro, a Fernanda vai dar uma aula fechada ao vivo no Zoom só para gestantes sobre "As primeiras 48 horas que definem a amamentação", e lá dentro vai abrir as primeiras vagas da turma piloto do Grupo trimestral de acompanhamento de gestantes (encontros quinzenais ao vivo + WhatsApp controlado).',
      },
      {
        stepName: '3. Envio de inscrição + lista prioritária',
        message: 'Vou te mandar o link para garantir tua vaga na aula de 30/01 com valor simbólico de entrada (e quem já quiser entrar na lista prioritária do Grupo trimestral já me avisa aqui que eu reservo prioridade!). Segue o link: [LINK_WORKSHOP]',
      },
    ],
  },
];

export const MATRICULA_QUESTIONS = [
  {
    order: 1,
    block: 'Perfil e fase',
    question: 'Qual é o seu nome completo, WhatsApp, cidade/país e de quantas semanas de gestação você está (ou qual a idade do seu bebê hoje)?',
    why: 'Segmenta a base por idade para subir o Grupo longitudinal em trimestres exatos e identifica brasileiras no exterior.',
  },
  {
    order: 2,
    block: 'Perfil e fase',
    question: 'Este é o seu primeiro filho ou você já teve experiência anterior com amamentação? Se já teve, como foi?',
    why: 'Isola mães de 2ª viagem (maior poder de conversão para upsell de consulta e grupo).',
  },
  {
    order: 3,
    block: 'Dor e travessia (Ponto A)',
    question: 'Logo antes de decidir comprar este preparo da Fernanda, o que estava mais difícil, confuso ou angustiante para você?',
    why: 'Captura linguagem literal (VoC) para alimentar carrosséis de objeção e anúncios novos.',
  },
  {
    order: 4,
    block: 'Travessia anterior',
    question: 'Você já tinha feito outros cursos de gestante/amamentação ou contratado doula/consultora? O que sentiu que faltou neles?',
    why: 'Mapeia concorrentes diretos e fortalece o contraste contra cursos de boneco na nova VSL.',
  },
  {
    order: 5,
    block: 'Gatilho de compra (Switch Interview)',
    question: 'Qual foi o vídeo, fala ou motivo exato que fez você pensar: "é com a Fernanda que eu quero aprender"?',
    why: 'Identifica os ângulos de anúncio e conteúdos orgânicos que mais convertem.',
  },
  {
    order: 6,
    block: 'Objeção vencida',
    question: 'Teve alguma dúvida ou receio que quase te impediu de finalizar a inscrição? O que fez você seguir em frente?',
    why: 'Munição direta para a seção de quebra de objeções da página escrita e da VSL reescrita.',
  },
  {
    order: 7,
    block: 'Expectativa na maternidade',
    question: 'Qual é o seu maior medo específico para as primeiras 48 horas na maternidade e a primeira semana em casa?',
    why: 'Alimenta a pauta exata da aula fechada de 30/01 e novos alertas do Botão vermelho na Mamaoca.',
  },
  {
    order: 8,
    block: 'Qualificação de upsell (Consulta)',
    question: 'Você já tem pediatra definida para acompanhar seu bebê desde o pré-natal (presencial ou online)?',
    why: 'Sinaliza imediatamente quem o comercial 1:1 deve abordar para Consulta online / Express (R$ 800).',
  },
  {
    order: 9,
    block: 'Qualificação de back-end (Grupo 0 a 3)',
    question: 'Se a Fernanda abrisse um grupo fechado de acompanhamento da gestação até os primeiros anos (com encontros quinzenais ao vivo para tirar dúvidas de amamentação, sono, alimentação e febre), você teria interesse em saber antes?',
    why: 'Levanta a mão para o Grupo longitudinal 0 a 3 anos direto no onboarding!',
  },
  {
    order: 10,
    block: 'Comportamento de compra',
    question: 'Em qual horário do dia você costuma assistir às aulas ou pesquisar sobre maternidade com mais calma?',
    why: 'Cruza com o painel de Padrão de compras e horários para programar disparos de anúncios e stories.',
  },
];

export const FERNANDA_VSL_LINKS = [
  {
    label: 'Pasta VSL editada (Drive)',
    note: 'Link fixado no grupo Funil',
    url: 'https://drive.google.com/drive/folders/1QAuoFifL_1ykfYVXbbcMNm_LhjWcbYUm?usp=drive_link',
  },
  {
    label: 'Copy da VSL e 4 microleads (Docs)',
    note: 'Documento VSL Método MAMAR atualizado',
    url: 'https://docs.google.com/document/d/1UymrB9znAWb9X-hPMip9rzBkEdA48YQzuPvLrbrA2u4/edit?usp=sharing',
  },
  {
    label: 'Pasta 4 microleads e Leva 2 (Drive)',
    note: 'Microleads 1 a 4 + Bloco final unificado',
    url: 'https://drive.google.com/drive/folders/1_n8JKo96Z8hvdbcX8gOl-aTgW7pRtFfs?usp=sharing',
  },
  {
    label: 'Plataforma Mamaoca (App)',
    note: 'Ferramenta e acesso do produto',
    url: 'https://mamaoca.lovable.app',
  },
];

export const FERNANDA_VTURB_SNAPSHOT = {
  folder: 'VTurb · My Videos > FERNANDA',
  hublaAccount: 'mamaocaprodutosdigitais@gmail.com',
  playsVideoOct21: 245,
  playsVideoOct17: 23,
  ticketTests: ['12x R$ 19,45 (faixa R$ 188)', '12x R$ 28,76 (faixa R$ 288)', '12x R$ 38,06 (faixa R$ 388)'],
  diagnosis:
    'Lead antiga com play rate e retenção baixos no começo e queda forte perto do min 18. Estratégia aprovada no grupo Funil: testar 4 novas microleads com público segmentado e reescrever a VSL para 12 a 16 min.',
};

export const FERNANDA_AD_LINKS = [
  {
    label: 'Anúncios editados Leva 1 (Ad01 a Ad11)',
    type: 'Google Drive',
    url: 'https://drive.google.com/drive/folders/1qL_CSWwlvrzM6PgcvIZSoGR7LSPE9gcD?usp=drive_link',
  },
  {
    label: 'Copy dos 23 anúncios (Blocos A, B e C)',
    type: 'Google Docs',
    url: 'https://docs.google.com/document/d/1nP9ehdMuV6zf0GSTEwwIlwHTlm3n_Gzx1789Yvn-IC0/edit?usp=sharing',
  },
  {
    label: 'Microleads + anúncios Leva 2 (gravados)',
    type: 'Google Drive',
    url: 'https://drive.google.com/drive/folders/1_n8JKo96Z8hvdbcX8gOl-aTgW7pRtFfs?usp=sharing',
  },
  {
    label: 'Anúncios brutos Leva 1 (Ad01 a Ad11)',
    type: 'Google Drive',
    url: 'https://drive.google.com/drive/folders/1XH7YKK4zBpKOu7Br9nZqc8MERYzr8Uv2?usp=drive_link',
  },
  {
    label: 'ClickUp · Leva 01 (Ad01 a Ad11)',
    type: 'ClickUp',
    url: 'https://app.clickup.com/t/z93epaapc1',
  },
  {
    label: 'ClickUp · Leva 02 (Ad12 a Ad23)',
    type: 'ClickUp',
    url: 'https://app.clickup.com/t/z93epadjyv',
  },
];

export const FERNANDA_CP02_SUMMARY = {
  period: 'Campanha CP02 (21/10 a 29/10) + testes Leva 1',
  impressions: 11299,
  reach: 6449,
  avgCpm: 43.22,
  cpmRange: 'Subiu de R$ 30,31 para R$ 57,77',
  accountImpressions: 23087,
  accountReach: 12230,
  accountAvgCpm: 38.78,
  winnersNote: '3 de 11 anúncios da Leva 1 geraram vendas (destaques: Ad04, Ad07 e Ad08, que em 16/11 trouxeram +1 venda e 3 leads no Direct).',
  complianceAlertUrl: 'https://www.facebook.com/ads/library/?id=1837430660845643',
  complianceAlertText: 'Alerta aberto desde 17/11: Paula Philipson (@amamentaremdobro) pediu remoção de trecho de vídeo dela no anúncio 1837430660845643.',
};

export interface ValidatedVideoItem {
  id: string;
  title: string;
  format: 'Reel' | 'Carrossel';
  pillar: string;
  hook: string;
  performance: string;
  whyItWorked: string;
  sourceDoc: string;
}

export const INITIAL_VALIDATED_VIDEOS: ValidatedVideoItem[] = [
  {
    id: 'val-1',
    title: 'Essa mão não deveria estar ali (Breast crawl e hora de ouro)',
    format: 'Reel',
    pillar: 'Biologia mamífera',
    hook: 'Esse tipo de intervenção humana acaba com o contato mãe e filho!',
    performance: 'Base validada da VSL e anúncios · comentários "gabaritei" e pedidos de consulta',
    whyItWorked: 'Cena visual forte de intervenção na sala de parto + contraste com o instinto do recém-nascido (Uppsala e Cochrane).',
    sourceDoc: 'Conteúdos Validados Fernanda',
  },
  {
    id: 'val-2',
    title: 'Maria Montessori se revira no túmulo',
    format: 'Reel',
    pillar: 'Autópsias da indústria',
    hook: 'Maria Montessori se revira no túmulo toda vez que uma arquiteta faz um quarto montessoriano desse jeito.',
    performance: 'Alto compartilhamento e salvamento · marco de autoridade antissistema',
    whyItWorked: 'Ataca o quarto "instagramável" do Pinterest e devolve os 4 princípios originais (simplicidade, ordem, previsibilidade e função).',
    sourceDoc: 'Conteúdos Validados Fernanda',
  },
  {
    id: 'val-3',
    title: 'Primeiro vídeo do laboratório (marco de 100 mil views)',
    format: 'Reel',
    pillar: 'Biologia e desenvolvimento',
    hook: 'Abertura direta de quebra de padrão validada em laboratório',
    performance: '100.000+ visualizações (primeiro marco de escala citado em 13/11)',
    whyItWorked: 'Validou o formato de tela dividida com ritmo dinâmico, tese única e zero cara de aula engessada.',
    sourceDoc: 'Reunião 13/11/2026',
  },
  {
    id: 'val-4',
    title: 'A embalagem da fórmula e o boicote de 1974 (Nestlé)',
    format: 'Reel',
    pillar: 'Autópsias da indústria',
    hook: 'A verdade é que a embalagem que você vê hoje é o resultado da morte de milhares de crianças.',
    performance: 'Campeão de engajamento e raiva inteligente · modelo de toda a linha Autópsias',
    whyItWorked: 'Mistério no supermercado (nenhuma lata tem foto de bebê) + prova histórica documentada sem atacar a mãe que usa fórmula.',
    sourceDoc: 'Conteúdos Validados Fernanda',
  },
  {
    id: 'val-5',
    title: 'Toda mãe deveria fazer homeschooling com o seu filho',
    format: 'Reel',
    pillar: 'Cultura e desenvolvimento',
    hook: 'Toda mãe deveria fazer homeschooling com o seu filho.',
    performance: 'Altíssimo volume de comentários e debates orgânicos',
    whyItWorked: 'Hook polêmico em 2 momentos: prende pela provocação e vira mostrando que vida prática em casa prepara o cérebro para a escola.',
    sourceDoc: 'Conteúdos Validados Fernanda',
  },
  {
    id: 'val-6',
    title: 'Baby Box da Finlândia (caixa de papelão)',
    format: 'Reel',
    pillar: 'Lado B do berço',
    hook: 'Por que bebês na Finlândia dormem dentro de uma caixa de papelão enviada pelo governo?',
    performance: 'Alto alcance fora da bolha · validou a série Lado B do berço',
    whyItWorked: 'Curiosidade cultural imediata que desmonta o consumo excessivo de enxoval sem dar palestrinha.',
    sourceDoc: 'Conteúdos Validados Fernanda',
  },
  {
    id: 'val-7',
    title: 'Parem de torturar bebês com Tummy Time',
    format: 'Carrossel',
    pillar: 'Autópsias da indústria',
    hook: 'Parem de torturar o seu bebê com Tummy Time.',
    performance: 'Carrossel campeão de salvamentos e envios entre mães',
    whyItWorked: 'Alivia a culpa materna explicando a história pós anos 90 (Back to Sleep + bebê-conforto) e Emmi Pikler.',
    sourceDoc: 'Carrossel validado (Feed)',
  },
  {
    id: 'val-8',
    title: 'Sono do bebê? Esteja preparada (Holt 1894 e Vale do Silício)',
    format: 'Carrossel',
    pillar: 'Autópsias da indústria',
    hook: 'Mães exaustas não dão prazer (Holt, 1894): a origem militar do treinamento de sono.',
    performance: 'Altíssimo compartilhamento entre mães pressionadas a treinar o sono',
    whyItWorked: 'Expõe a raiz industrial de 1894 e desmonta promessas milagrosas com firmeza e acolhimento.',
    sourceDoc: 'Conteúdos Validados Fernanda',
  },
];

export interface AdMirrorRow {
  id: string;
  adName: string;
  campaign: string;
  status: 'ativo' | 'pausado' | 'em_criacao';
  spend: number;
  impressions: number;
  clicks: number;
  playRatePct: number;
  sales: number;
  revenue: number;
  diagnosis: string;
}

export const INITIAL_ADS_MIRROR: AdMirrorRow[] = [
  {
    id: 'ad-1',
    adName: 'AD 02 · Frustração curso com boneco (fotos antigas)',
    campaign: 'VSL Front-end · Teste Inicial',
    status: 'pausado',
    spend: 310,
    impressions: 15800,
    clicks: 230,
    playRatePct: 60,
    sales: 2,
    revenue: 376,
    diagnosis: 'Melhor qualificação inicial (conversão 1,7% na página; 45% no pitch). Base para nova leva.',
  },
  {
    id: 'ad-2',
    adName: 'AD 01 · Posicionamento de dedos / empurrar nuca',
    campaign: 'VSL Front-end · Leva 01',
    status: 'pausado',
    spend: 290,
    impressions: 14900,
    clicks: 117,
    playRatePct: 51,
    sales: 2,
    revenue: 376,
    diagnosis: 'Gerou vendas no teste inicial, mas play rate baixo pede gancho mais direto + VSL mais curta.',
  },
  {
    id: 'ad-3',
    adName: 'AD 09/10/11 · Leva ranqueada por IA (pausada 14/11)',
    campaign: 'VSL Front-end · Leva 02',
    status: 'pausado',
    spend: 180,
    impressions: 9400,
    clicks: 100,
    playRatePct: 28,
    sales: 0,
    revenue: 0,
    diagnosis: 'Retenção 3s >90%, mas cliques não deram play na VSL. Pausado em 14/11 para evitar desperdício.',
  },
  {
    id: 'ad-4',
    adName: 'Carrossel objeções orgânico + comentários "gabaritei" (Humano)',
    campaign: 'Workshop 30/01 · Captação Gestantes',
    status: 'em_criacao',
    spend: 0,
    impressions: 0,
    clicks: 0,
    playRatePct: 0,
    sales: 0,
    revenue: 0,
    diagnosis: 'Em escrita humana (Lorena/equipe) para rodar na captação de 28/12 a 15/01 com UTMs dinâmicas.',
  },
];

export interface PurchasePatternRow {
  id: string;
  date: string;
  weekday: 'Seg' | 'Ter' | 'Qua' | 'Qui' | 'Sex' | 'Sáb' | 'Dom';
  hourSlot: 'Madrugada (00h às 06h)' | 'Manhã (06h às 12h)' | 'Tarde (12h às 18h)' | 'Noite (18h às 24h)';
  product: string;
  amount: number;
  profile: string;
  source: string;
}

export const INITIAL_PURCHASE_PATTERNS: PurchasePatternRow[] = [
  {
    id: 'pp-1',
    date: '2026-10-22',
    weekday: 'Qui',
    hourSlot: 'Manhã (06h às 12h)',
    product: 'Curso amamentação (Hubla)',
    amount: 188,
    profile: 'Gestante (alto consumo · 85%+)',
    source: 'Anúncio VSL (Meta)',
  },
  {
    id: 'pp-2',
    date: '2026-10-25',
    weekday: 'Dom',
    hourSlot: 'Noite (18h às 24h)',
    product: 'Curso amamentação (Hubla)',
    amount: 188,
    profile: 'Gestante 2ª viagem',
    source: 'Anúncio VSL (Meta)',
  },
  {
    id: 'pp-3',
    date: '2026-11-01',
    weekday: 'Dom',
    hourSlot: 'Tarde (12h às 18h)',
    product: 'Curso amamentação (Hubla)',
    amount: 188,
    profile: 'Gestante (Elisa Tomasi)',
    source: 'Anúncio VSL (Meta)',
  },
  {
    id: 'pp-4',
    date: '2026-11-08',
    weekday: 'Dom',
    hourSlot: 'Noite (18h às 24h)',
    product: 'Curso amamentação (Hubla)',
    amount: 188,
    profile: 'Gestante 3º trimestre',
    source: 'Anúncio VSL (Meta)',
  },
];

export interface FinanceEntry {
  id: string;
  date: string;
  buyerName: string;
  product: string;
  platform: 'Hubla' | 'Pix direto' | 'Link cartão';
  grossAmount: number;
  platformFee: number;
  fernandaPct: number;
  status: 'pendente' | 'enviado';
  receiptUrl: string;
  notes: string;
}

export const INITIAL_FINANCE_ENTRIES: FinanceEntry[] = [
  {
    id: 'fin-1',
    date: '2026-10-22',
    buyerName: 'Compradora #01 (Hubla)',
    product: 'Curso amamentação (ex-MAMAR)',
    platform: 'Hubla',
    grossAmount: 188,
    platformFee: 16.9,
    fernandaPct: 50,
    status: 'pendente',
    receiptUrl: '',
    notes: '1ª venda registrada (quinta 11h). Aguardando confirmação da % do contrato e envio do repasse.',
  },
  {
    id: 'fin-2',
    date: '2026-10-25',
    buyerName: 'Compradora #02 (Hubla)',
    product: 'Curso amamentação (ex-MAMAR)',
    platform: 'Hubla',
    grossAmount: 188,
    platformFee: 16.9,
    fernandaPct: 50,
    status: 'pendente',
    receiptUrl: '',
    notes: '2ª venda registrada na Hubla. Incluir no lote de repasse imediato.',
  },
  {
    id: 'fin-3',
    date: '2026-11-01',
    buyerName: 'Elisa Tomasi (Hubla)',
    product: 'Curso amamentação (ex-MAMAR)',
    platform: 'Hubla',
    grossAmount: 188,
    platformFee: 16.9,
    fernandaPct: 50,
    status: 'pendente',
    receiptUrl: '',
    notes: '3ª venda registrada na Hubla. Incluir no lote de repasse imediato.',
  },
  {
    id: 'fin-4',
    date: '2026-11-08',
    buyerName: 'Compradora #04 (Hubla)',
    product: 'Curso amamentação (ex-MAMAR)',
    platform: 'Hubla',
    grossAmount: 188,
    platformFee: 16.9,
    fernandaPct: 50,
    status: 'pendente',
    receiptUrl: '',
    notes: '4ª venda registrada na Hubla. Faltam 6 vendas para completar o marco contratual de 10 vendas.',
  },
];

export interface ImprovementItem {
  id: string;
  title: string;
  category: 'Aquisição e DM' | 'Produto e entrega' | 'Tráfego e VSL' | 'Operação e rotina' | 'Branding';
  impact: 'alto' | 'medio';
  status: 'sugerido' | 'em_analise' | 'aprovado' | 'aplicado';
  author: string;
  details: string;
}

export const INITIAL_IMPROVEMENTS: ImprovementItem[] = [
  {
    id: 'imp-1',
    title: 'Boas-vindas para novos seguidores (verificar elegibilidade ManyChat Follow-to-DM)',
    category: 'Aquisição e DM',
    impact: 'alto',
    status: 'em_analise',
    author: 'Lorena',
    details: 'Checar no painel do ManyChat se @fernandalimapediatria já está liberada no beta oficial Follow-to-DM da Meta. Caso não esteja, usar Comment-to-DM oficial + templates humanos de 1 clique abaixo (jamais usar bot não oficial).',
  },
  {
    id: 'imp-2',
    title: 'Testar página de vendas escrita curta em paralelo à nova VSL (12 a 16 min)',
    category: 'Tráfego e VSL',
    impact: 'alto',
    status: 'aprovado',
    author: 'Fernanda + Lorena',
    details: 'Mães com privação de sono caem no minuto 18 da VSL longa. Testar página escrita direta ao ponto ao lado da VSL reescrita (Derick Carneiro + 16 palavras).',
  },
  {
    id: 'imp-3',
    title: 'Embutir o curso de amamentação na consulta presencial de pré-natal (Floripa)',
    category: 'Produto e entrega',
    impact: 'alto',
    status: 'aprovado',
    author: 'Fernanda',
    details: 'Aumenta percepção de valor da consulta presencial e alimenta a base da Mamaoca. Falta apenas confirmar limite de acessos gratuitos manuais na Hubla.',
  },
  {
    id: 'imp-4',
    title: 'Atualizar bio do Instagram deixando explícito o atendimento online (Brasil e exterior)',
    category: 'Branding',
    impact: 'alto',
    status: 'sugerido',
    author: 'Lorena',
    details: 'Elimina imediatamente o vazamento do "pena que tu não atende online" relatado em 07/12.',
  },
];

export const WELCOME_DM_TEMPLATES = [
  {
    id: 'w-1',
    title: 'Boas-vindas calorosas (novo seguidor geral)',
    channel: 'ManyChat Follow-to-DM (se elegível) ou 1 clique manual',
    text: 'Oi! Bem-vinda por aqui 🤍 Eu sou a Fernanda, pediatra há 13 anos focada em fisiologia, amamentação e primeiros 3 anos sem terrorismo e sem patrocínio da indústria. Você chegou por aqui estando grávida, com bebê pequeno ou só curiosa pelo tema?',
  },
  {
    id: 'w-2',
    title: 'Gatilho Comment-to-DM oficial (100% liberado pela Meta)',
    channel: 'ManyChat · Comentário em Reels / Carrossel (ex.: palavra PEITO ou GESTANTE)',
    text: 'Oi, [Nome]! Vi que você comentou no post da Fernanda. Já deixei separado aqui o material/convite que ela prometeu. Antes de mandar o link, me conta rapidinho: você está grávida ou já está com seu bebê em casa?',
  },
  {
    id: 'w-3',
    title: 'Gatilho Story-Reply-to-DM oficial (sequência de stories)',
    channel: 'ManyChat · Resposta ao Story 12 com "GESTANTE"',
    text: 'Oi, [Nome]! Que bom receber tua mensagem sobre o encontro das gestantes! No sábado 30/01 a Fernanda vai dar a aula fechada sobre as primeiras 48 horas da amamentação e apresentar o Grupo trimestral de acompanhamento. De quantas semanas você está hoje?',
  },
];

export const VSL_REWRITE_BLUEPRINT = {
  currentDiagnosis: {
    currentLength: '30 a 38 minutos',
    dropOffMinute: 'Minuto 18 (queda brusca no VTurb)',
    firstMinuteRetention: '45% a 65% (meta: >70%)',
    pitchConversion: '45% de quem chega ao pitch (prova que a oferta converte: o gargalo é o tamanho até o pitch!)',
    targetLength: '12 a 16 minutos com pitch entre os minutos 10 e 12',
  },
  oneBelief16Words:
    'A chave para amamentar sem dor e sem fórmula é ler o instinto do bebê nas primeiras 48 horas, não forçar técnicas de boneco, e só o método fisiológico da Fernanda ensina isso na prática.',
  derickTriad: [
    {
      step: '1. Mecanismo do problema (por que tudo falhou antes)',
      title: 'Armadilha da pega de boneco e intervenção precoce',
      copyDirection: 'Mostra a mão com luva empurrando a nuca do recém-nascido. Cursos tradicionais treinam a mãe em boneco imóvel; quando o bebê vivo vira a cabeça e dá bicadas (Efeito Pica-Pau), a mãe acha que ele está brigando e força a boca: gerando dor, fissura e fórmula.',
    },
    {
      step: '2. Mecanismo da função (o que a biologia exige fazer)',
      title: 'Leitura fisiológica sem manipulação forçada (os 3 tempos)',
      copyDirection: 'Assim como outros mamíferos, o recém-nascido já nasce com reflexos de busca e acoplamento (Breast crawl). O papel do adulto não é empurrar o bebê, mas organizar ambiente, corpo materno e silêncio nos minutos, horas e dias iniciais.',
    },
    {
      step: '3. Mecanismo da solução (a ferramenta proprietária)',
      title: 'Pega de ninho + Bússola OCA + Mamaoca (Botão vermelho 7 dias)',
      copyDirection: 'O único preparo criado por uma pediatra com 1.000+ bebês em aleitamento exclusivo que entrega o passo a passo dos 3 tempos + ferramentas de bolso na Mamaoca (Mapa, Decodificador Pica-Pau, Simulador e Botão vermelho da primeira semana).',
    },
  ],
  threeSalesStructure: [
    {
      sale: 'Venda 1 · Venda do conteúdo (0:00, 2:30)',
      goal: 'Subir retenção do 1º minuto para >70% usando pergunta paradoxal + nome chiclete',
      elements: 'Abrir com cena concreta da mão na nuca ("Essa mão não deveria estar aí") + pergunta paradoxal ("Por que mães que fizeram 3 cursos de amamentação saem da maternidade com o peito sangrando enquanto bebês nascem sabendo mamar?") + nome chiclete ("Efeito Pica-Pau" e "Pega de boneco").',
    },
    {
      sale: 'Venda 2 · Venda da esperança (2:30, 9:30)',
      goal: 'Instalar a Uma Única Crença (Evaldo Albuquerque) antes do minuto 10 (cortando 15 min de gordura!)',
      elements: 'História relâmpago da Fernanda (SUS 4 por hora → consultório no chão → caso Juliana e Ana Júlia em 90s) + prova da Dra. Robyn Thompson + dados clínicos (>80% aleitamento exclusivo) + apresentação da Tríade do Mecanismo sem virar aula acadêmica.',
    },
    {
      sale: 'Venda 3 · Venda do valor e impulso (9:30, 14:30)',
      goal: 'Fazer o pitch antes do ponto histórico de queda (min 18) com clareza absoluta',
      elements: 'Apresentar o novo nome com prazo (7 dias / 48 horas) + mostrar a Mamaoca por dentro em 45s + quebrar 3 objeções rápidas (cesárea agendada, 2ª viagem, pouco tempo) + preço R$ 188 + garantia legal de 7 dias + CTA direto para o checkout.',
    },
  ],
  tenQuestions16Words: [
    '1. Como isso é diferente de tudo que eu já vi? → Não ensina técnica mecânica em boneco; ensina fisiologia de leitura do recém-nascido vivo.',
    '2. O que eu ganho com isso? → Atravessar as primeiras 48 horas e a primeira semana sem dor evitável, sem fissura por manejo forçado e sem fórmula por pânico.',
    '3. Como eu sei que funciona? → 13 anos de pediatria, 1ª especialização em amamentação (UNIFIL), 1.000+ bebês exclusivos, >80% aos 6 meses e pesquisa da Dra. Robyn Thompson.',
    '4. O que está me impedindo hoje? → Overdose de regras contraditórias, intervenções hospitalares precoces e cursos que tratam bebê como peça de encaixe.',
    '5. Quem ou o que é o culpado? → A indústria e os manuais mecânicos de linha de montagem que infantilizam a mãe (nunca a mãe exausta).',
    '6. Por que agora? → Porque 90% das fissuras e do desmame precoce nascem nas primeiras 48 horas: quando você já está exausta demais para pesquisar.',
    '7. Por que confiar na Fernanda? → Tirou o jaleco, recusou patrocínio da Nestlé/Danone e não vende promessa mágica.',
    '8. Como funciona na prática? → Aulas curtas divididas em Minutos, Horas e Dias + app Mamaoca com Botão vermelho para emergências de madrugada.',
    '9. Como eu começo? → Inscrição imediata de R$ 188 (12x) com acesso na hora na Hubla + Mamaoca + grupo de mães.',
    '10. O que eu tenho a perder? → Zero risco: 7 dias de garantia incondicional por lei.',
  ],
};

export type WorkshopStage =
  | 'Etapa 1 · Ponto de partida (20/12 a 23/12)'
  | 'Etapa 2 · Convite pago e captação (24/12 a 29/01)'
  | 'Etapa 3 · Preparação do evento e Dia D (18/01 a 30/01)'
  | 'Etapa 4 · Carrinho aberto e repescagem (30/01 a 10/02)'
  | 'Etapa 5 · Pós-workshop e entrega da turma (07/02 a 17/02)';

export type WorkshopCategory =
  | 'Estratégia'
  | 'Copy'
  | 'Infraestrutura'
  | 'Design'
  | 'Edição'
  | 'Gravação'
  | 'Conteúdo'
  | 'Comercial'
  | 'Evento ao vivo';

export type WorkshopOwner = 'Matheus' | 'Lorena' | 'Fernanda' | 'Luiz';

export interface WorkshopTask {
  id: string;
  week: WorkshopStage;
  category: WorkshopCategory;
  title: string;
  owner: WorkshopOwner;
  dueDate: string;
  done: boolean;
}

export const WORKSHOP_STAGES: WorkshopStage[] = [
  'Etapa 1 · Ponto de partida (20/12 a 23/12)',
  'Etapa 2 · Convite pago e captação (24/12 a 29/01)',
  'Etapa 3 · Preparação do evento e Dia D (18/01 a 30/01)',
  'Etapa 4 · Carrinho aberto e repescagem (30/01 a 10/02)',
  'Etapa 5 · Pós-workshop e entrega da turma (07/02 a 17/02)',
];

export const INITIAL_WORKSHOP_PLAN = {
  eventDate: '2027-01-30',
  eventTime: 'Sábado, 30 de janeiro de 2027 · Horário a confirmar (sugestão 10h BRT) · Zoom fechado',
  cartCloseDate: '06/02/2027 (23h59)',
  recoveryEndDate: '10/02/2027',
  theme: 'As primeiras 48 horas que definem a amamentação (sem boneco e sem intervenções desnecessárias)',
  ticketPrice: 37,
  adBudget: 2500,
  targetLeads: 160,
  groupOfferName: 'Grupo trimestral de gestantes (encontros quinzenais ao vivo + WhatsApp controlado)',
  groupOfferPrice: 997,
  targetGroupSales: 35,
  tasks: [
    // ETAPA 1 · PONTO DE PARTIDA (20/12 a 23/12)
    {
      id: 'mz-1',
      week: 'Etapa 1 · Ponto de partida (20/12 a 23/12)',
      category: 'Estratégia',
      title: 'Construir briefing oficial do Workshop 30/01 e da oferta do Grupo trimestral (R$ 997, limite de 30 a 50 mães)',
      owner: 'Lorena',
      dueDate: '21/12',
      done: false,
    },
    {
      id: 'mz-2',
      week: 'Etapa 1 · Ponto de partida (20/12 a 23/12)',
      category: 'Estratégia',
      title: 'Fazer reunião de briefing com equipe e Fernanda (cravar horário do dia 30/01, nome oficial, ingresso e bônus)',
      owner: 'Matheus',
      dueDate: '22/12',
      done: false,
    },
    {
      id: 'mz-3',
      week: 'Etapa 1 · Ponto de partida (20/12 a 23/12)',
      category: 'Copy',
      title: 'Demandar todas as etapas de copy (anúncios, página, e-mails, roteiro do workshop, pitch e mensagens 1:1)',
      owner: 'Lorena',
      dueDate: '23/12',
      done: false,
    },

    // ETAPA 2 · CONVITE PAGO E CAPTAÇÃO (24/12 a 29/01)
    {
      id: 'mz-4',
      week: 'Etapa 2 · Convite pago e captação (24/12 a 29/01)',
      category: 'Design',
      title: 'Criar identidade visual oficial do Workshop das primeiras 48h',
      owner: 'Luiz',
      dueDate: '28/12',
      done: false,
    },
    {
      id: 'mz-5',
      week: 'Etapa 2 · Convite pago e captação (24/12 a 29/01)',
      category: 'Infraestrutura',
      title: 'Cadastrar produto do ingresso simbólico (R$ 37) na Hubla com checkout ativo',
      owner: 'Matheus',
      dueDate: '29/12',
      done: false,
    },
    {
      id: 'mz-6',
      week: 'Etapa 2 · Convite pago e captação (24/12 a 29/01)',
      category: 'Copy',
      title: 'Escrever página de vendas do ingresso, página de obrigado e roteiros dos anúncios de captação',
      owner: 'Lorena',
      dueDate: '30/12',
      done: false,
    },
    {
      id: 'mz-7',
      week: 'Etapa 2 · Convite pago e captação (24/12 a 29/01)',
      category: 'Gravação',
      title: 'Gravar anúncios de vendas em vídeo focados em gestantes (bloco único numerado)',
      owner: 'Fernanda',
      dueDate: '04/01',
      done: false,
    },
    {
      id: 'mz-8',
      week: 'Etapa 2 · Convite pago e captação (24/12 a 29/01)',
      category: 'Infraestrutura',
      title: 'Subir página de vendas do evento e página de obrigado (com link do grupo de WhatsApp, pixel e UTMs)',
      owner: 'Matheus',
      dueDate: '06/01',
      done: false,
    },
    {
      id: 'mz-9',
      week: 'Etapa 2 · Convite pago e captação (24/12 a 29/01)',
      category: 'Estratégia',
      title: 'Testar páginas, checkout Hubla, redirecionamento para WhatsApp e disparos de pixel',
      owner: 'Matheus',
      dueDate: '07/01',
      done: false,
    },
    {
      id: 'mz-10',
      week: 'Etapa 2 · Convite pago e captação (24/12 a 29/01)',
      category: 'Edição',
      title: 'Editar criativos de vendas em vídeo e produzir criativos em imagem para o evento pago',
      owner: 'Luiz',
      dueDate: '08/01',
      done: false,
    },
    {
      id: 'mz-11',
      week: 'Etapa 2 · Convite pago e captação (24/12 a 29/01)',
      category: 'Design',
      title: 'Criar artes de contagem regressiva e tiro de alerta (faltam 7 dias, 3 dias, amanhã e hoje)',
      owner: 'Luiz',
      dueDate: '11/01',
      done: false,
    },
    {
      id: 'mz-12',
      week: 'Etapa 2 · Convite pago e captação (24/12 a 29/01)',
      category: 'Copy',
      title: 'Escrever roteiro do workshop (conteúdo 48h + pitch do Grupo trimestral) e mensagens de antecipação',
      owner: 'Lorena',
      dueDate: '12/01',
      done: false,
    },
    {
      id: 'mz-13',
      week: 'Etapa 2 · Convite pago e captação (24/12 a 29/01)',
      category: 'Estratégia',
      title: 'Ligar tráfego pago de captação (2 semanas cheias) e atualizar bio e links das redes para 30/01',
      owner: 'Matheus',
      dueDate: '14/01',
      done: false,
    },
    {
      id: 'mz-14',
      week: 'Etapa 2 · Convite pago e captação (24/12 a 29/01)',
      category: 'Conteúdo',
      title: 'Publicar sequência de stories de abertura orgânica e Reels convidando gestantes para 30/01',
      owner: 'Fernanda',
      dueDate: '15/01',
      done: false,
    },
    {
      id: 'mz-15',
      week: 'Etapa 2 · Convite pago e captação (24/12 a 29/01)',
      category: 'Comercial',
      title: 'Inserir comercial nos grupos de WhatsApp e ativar automação de boas-vindas no Direct',
      owner: 'Matheus',
      dueDate: '16/01',
      done: false,
    },
    {
      id: 'mz-16',
      week: 'Etapa 2 · Convite pago e captação (24/12 a 29/01)',
      category: 'Estratégia',
      title: 'Fazer conferência e otimização diária dos criativos (CPA por gestante inscrita)',
      owner: 'Matheus',
      dueDate: '21/01',
      done: false,
    },
    {
      id: 'mz-17',
      week: 'Etapa 2 · Convite pago e captação (24/12 a 29/01)',
      category: 'Estratégia',
      title: 'Coletar depoimentos e prints de mães do Método MAMAR para usar na abertura e nos slides',
      owner: 'Lorena',
      dueDate: '23/01',
      done: false,
    },

    // ETAPA 3 · PREPARAÇÃO DO EVENTO E DIA D (18/01 a 30/01)
    {
      id: 'mz-18',
      week: 'Etapa 3 · Preparação do evento e Dia D (18/01 a 30/01)',
      category: 'Conteúdo',
      title: 'Enviar conteúdo base da aula das primeiras 48h para diagramação dos slides',
      owner: 'Fernanda',
      dueDate: '18/01',
      done: false,
    },
    {
      id: 'mz-19',
      week: 'Etapa 3 · Preparação do evento e Dia D (18/01 a 30/01)',
      category: 'Design',
      title: 'Criar identidade visual do Grupo trimestral de gestantes e personalizar checkout na Hubla',
      owner: 'Luiz',
      dueDate: '20/01',
      done: false,
    },
    {
      id: 'mz-20',
      week: 'Etapa 3 · Preparação do evento e Dia D (18/01 a 30/01)',
      category: 'Infraestrutura',
      title: 'Cadastrar produto do Grupo trimestral (R$ 997) na Hubla e subir página de obrigado',
      owner: 'Matheus',
      dueDate: '22/01',
      done: false,
    },
    {
      id: 'mz-21',
      week: 'Etapa 3 · Preparação do evento e Dia D (18/01 a 30/01)',
      category: 'Design',
      title: 'Montar slides completos da aula e slides de apoio para o pitch com identidade visual da Fernanda',
      owner: 'Luiz',
      dueDate: '24/01',
      done: false,
    },
    {
      id: 'mz-22',
      week: 'Etapa 3 · Preparação do evento e Dia D (18/01 a 30/01)',
      category: 'Copy',
      title: 'Escrever mensagens de abordagem 1:1 e sequência de e-mails e avisos de vendas (30/01 a 06/02)',
      owner: 'Lorena',
      dueDate: '25/01',
      done: false,
    },
    {
      id: 'mz-23',
      week: 'Etapa 3 · Preparação do evento e Dia D (18/01 a 30/01)',
      category: 'Comercial',
      title: 'Preparação completa do comercial 1:1 (planilha de presentes, mapeamento de objeções e links)',
      owner: 'Matheus',
      dueDate: '27/01',
      done: false,
    },
    {
      id: 'mz-24',
      week: 'Etapa 3 · Preparação do evento e Dia D (18/01 a 30/01)',
      category: 'Infraestrutura',
      title: 'Programar sala fechada do Zoom (link, gravação em nuvem, moderação de chat e teste de áudio)',
      owner: 'Matheus',
      dueDate: '28/01',
      done: false,
    },
    {
      id: 'mz-25',
      week: 'Etapa 3 · Preparação do evento e Dia D (18/01 a 30/01)',
      category: 'Edição',
      title: 'Criar vídeo de contador regressivo (10 min) com depoimentos para abertura da sala do Zoom',
      owner: 'Luiz',
      dueDate: '29/01',
      done: false,
    },
    {
      id: 'mz-26',
      week: 'Etapa 3 · Preparação do evento e Dia D (18/01 a 30/01)',
      category: 'Evento ao vivo',
      title: 'Ministrar Workshop das primeiras 48h ao vivo no Zoom (sábado 30/01) e abrir carrinho do Grupo trimestral',
      owner: 'Fernanda',
      dueDate: '30/01',
      done: false,
    },

    // ETAPA 4 · CARRINHO ABERTO E REPESCAGEM (30/01 a 10/02)
    {
      id: 'mz-27',
      week: 'Etapa 4 · Carrinho aberto e repescagem (30/01 a 10/02)',
      category: 'Copy',
      title: 'Construir 3 tipos de abordagem 1:1 (assistiu ao vivo, comprou e faltou, clicou no checkout)',
      owner: 'Lorena',
      dueDate: '31/01',
      done: false,
    },
    {
      id: 'mz-28',
      week: 'Etapa 4 · Carrinho aberto e repescagem (30/01 a 10/02)',
      category: 'Comercial',
      title: 'Acompanhamento diário do comercial 1:1 (WhatsApp e Direct) com atualização da planilha de interessadas',
      owner: 'Matheus',
      dueDate: '01/02 a 06/02',
      done: false,
    },
    {
      id: 'mz-29',
      week: 'Etapa 4 · Carrinho aberto e repescagem (30/01 a 10/02)',
      category: 'Design',
      title: 'Produzir artes pontuais de carrinho aberto, prova social e últimos dias de inscrição',
      owner: 'Luiz',
      dueDate: '02/02',
      done: false,
    },
    {
      id: 'mz-30',
      week: 'Etapa 4 · Carrinho aberto e repescagem (30/01 a 10/02)',
      category: 'Evento ao vivo',
      title: 'Fazer aula de revisão e tira-dúvidas no Zoom para destravar gestantes indecisas',
      owner: 'Fernanda',
      dueDate: '04/02',
      done: false,
    },
    {
      id: 'mz-31',
      week: 'Etapa 4 · Carrinho aberto e repescagem (30/01 a 10/02)',
      category: 'Estratégia',
      title: 'Agendar e anunciar a 1ª aula oficial do Grupo trimestral ainda com o carrinho aberto',
      owner: 'Fernanda',
      dueDate: '05/02',
      done: false,
    },
    {
      id: 'mz-32',
      week: 'Etapa 4 · Carrinho aberto e repescagem (30/01 a 10/02)',
      category: 'Comercial',
      title: 'Fechar carrinho (06/02 às 23h59) e rodar repescagem de boletos, Pix e desistências até 10/02',
      owner: 'Matheus',
      dueDate: '06/02 a 10/02',
      done: false,
    },

    // ETAPA 5 · PÓS-WORKSHOP E ENTREGA DA TURMA (07/02 a 17/02)
    {
      id: 'mz-33',
      week: 'Etapa 5 · Pós-workshop e entrega da turma (07/02 a 17/02)',
      category: 'Infraestrutura',
      title: 'Subir gravação da aula do workshop na plataforma (Hubla) para as inscritas',
      owner: 'Matheus',
      dueDate: '07/02',
      done: false,
    },
    {
      id: 'mz-34',
      week: 'Etapa 5 · Pós-workshop e entrega da turma (07/02 a 17/02)',
      category: 'Infraestrutura',
      title: 'Criar grupo oficial de WhatsApp das alunas do Grupo trimestral (com regras de janelas de dúvidas)',
      owner: 'Matheus',
      dueDate: '08/02',
      done: false,
    },
    {
      id: 'mz-35',
      week: 'Etapa 5 · Pós-workshop e entrega da turma (07/02 a 17/02)',
      category: 'Design',
      title: 'Construir PDF de cronograma dos encontros quinzenais do trimestre para enviar às alunas',
      owner: 'Luiz',
      dueDate: '09/02',
      done: false,
    },
    {
      id: 'mz-36',
      week: 'Etapa 5 · Pós-workshop e entrega da turma (07/02 a 17/02)',
      category: 'Infraestrutura',
      title: 'Ativar página de lista de espera da próxima turma e voltar alterações das redes sociais ao normal',
      owner: 'Matheus',
      dueDate: '11/02',
      done: false,
    },
    {
      id: 'mz-37',
      week: 'Etapa 5 · Pós-workshop e entrega da turma (07/02 a 17/02)',
      category: 'Estratégia',
      title: 'Agendar entrega de bônus para primeiras compradoras (caso definido no pitch)',
      owner: 'Fernanda',
      dueDate: '12/02',
      done: false,
    },
    {
      id: 'mz-38',
      week: 'Etapa 5 · Pós-workshop e entrega da turma (07/02 a 17/02)',
      category: 'Estratégia',
      title: 'Construir PDF de debriefing completo (CPA, comparecimento, conversão, receita e ajustes da próxima turma)',
      owner: 'Matheus',
      dueDate: '17/02',
      done: false,
    },
  ] as WorkshopTask[],
};

export const FERNANDA_MANIFESTO_2027 = `Eles ensinaram você a cuidar de um boneco.

O boneco do curso fica imóvel, abre a boca no ângulo exato, nunca chora de madrugada, aceita a rotina do relógio e cabe perfeitamente dentro da tabela. Depois o seu filho de carne e osso nasce, vira a cabeça, dá bicadas no peito, acorda para mamar de madrugada e recusa a receita pronta. E a culpa cai inteira nas suas costas.

Em algum ponto do último século, alguém transformou a infância numa linha de montagem. Tentaram anestesiar todo processo natural que dá trabalho, isolaram a mãe da aldeia, lotaram a casa de dispositivos e passaram a vender o método, a gota, a fórmula e a terapia para consertar um bebê que veio inteiro de fábrica.

Eu vi essa máquina por dentro. Vivi a pressa da residência exigindo quatro crianças por hora e o plantão da madrugada em que a medicina apressada me afastou de quem eu sou. Naquele dia, escolhi o outro lado da porta.

Tirei o jaleco. Tirei a mesa. Coloquei um colchão no chão e passei a atender de pantufa. Parei de frequentar congressos pagos por quem lucra com o desmame e voltei para o que sustenta a vida há milênios: fisiologia, artigo científico lido com lupa, antropologia e o olhar atento para a criança viva na minha frente.

Acredito que a natureza humana nunca quebrou. O seu filho já nasce com reflexos perfeitos para mamar, explorar e amadurecer quando encontra um ambiente seguro e adultos presentes. E você merece uma pediatra que fale a verdade sem enfeite, que traduza o seu filho com ciência limpa e que devolva o seu protagonismo para você se defender de cada intervenção desnecessária.

Os primeiros três anos constroem a fundação de uma vida inteira. Ninguém deveria atravessar essa travessia sozinho.

Menos mão, mais olhar. Menos boneco, mais bebê de carne e osso. Menos protocolo, mais fisiologia.

Bem-vindos à Mamaoca. Filhos mandam, pais obedecem: é hora de virar especialista no seu filho.`;
