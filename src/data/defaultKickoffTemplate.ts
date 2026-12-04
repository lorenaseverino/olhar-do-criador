import type { KickoffIntro } from '../types';

export const DEFAULT_KICKOFF_INTRO: KickoffIntro = {
  objectives: [
    'Coletar informações de negócio — será a nossa Bíblia do Conteúdo;',
    'Alinhar expectativas e objetivos a curto, médio e longo prazo;',
    'Coletar histórias para a construção da Jornada do Herói;',
    'Documentar tom de voz e escolhas linguísticas.',
  ],
  wispr_tip:
    'Usar o Wispr Flow para transcrever o que você responder. Aperta o microfone, documenta a resposta que vier. Os "né", os "tipo assim", as repetições, tudo dentro!',
  no_ai_warning:
    'NÃO USAR IAS PARA GERAR A RESPOSTA, APENAS PARA A TRANSCRIÇÃO DA SUA RESPOSTA.',
  intro_paragraphs: [
    'Esse espaço está mais perto de uma sessão com psicóloga do que de um formulário de briefing: é um lugar intencionalmente criado para você parar, respirar e pensar com calma sobre o que você quer, de onde veio e para onde está indo na Criação de Conteúdo.',
    'Numa reunião, eu te conduzo — tem a câmera, o horário, a interação, eu do outro lado da tela… Já num áudio, você responde rápido demais também. Aqui, é um espaço para documentarmos a sua cabeça da forma mais fidedigna possível!',
    'O objetivo é capturar também o seu jeito de pensar e de falar, as expressões que só você usa, a maneira como você constrói uma frase, o que você enfatiza e o que você ignora. É isso que vai virar conteúdo que soa como você.',
    'Tudo o que você escrever aqui é salvo automaticamente na nuvem.',
  ],
};

export const DEFAULT_KICKOFF_QUESTIONS = [
  {
    section_key: 'parte-1',
    section_title: 'Parte 1 | História e Essência',
    question_order: 1,
    prompt_markdown:
      'Como foi a sua **infância**? E na sua **adolescência**, o que mais te marcou e como você se sentia?',
    helper_text: '',
    allows_attachments: false,
  },
  {
    section_key: 'parte-1',
    section_title: 'Parte 1 | História e Essência',
    question_order: 2,
    prompt_markdown:
      'Qual é a sua **formação acadêmica**, se houver? Por que optou por ela?',
    helper_text: '',
    allows_attachments: false,
  },
  {
    section_key: 'parte-1',
    section_title: 'Parte 1 | História e Essência',
    question_order: 3,
    prompt_markdown:
      'Como você começou no seu mercado? Quais foram os **pontos de ruptura** da sua jornada?',
    helper_text: '',
    allows_attachments: false,
  },
  {
    section_key: 'parte-1',
    section_title: 'Parte 1 | História e Essência',
    question_order: 4,
    prompt_markdown:
      'Você é mais **criador(a), analítico(a), executor(a) ou relacional**? Quais são os pontos que geralmente **só você** traz em uma mesa?',
    helper_text: '',
    allows_attachments: false,
  },
  {
    section_key: 'parte-1',
    section_title: 'Parte 1 | História e Essência',
    question_order: 5,
    prompt_markdown:
      'Quais **histórias** da sua vida, de tão boas, precisam ser marteladas consistentemente?',
    helper_text: '',
    allows_attachments: false,
  },
  {
    section_key: 'parte-1',
    section_title: 'Parte 1 | História e Essência',
    question_order: 6,
    prompt_markdown:
      'Pelas suas palavras, qual é a sua **missão no mundo** hoje?',
    helper_text: '',
    allows_attachments: false,
  },
  {
    section_key: 'parte-1',
    section_title: 'Parte 1 | História e Essência',
    question_order: 7,
    prompt_markdown:
      'Quais foram e são os seus **mentores**, de cada área da sua vida?',
    helper_text: '',
    allows_attachments: false,
  },
  {
    section_key: 'parte-1',
    section_title: 'Parte 1 | História e Essência',
    question_order: 8,
    prompt_markdown: 'Me conte algumas manias e **ritos** seus.',
    helper_text: '',
    allows_attachments: false,
  },
  {
    section_key: 'parte-2',
    section_title: 'Parte 2 | Negócio, Oferta e Posicionamento',
    question_order: 9,
    prompt_markdown:
      'Me conte quais são as principais **provas sociais**, histórias de mudança que você causou na vida das pessoas, não só dos produtos atuais.',
    helper_text: '',
    allows_attachments: false,
  },
  {
    section_key: 'parte-2',
    section_title: 'Parte 2 | Negócio, Oferta e Posicionamento',
    question_order: 10,
    prompt_markdown:
      'Me explique cada **produto** e **serviço** da sua esteira sem copy, apenas com as suas palavras, e não poupe adjetivos.',
    helper_text: '',
    allows_attachments: false,
  },
  {
    section_key: 'parte-2',
    section_title: 'Parte 2 | Negócio, Oferta e Posicionamento',
    question_order: 11,
    prompt_markdown:
      'Quem é o seu **cliente ideal** hoje em dia? E quem você definitivamente **não quer** atrair?',
    helper_text: '',
    allows_attachments: false,
  },
  {
    section_key: 'parte-2',
    section_title: 'Parte 2 | Negócio, Oferta e Posicionamento',
    question_order: 12,
    prompt_markdown:
      'Como é a **jornada do seu cliente ideal** hoje em dia? Quais são os momentos de **encantamento** ou **fricção** na jornada atual?',
    helper_text: '',
    allows_attachments: false,
  },
  {
    section_key: 'parte-2',
    section_title: 'Parte 2 | Negócio, Oferta e Posicionamento',
    question_order: 13,
    prompt_markdown:
      'Qual é o **papel do conteúdo** hoje em dia? E qual papel ele precisa desempenhar nos próximos 6 meses?',
    helper_text: '',
    allows_attachments: false,
  },
  {
    section_key: 'parte-2',
    section_title: 'Parte 2 | Negócio, Oferta e Posicionamento',
    question_order: 14,
    prompt_markdown:
      'Contra quem você "compete", mesmo que **indiretamente**? Por que alguém escolheria você em vez dessa pessoa?',
    helper_text: '',
    allows_attachments: false,
  },
  {
    section_key: 'parte-2',
    section_title: 'Parte 2 | Negócio, Oferta e Posicionamento',
    question_order: 15,
    prompt_markdown:
      'Quais são todos os **projetos** que ocupam o seu tempo hoje em dia? Me descreva também a sua **rotina** detalhadamente.',
    helper_text: '',
    allows_attachments: false,
  },
  {
    section_key: 'parte-3',
    section_title: 'Parte 3 | Conteúdo, Repertório e Referências',
    question_order: 16,
    prompt_markdown:
      'Como é o seu **processo** de pensar e produzir **conteúdo** até o momento? De onde surge a ideia até a publicação e debriefing?',
    helper_text: '',
    allows_attachments: false,
  },
  {
    section_key: 'parte-3',
    section_title: 'Parte 3 | Conteúdo, Repertório e Referências',
    question_order: 17,
    prompt_markdown:
      'De quais **fontes** você bebe para atualizar constantemente o seu negócio? Cite livros, palestras, hobbies, lugares, filmes, músicas, pessoas…',
    helper_text: '',
    allows_attachments: false,
  },
  {
    section_key: 'parte-3',
    section_title: 'Parte 3 | Conteúdo, Repertório e Referências',
    question_order: 18,
    prompt_markdown:
      'Quais são as suas **referências na concorrência** quando o assunto é produção de conteúdo e por quê?',
    helper_text: '',
    allows_attachments: false,
  },
  {
    section_key: 'parte-3',
    section_title: 'Parte 3 | Conteúdo, Repertório e Referências',
    question_order: 19,
    prompt_markdown:
      'Quais são as suas **referências fora do nicho** quando o assunto é produção de conteúdo e por quê?',
    helper_text: '',
    allows_attachments: false,
  },
  {
    section_key: 'parte-3',
    section_title: 'Parte 3 | Conteúdo, Repertório e Referências',
    question_order: 20,
    prompt_markdown:
      'Quais são os exemplos mais marcantes do que você **não quer** transmitir na produção de conteúdo?',
    helper_text: '',
    allows_attachments: false,
  },
  {
    section_key: 'parte-3',
    section_title: 'Parte 3 | Conteúdo, Repertório e Referências',
    question_order: 21,
    prompt_markdown:
      'Cite os **10 livros** mais importantes para o seu **modelo mental** como pessoa e me explique a transformação que causaram em você.',
    helper_text: '',
    allows_attachments: false,
  },
  {
    section_key: 'parte-3',
    section_title: 'Parte 3 | Conteúdo, Repertório e Referências',
    question_order: 22,
    prompt_markdown: 'O que define **sucesso** no conteúdo para você?',
    helper_text: '',
    allows_attachments: false,
  },
  {
    section_key: 'parte-3',
    section_title: 'Parte 3 | Conteúdo, Repertório e Referências',
    question_order: 23,
    prompt_markdown:
      'Em uma escala de **0 a 10**, o quanto este Kickoff conseguiu capturar a essência do seu negócio e da sua forma de pensar? Falta me dizer algo?',
    helper_text: '',
    allows_attachments: false,
  },
];
