import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  Compass,
  ShieldAlert,
  GraduationCap,
  Video,
  FolderOpen,
  ExternalLink,
  Copy,
  Check,
  CheckCircle2,
  Circle,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Lock,
  Flame,
  Target,
  Mic,
  BookOpen,
  MessageSquare,
} from 'lucide-react';
import { LaceCard, StitchedPatchCard } from './StationeryUI';
import { MonsteraPenIcon } from './BrandMarks';

type HubTab = 'posicionamento' | 'inimigo_mapa' | 'gps' | 'curso' | 'gravacoes' | 'docs';

interface CityItem {
  num: string;
  name: string;
  subtitle: string;
  belief: string;
  proof: string;
  filterQuestion: string;
}

interface CourseModule {
  id: string;
  badge: string;
  title: string;
  duration: string;
  why: string;
  deliverable: string;
  lessons: { code: string; title: string; detail: string }[];
}

interface RecordingItem {
  id: string;
  group: 'P1 · Áudio / OFF (5 min)' | 'P2 · Finais de Anúncio (Caixa Rápido)' | 'P3 · Roteiros Prontos ([Lorena] Conteúdo)' | 'P4 · Ajustar Antes / Rua Tailândia';
  title: string;
  note: string;
}

const FIVE_CITIES: CityItem[] = [
  {
    num: '01',
    name: 'Escavação',
    subtitle: 'Olhar Cíclico',
    belief: 'Tudo é cíclico — entender os detalhes e as coisas estranhas do passado revela o que todo mundo ignora hoje.',
    proof: 'Cursou História na USP mesmo ouvindo que não dava dinheiro + venceu concurso de redação de professores aos 12 anos.',
    filterQuestion: 'Esse assunto tem uma camada escondida de história ou psicologia que 95% das pessoas não viu?',
  },
  {
    num: '02',
    name: 'Autoria',
    subtitle: 'Antídoto Anti-IA',
    belief: 'Criatividade e olhar humano são o que vai salvar quem cria na era da IA.',
    proof: 'Demitiu clientes que queriam fazer tudo no piloto automático com IA.',
    filterQuestion: 'Isso poderia ter sido cuspido por um prompt genérico de ChatGPT ou tem a minha digital e atrito?',
  },
  {
    num: '03',
    name: 'Repertório Vivo',
    subtitle: 'Cafés & Mundo',
    belief: 'Criatividade não nasce copiando feed — nasce de viver o mundo, sentar em cafés e colecionar referências fora da bolha.',
    proof: 'Vendeu tudo, largou o CEP no Brasil e vive viajando Ásia, Egito e Europa transformando o mundo em repertório.',
    filterQuestion: 'Estou trazendo uma referência viva de fora da bolha para enriquecer o repertório criativo do Brasil?',
  },
  {
    num: '04',
    name: 'Intensidade',
    subtitle: 'Padrão Brutal',
    belief: 'Intensidade distorce o tempo.',
    proof: 'Estudou das 4h às 16h na sala de música da escola, trabalhou com a Hanah Franklin (Top 1) e entrega nível documental na estrada.',
    filterQuestion: 'Esta peça está no meu nível brutal de exigência ou está morna só para cumprir tabela?',
  },
  {
    num: '05',
    name: 'Soberania',
    subtitle: 'Autonomia Real',
    belief: 'Ninguém vai vir te salvar.',
    proof: 'Saiu do CLT Premium e da Hanah Franklin no auge para construir a própria liberdade do outro lado do mundo.',
    filterQuestion: 'Essa decisão aumenta minha liberdade geográfica, criativa e financeira ou me coloca de volta numa coleira?',
  },
];

const FIVE_EVIDENCES = [
  'Marcas procurando você para publis e branded content dirigidos criativamente no seu estilo cinematográfico/documental.',
  'Lugares, destinos, hotéis, museus e eventos convidando você (com cachê/verba) para viajar e contar as histórias deles.',
  'Indicação a prêmios de criatividade, direção criativa ou conteúdo digital no Brasil.',
  'Criadores, copywriters e especialistas comprando seus treinamentos (Arqueologia da Atenção) direto do feed e dos anúncios.',
  'Demanda orgânica de alto padrão (projetos fechados de Direção Criativa/Posicionamento sem rotina braçal mensal).',
];

const SIX_UNIVERSES = [
  { num: '01', name: 'História Bizarra & Histeria Coletiva', examples: 'Hysteric Channel · Egito, Tailândia, delírios reais (CEP: História bizarra = Lorena)' },
  { num: '02', name: 'Negócios Criativos, Cafés & Referências pelo Mundo', examples: 'Cafés na Ásia, experiências de marca, design de lugares' },
  { num: '03', name: 'Cultura Pop, Marcas & Psicologia de Massas', examples: 'Seitas (WePink/Farm/Legendários), Karl Marx × Rafa/Marina, Rise & Fall Brasil' },
  { num: '04', name: 'Cinema, Literatura, Arte & Mentes Incomuns', examples: 'Agatha Christie, diretores, bastidores de obras e criação' },
  { num: '05', name: 'Era da IA, Copy Raiz & Engenharia da Atenção', examples: 'Combate à Cultura do Prompt, autópsia de roteiros virais, antes/depois' },
  { num: '06', name: 'Vida Nômade, Soberania & Bastidores Reais', examples: 'Fodido, Krabi, Mango Sticky Rice, 1 ano sem casa, sala de música às 4h' },
];

const DAILY_FILTERS = [
  {
    id: 'estranheza',
    label: '1. Estranheza / Curiosidade (FCN)',
    question: 'Um desconhecido na fila do banco pararia em 2 segundos para ouvir isso sem saber quem eu sou?',
  },
  {
    id: 'escavacao',
    label: '2. Escavação (Profundidade)',
    question: 'Estou mostrando o que está por trás dos panos (história, psicologia ou mecanismo), e não só fofoca rasa?',
  },
  {
    id: 'colisao',
    label: '3. Colisão (Repertório)',
    question: 'Estou cruzando dois mundos diferentes ou trazendo referência fora da bolha para gerar Efeito Eureka?',
  },
  {
    id: 'aterrissagem',
    label: '4. Aterrissagem (Destino Definido)',
    question: 'Eu já escolhi ANTES de escrever se esse vídeo termina no Destino A (Venda/Método), B (Autoridade/Marcas) ou C (Alcance)?',
  },
  {
    id: 'assinatura',
    label: '5. Assinatura (Autoridade)',
    question: 'Se alguém assistir 3 vídeos meus seguidos, entende que sou Historiadora + Diretora Criativa e Copywriter?',
  },
];

const COURSE_MODULES: CourseModule[] = [
  {
    id: 'm0',
    badge: 'Módulo 0',
    title: 'O Mapa da Expedição (Comece Aqui)',
    duration: '2 aulas · ~15 min',
    why: 'Quebra o medo "não tenho dom / só funciona porque a Lorena é gênia", coloca o aluno como Herói e apresenta o método em 5 passos.',
    deliverable: 'Caderno de Campo do Arqueólogo pronto para o Desafio dos 7 Dias',
    lessons: [
      { code: '0.1', title: 'Um arqueólogo não inventa o tesouro (Ele só sabe onde cavar)', detail: 'Cultura do Prompt, Hierarquia Real (Curadoria > Copy Raiz > Formato) e os 5 passos do método.' },
      { code: '0.2', title: 'Seu Caderno de Campo e o Desafio dos 7 Dias', detail: 'Tour pelo Notion/PDF do aluno para sair com conteúdo publicado em 7 dias.' },
    ],
  },
  {
    id: 'm1',
    badge: 'Módulo 1',
    title: 'O Prisma: Posicionamento, Cidades e GPS Editorial (Casa Vorus)',
    duration: '4 aulas · ~45 min',
    why: 'Evita ensinar hook solto para quem ainda não sabe o que pesquisar, qual é sua voz nem onde terminar o vídeo para vender.',
    deliverable: 'GPS Editorial de 1 Página (Contrato + 5 Cidades + Inimigo + 6 Universos + 5 Filtros)',
    lessons: [
      { code: '1.1', title: 'Raio-X dos 5 Ruídos e Contrato "De → Para"', detail: '3 notas de 1 a 5, identificação do ruído que trava o caixa e Contrato com 5 evidências.' },
      { code: '1.2', title: 'As Suas 5 Cidades (Crenças com Prova Real)', detail: '6 frases incompletas (com 1–2 pessoas próximas respondendo antes) + Teste de Prova.' },
      { code: '1.3', title: 'O Tribunal do Inimigo (Sem Atacar Concorrentes)', detail: 'Ponto A → Travessia → Ponto B para dar nome ao padrão viciado (UMP) e contra-mecanismo (UMS).' },
      { code: '1.4', title: 'Território, Lente de 4 Camadas, 6 Universos e 5 Filtros', detail: 'Os 6 Universos autorizados, 3 Destinos de fechamento e Fronteira Verbal (Usamos × Proibidos).' },
    ],
  },
  {
    id: 'm2',
    badge: 'Módulo 2',
    title: 'Garimpo Fora da Bolha: 30 Pautas em 40 Minutos',
    duration: '4 aulas · ~45 min',
    why: '80% do sucesso está na curadoria. Ensina a pesquisar fora do nicho como historiador e estrategista.',
    deliverable: 'Banco de 30 Pautas Prontas (10 Topo / 10 Autoridade / 10 Conversão)',
    lessons: [
      { code: '2.1', title: 'O Faro Criativo: FCN, Colisão Semântica, Maslow e 12 Conflitos', detail: 'Transformar temas técnicos em cenas concretas que param 80% das pessoas.' },
      { code: '2.2', title: 'As 3 Ferramentas na Tela (Perplexity + TikTok + 1of10)', detail: '100% compartilhamento de tela: fatos bizarros, VoC nos comentários e outliers com Hierarquia de Poder.' },
      { code: '2.3', title: 'Superestruturas e a Arte do Roubo Criativo', detail: 'Pegar emprestada a fama do que 80% do Brasil conhece sem forçar.' },
      { code: '2.4', title: 'Mão na Massa: Montando o Banco de 30 Pautas', detail: 'Aplicando ao vivo os 5 Filtros Diários e carimbando o Destino antes de escrever.' },
    ],
  },
  {
    id: 'm3',
    badge: 'Módulo 3',
    title: 'Engenharia do Hook (Os 3 Primeiros Segundos)',
    duration: '3 aulas · ~35 min',
    why: 'Vitória mais rápida do curso: o aluno sente a melhora nos números logo na primeira semana.',
    deliverable: '10 Hooks + Sub-hooks no formato Antes × Depois',
    lessons: [
      { code: '3.1', title: 'Por que seu 1º rascunho vai pro lixo (Kahneman + Proibido Nomear o Tema)', detail: 'Sistema 1 vs. 2 e os 9 Ângulos Clássicos de Copy.' },
      { code: '3.2', title: 'Hook + Sub-hook, Baixa Carga Semântica e Regra das 3 Cervejas', detail: '2ª Gestalt, corte de palavras abstratas e Palavras Brutas.' },
      { code: '3.3', title: 'Show and Tell (Visual que Contrasta, Nunca Traduz)', detail: 'Escolher o recurso visual dos primeiros 2s para chocar com a fala.' },
    ],
  },
  {
    id: 'm4',
    badge: 'Módulo 4',
    title: 'Copy Raiz, Efeito Eureka e Aterrissagem que Vende',
    duration: '4 aulas · ~50 min',
    why: 'Resolve a retenção até o último segundo e ensina a vender sem parecer panfleto (eliminando o Ruído 03).',
    deliverable: '3 Roteiros Completos prontos para gravar (auditados pelo Checklist de 18 pontos)',
    lessons: [
      { code: '4.1', title: 'Defesa de Tese vs. Explicação Escolar (Blocos Brutais)', detail: 'Esqueleto completo do segundo 0 ao CTA.' },
      { code: '4.2', title: 'Frases Escorregadoras, Conflito Frase a Frase (McKee) e Presentes Cognitivos', detail: 'Alternância emocional (+/-), especificidade nomeada e piscadinhas de olho.' },
      { code: '4.3', title: 'A Virada de Ouro (Efeito Eureka + Ligação Soft aos 70% + 5 Saídas)', detail: 'Como sair de uma história bizarra ou referência e pousar na venda.' },
      { code: '4.4', title: 'Reescrita Ao Vivo ("Da Cultura do Prompt ao Roteiro Brutal")', detail: '2 roteiros reais transformados na tela com o Checklist de 18 Pontos.' },
    ],
  },
  {
    id: 'm5',
    badge: 'Módulo 5',
    title: 'Formatos, Semiótica Fácil, Carrosséis, Stories e Anúncios',
    duration: '4 aulas · ~45 min',
    why: 'Tira o roteiro do papel na rotina real do aluno e transforma vídeo vencedor em venda paga.',
    deliverable: 'Sistema de execução semanal + 1 vídeo campeão adaptado para anúncio',
    lessons: [
      { code: '5.1', title: 'Formatos Sustentáveis + Os 3 Signos Visuais (Semiótica Fácil)', detail: 'Tela Dividida, Tela Verde 4 fotos, B-roll + OFF, Rua/Documental, Lo-Fi + 3 signos.' },
      { code: '5.2', title: 'Carrosséis Densos e Stories de Venda Invisível', detail: 'Multiplicação de winners e Regra do 1º Take nos Stories.' },
      { code: '5.3', title: 'Transformando Vídeos Vencedores em Anúncios (Truque dos Últimos 15s)', detail: 'Estudo de caso Ramsés e Múmias: 85% intacto + ponte de 15s para CPA barato.' },
      { code: '5.4', title: 'Termômetro dos 30 Minutos, Trial Reels e Comentários de Ouro', detail: 'Diagnóstico rápido e volume inteligente sem cansar a audiência.' },
    ],
  },
  {
    id: 'm6',
    badge: 'Módulo 6',
    title: 'Como Vencer a Cultura do Prompt: IA como Estagiária',
    duration: '2 aulas · ~25 min',
    why: 'Ataca a maior dor de 2026–2027: acelerar com IA sem virar clone genérico.',
    deliverable: 'Projeto de IA configurado com 5 Cidades + Voz + 2 Agentes prontos',
    lessons: [
      { code: '6.1', title: 'Alimentando ChatGPT/Claude com suas 5 Cidades, Lente e Voz Crua (Wispr Flow)', detail: 'Como criar guidelines para a IA parar de escrever como robô.' },
      { code: '6.2', title: 'Meus 2 Agentes Essenciais na Prática', detail: 'Prompts prontos: Agente de Garimpo de Fatos Estranhos + Agente Revisor de Hooks.' },
    ],
  },
  {
    id: 'bonus',
    badge: 'Bônus',
    title: 'Laboratório de Autópsias (Aproveitamento da Imersão Antiga)',
    duration: '4 vídeos · ~30 min',
    why: 'Aproveita imediatamente os melhores trechos já gravados (sem papo de Zoom) + autópsia nova dos anúncios.',
    deliverable: 'Repertório visual de antes/depois em casos reais',
    lessons: [
      { code: 'B1', title: '4 de Julho × Ferragosto (Itália)', detail: 'Corte limpo da Imersão original.' },
      { code: 'B2', title: 'Sociedade Musou (China) + Base de Maslow', detail: 'Corte limpo da Imersão original.' },
      { code: 'B3', title: 'O erro de queimar a largada nos Pandas', detail: 'Corte limpo da Imersão original.' },
      { code: 'B4', title: 'Autópsia Nova: Múmias (R56) e Ramsés (R61) virando anúncio', detail: '5 min de tela mostrando a ponte de venda.' },
    ],
  },
];

const AD_LANDINGS = [
  {
    id: 'ramses-1a',
    badge: 'Anúncio 1 · Opção A (Mais Forte)',
    title: 'R61 | Ramsés no Museu — Ponte do Enquadramento',
    cutRule: 'Manter 100% do vídeo até "...erguido ao redor do próprio Ramsés II, protegendo a escultura." Cortar apenas "Eêeeee Rami..." e colar os 20s abaixo:',
    script: `Pausa rapidinho. Ramsés sempre teve onze metros de altura. Só que jogado no meio da avenida caótica do Cairo, ninguém conseguia enxergar ele inteiro. Foi só construir o enquadramento certo ao redor dele que as pessoas passaram a cair na água porque não conseguem tirar o olho.

No Instagram acontece exatamente a mesma coisa com quem é muito bom no que faz, mas joga o próprio conteúdo no meio do trânsito do feed falando igual todo mundo. O problema quase nunca é o que você sabe. É que ninguém consegue te enxergar no meio da avenida.

É isso que eu ensino no Arqueologia da Atenção: como garimpar repertório fora da bolha e construir conteúdos impossíveis de ignorar, igual a esse que acabou de te segurar até aqui falando de uma estátua no Egito. Toca em Saiba Mais aqui embaixo que eu te mostro como funciona.`,
  },
  {
    id: 'ramses-1b',
    badge: 'Anúncio 1 · Opção B (Meta-Prova)',
    title: 'R61 | Ramsés no Museu — Meta-Prova Direta (Estilo Braz)',
    cutRule: 'Mesmo ponto de corte (logo após "...protegendo a escultura."):',
    script: `Espera um segundo: você acabou de ficar até o final de um vídeo sobre uma estátua de três mil anos que ficou presa no trânsito do Cairo.

Se você precisa criar conteúdo pra vender o seu trabalho, mas trava toda semana, odeia repetir o mais do mesmo do seu nicho e sente que posta coisa boa pra ninguém ver... eu acabei de te provar na prática que atenção não é sorte nem algoritmo. Um arqueólogo não inventa tesouro do zero. Ele sabe onde cavar e em que ordem contar.

Eu juntei essa engenharia inteira no Arqueologia da Atenção. Toca em Saiba Mais aqui embaixo pra conhecer.`,
  },
  {
    id: 'mumias-2a',
    badge: 'Anúncio 2 · Opção A (Palavras / Copy Raiz)',
    title: 'R56 | Os Europeus Comiam Múmias — Ponte do Erro de Tradução',
    cutRule: 'Cortar logo após "A múmia virou um dos itens farmacêuticos mais receitados da Europa por um erro de tradução." e colar:',
    script: `Uma única palavra mudou a percepção da Europa inteira por dois séculos — a ponto de criarem até mercado clandestino de cadáver falsificado.

E você aí achando que o seu perfil não cresce e não vende por causa do algoritmo, quando você ainda tá usando as mesmas palavras xoxas que todo mundo do seu nicho repete todo dia.

Para e pensa: eu acabei de segurar a sua atenção por dois minutos falando de europeu comendo múmia. Isso tem método. É curadoria, psicologia da atenção e Copy Raiz — exatamente o que eu ensino no Arqueologia da Atenção. Toca em Saiba Mais aqui embaixo que eu te explico.`,
  },
  {
    id: 'mumias-2b',
    badge: 'Anúncio 2 · Opção B (Zero Edição no Original)',
    title: 'R56 | Os Europeus Comiam Múmias — Cena Pós-Crédito',
    cutRule: 'Mantém o vídeo 100% INTEIRO (até "Devolve logo antes que alguém sinta fome de novo") e cola 15s secos no final:',
    script: `Calma, não passa ainda não. Você acabou de assistir dois minutos inteiros sobre europeus comendo múmia no Egito.

Se você trabalha com internet, vende o seu serviço ou cria conteúdo e fica com raiva porque posta coisa boa e ninguém para o dedo pra ver... o que acabou de acontecer com a sua atenção aqui tem engenharia. Eu peguei minha formação em História pela USP e o método de roteiro que uso nos bastidores de perfis gigantes e coloquei tudo no Arqueologia da Atenção. Toca em Saiba Mais aqui embaixo pra entrar.`,
  },
];

const RECORDING_CHECKLIST: RecordingItem[] = [
  { id: 'rec-templo-off', group: 'P1 · Áudio / OFF (5 min)', title: 'OFF 5s — R79 Templo Branco (Bloco 02)', note: '"Logo na entrada você precisa atravessar uma ponte por cima de centenas de mãos saindo de um buraco implorando por socorro."' },
  { id: 'rec-agatha', group: 'P1 · Áudio / OFF (5 min)', title: 'Narração — R60 Agatha Christie (vídeo poético)', note: 'Conferir se a voz em off já foi enviada ao editor.' },
  { id: 'rec-egito-offs', group: 'P1 · Áudio / OFF (5 min)', title: 'OFFs opcionais do Egito (em decupagem)', note: 'R59 Passaporte · R54.A Duas Mortes · R62 Templo · R61 Vale dos Reis · R61 Segundo Nilo · R62 Gatos.' },
  { id: 'rec-ad-ramses', group: 'P2 · Finais de Anúncio (Caixa Rápido)', title: 'Final Anúncio R61 — Ramsés no Museu (1A e/ou 1B)', note: '15–20s para colar após "...protegendo a escultura."' },
  { id: 'rec-ad-mumias', group: 'P2 · Finais de Anúncio (Caixa Rápido)', title: 'Final Anúncio R56 — Múmias (2A e/ou 2B)', note: '15–20s pós-crédito ou corte após "erro de tradução".' },
  { id: 'rec-seita', group: 'P3 · Roteiros Prontos ([Lorena] Conteúdo)', title: 'Por que toda marca parece uma seita agora?', note: 'Versão final fechada (Virgínia/WePink, Farmetes, Legendários) + CTA estilo anúncio.' },
  { id: 'rec-rafa', group: 'P3 · Roteiros Prontos ([Lorena] Conteúdo)', title: 'Rafa Kalimann e a briga da salsicha (Karl Marx)', note: 'CTA spicy pronto no chat [Lorena] Conteúdo.' },
  { id: 'rec-marina', group: 'P3 · Roteiros Prontos ([Lorena] Conteúdo)', title: 'Marina Ruy Barbosa (Karl Marx)', note: 'CTA spicy pronto no chat [Lorena] Conteúdo.' },
  { id: 'rec-100anos', group: 'P3 · Roteiros Prontos ([Lorena] Conteúdo)', title: 'Coisas que não vão ser normais daqui 100 anos', note: 'Pronto no doc 100k Lorena.' },
  { id: 'rec-consumado', group: 'P3 · Roteiros Prontos ([Lorena] Conteúdo)', title: 'Está Consumado + Amiga de baixa manutenção + Mabel e mocinho', note: '3 roteiros prontos no doc 100k Lorena (checar também bruto do R80 Fodido).' },
  { id: 'rec-23', group: 'P3 · Roteiros Prontos ([Lorena] Conteúdo)', title: '#23 — "Sou adulta e não tenho amigas"', note: 'Roteirizado a partir do seu áudio no chat [Lorena] Conteúdo.' },
  { id: 'rec-ajustes', group: 'P4 · Ajustar Antes / Rua Tailândia', title: '3 roteiros com ajuste rápido (Tailândia DNA/SUS · Mango Sticky Rice · Krabi)', note: 'Aplicar suas 3 notas do doc 100k antes de apertar REC.' },
  { id: 'rec-koh', group: 'P4 · Ajustar Antes / Rua Tailândia', title: 'Rua em Koh Phangan: Full Moon Party + Maconha na Tailândia', note: 'Haad Rin Nok, Paradise Bungalows, Srithanu + fachadas de rua/boat noodles (sem flor/cigarro).' },
];

const OFFICIAL_DOCS = [
  {
    title: 'Dossiê Estratégico de Posicionamento & Modelo de Negócio',
    category: 'Posicionamento · Azul Parcial',
    url: 'https://docs.google.com/document/d/1IXLaNeGdIg47JOLpDsQPusBbagCrADrfxGTSZ_hMuIk/edit',
    notes: 'Protocolo Casa Vorus + Arsenal Mundial aplicado ao @lorenaseverino: Código 1/5/4, 5 Ruídos, Matriz JTBD 2x2, 5 Cidades, Cultura do Prompt, Trinca Arquetípica e decisão Mídia-Estúdio.',
  },
  {
    title: 'Arqueologia da Atenção 2.0 — Plano Completo do Curso',
    category: 'Produto Principal · Caixa',
    url: 'https://docs.google.com/document/d/1ipsqiDUygAjFufjs2ub2F58eS_SFjrTnwj3JiT8ulEQ/edit',
    notes: 'Grade reformulada (6 Módulos + Laboratório Bônus · 22 aulas curtas), DNA em Azul, didática expositiva de 3 tempos e Plano Relâmpago de gravação em 3 tardes.',
  },
  {
    title: 'Manual Oficial Zampri — Metodologia de Posicionamento & GPS Editorial',
    category: 'Processo Zampri · Clientes',
    url: 'https://docs.google.com/document/d/1Tmw-V5_CWu2YpE_EyxOsk8vzUf_IvFeTgq6hqygGj6A/edit',
    notes: 'Engenharia reversa completa da Casa Vorus + os 18 frameworks originais + 10 frameworks mundiais extras + Módulo Parte 5 para usar em Natália, Fernanda e novos clientes.',
  },
  {
    title: '100k Lorena — Banco de Roteiros Prontos',
    category: 'Roteiros · Gravação',
    url: 'https://docs.google.com/document/d/1wWXpIPx8wtz_UZe0GPzDpmZ9T3_xCL77rYQaRBtkzk0/edit',
    notes: 'Os roteiros prontos do perfil (Tailândia DNA, 100 anos, Fodido, Está Consumado, Mango Sticky Rice, Krabi, Amiga de baixa manutenção, Mabel).',
  },
  {
    title: 'Decupagem — R79 Templo Branco (Tailândia)',
    category: 'Edição · OFF Pendente',
    url: 'https://docs.google.com/document/d/15f6b3Tchutr2sjmYHwxdT9fKgcFMM7TQIxNdSCBt3sc/edit',
    notes: 'Decupagem completa dos 58 takes do Templo Branco + alerta do OFF de 5 segundos do Bloco 02.',
  },
  {
    title: 'Feedback & Roteiro — R56 Hysteric Channel (Múmias)',
    category: 'Winner · Base de Anúncio',
    url: 'https://docs.google.com/document/d/1XkUIKd4ZK5sJ63bpQCz5xY1SykmeKHMjCTa8tFcs97A/edit',
    notes: 'Roteiro completo e manual de edição do episódio campeão "Os europeus comiam múmias!".',
  },
];

const MATHEUS_WHATSAPP_MSG = `Amor, preciso de 10 minutos seus hoje pra um exercício de posicionamento do meu perfil (modelo Casa Vorus). Regra de ouro: responde no impulso, sem polir, sem usar IA e sem me perguntar nada, porque preciso do seu olhar de fora sobre mim antes de eu te mostrar o que escrevi.

Completa essas 6 frases sobre a Lorena na prática (pelo que você me vê fazendo, defendendo e brigando no dia a dia):

1. Eu acredito que a Lorena...
2. O mercado (de conteúdo/marketing) precisa entender que... (o que você mais me vê repetir com raiva ou convicção)
3. A Lorena jamais abriria mão de...
4. O que a Lorena mais valoriza no trabalho e na vida é...
5. Uma decisão que a Lorena sempre defende (mesmo dando mais trabalho ou custando caro) é...
6. Se a Lorena pudesse ensinar uma única verdade pro mundo, seria...

E mais uma pergunta bônus rápida: na sua visão sincera, qual é o verdadeiro motivo de eu precisar reposicionar o @lorenaseverino agora?

Me manda por áudio ou texto assim que terminar!`;

const LS_FILTERS_KEY = 'olhar_lorena_hq_filters_v1';
const LS_RECORDINGS_KEY = 'olhar_lorena_hq_recordings_v1';
const LS_MATHEUS_KEY = 'olhar_lorena_hq_matheus_notes_v1';

const loadRecord = (key: string): Record<string, boolean> => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
};

export const LorenaBrandHubSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<HubTab>('posicionamento');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [openModuleId, setOpenModuleId] = useState<string>('m1');

  const [filterChecks, setFilterChecks] = useState<Record<string, boolean>>(() =>
    loadRecord(LS_FILTERS_KEY)
  );
  const [recordingChecks, setRecordingChecks] = useState<Record<string, boolean>>(() =>
    loadRecord(LS_RECORDINGS_KEY)
  );
  const [matheusNotes, setMatheusNotes] = useState<string>(() => {
    try {
      return window.localStorage.getItem(LS_MATHEUS_KEY) ?? '';
    } catch {
      return '';
    }
  });

  const handleCopy = (id: string, text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2200);
  };

  const toggleFilter = (id: string) => {
    setFilterChecks((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem(LS_FILTERS_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const resetFilters = () => {
    setFilterChecks({});
    try {
      window.localStorage.removeItem(LS_FILTERS_KEY);
    } catch {
      // ignore
    }
  };

  const toggleRecording = (id: string) => {
    setRecordingChecks((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        window.localStorage.setItem(LS_RECORDINGS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleMatheusChange = (val: string) => {
    setMatheusNotes(val);
    try {
      window.localStorage.setItem(LS_MATHEUS_KEY, val);
    } catch {
      // ignore
    }
  };

  const filtersPassed = useMemo(
    () => DAILY_FILTERS.filter((f) => filterChecks[f.id]).length,
    [filterChecks]
  );

  const recordingsDone = useMemo(
    () => RECORDING_CHECKLIST.filter((r) => recordingChecks[r.id]).length,
    [recordingChecks]
  );

  const tabs: { id: HubTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'posicionamento', label: 'Posicionamento & 5 Cidades', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'inimigo_mapa', label: 'Inimigo, Mapa JTBD & Voz', icon: <ShieldAlert className="w-3.5 h-3.5" /> },
    { id: 'gps', label: 'GPS Editorial & 5 Filtros', icon: <Compass className="w-3.5 h-3.5" />, badge: `${filtersPassed}/5` },
    { id: 'curso', label: 'Curso AA 2.0', icon: <GraduationCap className="w-3.5 h-3.5" />, badge: '22 aulas' },
    {
      id: 'gravacoes',
      label: 'Gravações & Anúncios',
      icon: <Video className="w-3.5 h-3.5" />,
      badge: `${recordingsDone}/${RECORDING_CHECKLIST.length}`,
    },
    { id: 'docs', label: 'Docs & Links', icon: <FolderOpen className="w-3.5 h-3.5" />, badge: String(OFFICIAL_DOCS.length) },
  ];

  const recordingGroups = useMemo(() => {
    const map = new Map<string, RecordingItem[]>();
    for (const item of RECORDING_CHECKLIST) {
      if (!map.has(item.group)) map.set(item.group, []);
      map.get(item.group)!.push(item);
    }
    return Array.from(map.entries());
  }, []);

  return (
    <div className="space-y-6 max-w-[980px] mx-auto pb-12">
      {/* Hero Header */}
      <LaceCard accent="wax" className="p-6 sm:p-8 mt-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#263D1A] text-[#C5F04A] font-typewriter text-[10.5px] uppercase tracking-wider">
              <Lock className="w-3 h-3" />
              Área Privada da Direção · Só Você Vê
            </div>
            <div className="flex items-center gap-3 pt-1">
              <MonsteraPenIcon className="w-9 h-10 text-[#263D1A] shrink-0" />
              <div>
                <h1 className="font-editorial text-3xl sm:text-4xl text-[#1E2817] leading-tight">
                  QG Estratégico · Lorena Severino
                </h1>
                <p className="font-hand text-xl text-[#4A6D38] leading-snug">
                  Caçadora de Histórias & Diretora Criativa · @lorenaseverino
                </p>
              </div>
            </div>
            <p className="text-xs sm:text-[13.5px] text-[#3F4B37] leading-relaxed">
              Tudo o que fechamos da sua marca pessoal, protocolo Casa Vorus + Arsenal Mundial, GPS
              editorial, grade do <strong>Arqueologia da Atenção 2.0</strong>, finais de anúncio e
              lista de gravações em um único lugar.
            </p>
          </div>

          <div className="flex flex-col gap-2 min-w-[210px]">
            <div className="rounded-xl bg-[#E6EAD2]/80 border border-[#C6D0A5] px-3.5 py-2.5">
              <p className="font-typewriter text-[10px] uppercase tracking-wider text-[#3F572B]">
                Status de Governança
              </p>
              <p className="text-xs font-bold text-[#1E2817] mt-0.5">
                AZUL PARCIAL (6 pilares fechados)
              </p>
              <p className="text-[11px] text-[#4A5940] mt-0.5">
                Aguardando as 6 frases do Matheus para o carimbo final.
              </p>
            </div>
            <a
              href={OFFICIAL_DOCS[0].url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold transition-colors"
            >
              Abrir Dossiê no Google Docs
              <ExternalLink className="w-3.5 h-3.5 text-[#C5F04A]" />
            </a>
          </div>
        </div>

        {/* Navigation Pills */}
        <div className="mt-6 pt-5 border-t border-dashed border-[#C9BFA7] flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#263D1A] text-[#FAF6EC] shadow-xs'
                    : 'bg-[#FAF6EC] border border-[#D4CBB6] text-[#3B4932] hover:bg-[#ECE5D4]'
                }`}
              >
                <span className={isActive ? 'text-[#C5F04A]' : 'text-[#4A6D38]'}>{tab.icon}</span>
                {tab.label}
                {tab.badge && (
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] font-typewriter ${
                      isActive ? 'bg-white/15 text-[#C5F04A]' : 'bg-[#E6EAD2] text-[#263D1A]'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </LaceCard>

      {/* TAB 1: POSICIONAMENTO & 5 CIDADES */}
      {activeTab === 'posicionamento' && (
        <div className="space-y-6">
          {/* Código 1/5/4 */}
          <div className="grid sm:grid-cols-3 gap-4">
            <LaceCard compact className="p-4 border-l-4 border-l-[#9E1F24]">
              <p className="font-typewriter text-[10px] uppercase tracking-wider text-[#9E1F24]">
                Ruído Crítico de Caixa
              </p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="font-editorial text-4xl text-[#9E1F24] font-semibold">1/5</span>
                <span className="text-xs font-semibold text-[#1E2817]">Entendem o que vendo</span>
              </div>
              <p className="text-xs text-[#4B5644] mt-2 leading-relaxed">
                75 mil seguidores admiram os vídeos, mas não sabem o que comprar nem pra que te contratar.
              </p>
            </LaceCard>

            <LaceCard compact className="p-4 border-l-4 border-l-[#263D1A]">
              <p className="font-typewriter text-[10px] uppercase tracking-wider text-[#4A6D38]">
                Ativo Consolidado
              </p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="font-editorial text-4xl text-[#263D1A] font-semibold">5/5</span>
                <span className="text-xs font-semibold text-[#1E2817]">Diferencial perceptível</span>
              </div>
              <p className="text-xs text-[#4B5644] mt-2 leading-relaxed">
                Você já furou a bolha da estética genérica de marketing digital e professores de conteúdo.
              </p>
            </LaceCard>

            <LaceCard compact className="p-4 border-l-4 border-l-[#799349]">
              <p className="font-typewriter text-[10px] uppercase tracking-wider text-[#4A6D38]">
                Embalagem Quase Pronta
              </p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="font-editorial text-4xl text-[#263D1A] font-semibold">4/5</span>
                <span className="text-xs font-semibold text-[#1E2817]">Aura & patamar</span>
              </div>
              <p className="text-xs text-[#4B5644] mt-2 leading-relaxed">
                Pôster de cinema, repertório de mundo e humor ácido já sustentam marcas e produtos caros.
              </p>
            </LaceCard>
          </div>

          {/* Contrato de Sucesso */}
          <LaceCard compact className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-hand text-xl text-[#4A6D38]">Contrato de Sucesso · 12 meses</span>
                <h2 className="font-editorial text-2xl text-[#1E2817]">De → Para & As 5 Evidências</h2>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#DCE9F9] text-[#18447C] font-typewriter text-[10.5px] font-bold">
                VALIDADO EM AZUL
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#F5EFE2] border border-[#DFD5BE] p-4">
                <p className="font-typewriter text-[10px] uppercase text-[#7A6B4F]">
                  Rótulo antigo a abandonar (De)
                </p>
                <p className="text-sm font-medium text-[#3F4B37] mt-1">
                  "Menina inteligente que conta curiosidades soltas de viagem"
                </p>
              </div>
              <div className="rounded-xl bg-[#263D1A] text-[#FAF6EC] p-4">
                <p className="font-typewriter text-[10px] uppercase text-[#C5F04A]">
                  Nova percepção desejada (Para)
                </p>
                <p className="text-sm font-semibold mt-1">
                  "Caçadora de Histórias e Diretora Criativa — a mente por trás das narrativas mais
                  criativas da internet"
                </p>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <p className="font-typewriter text-[10.5px] uppercase tracking-wider text-[#4A6D38]">
                Saberemos que chegamos lá quando:
              </p>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {FIVE_EVIDENCES.map((ev, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-2.5 rounded-xl bg-white/80 border border-[#DFD7C4] p-3 text-xs text-[#2B3624] ${
                      idx === 4 ? 'sm:col-span-2 bg-[#E6EAD2]/55 border-[#B5C48B]' : ''
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-[#263D1A] text-[#C5F04A] font-typewriter text-[10px] font-bold inline-flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{ev}</span>
                  </div>
                ))}
              </div>
            </div>
          </LaceCard>

          {/* As 5 Cidades */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div>
                <span className="font-hand text-xl text-[#4A6D38]">Mapa de Crenças</span>
                <h2 className="font-editorial text-2xl text-[#1E2817]">As 5 Cidades da Lorena</h2>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#E6EAD2] text-[#263D1A] font-typewriter text-[10.5px] font-bold">
                APROVADAS · AGUARDANDO CRUZAMENTO MATHEUS
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {FIVE_CITIES.map((city, idx) => (
                <LaceCard
                  key={city.num}
                  compact
                  className={`p-5 space-y-3 ${idx === 4 ? 'sm:col-span-2' : ''}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="px-2 py-0.5 rounded-lg bg-[#263D1A] text-[#C5F04A] font-typewriter text-xs font-bold">
                        {city.num}
                      </span>
                      <div>
                        <h3 className="font-editorial text-xl text-[#1E2817] leading-tight">
                          {city.name}
                        </h3>
                        <p className="text-[11px] text-[#55614A]">{city.subtitle}</p>
                      </div>
                    </div>
                  </div>
                  <p className="text-[13px] font-medium text-[#1E2817] leading-relaxed">
                    "{city.belief}"
                  </p>
                  <div className="rounded-lg bg-[#F4EFE3] p-2.5 text-xs text-[#3F4B37]">
                    <span className="font-semibold text-[#263D1A]">Prova real: </span>
                    {city.proof}
                  </div>
                  <div className="rounded-lg bg-[#E6EAD2]/65 border border-[#C7D2A8] p-2.5 text-xs text-[#1F3115]">
                    <span className="font-typewriter text-[10px] uppercase font-bold block text-[#4A6D38] mb-0.5">
                      Pergunta-filtro de decisão
                    </span>
                    {city.filterQuestion}
                  </div>
                </LaceCard>
              ))}
            </div>
          </div>

          {/* Bloco Matheus */}
          <LaceCard compact className="p-5 sm:p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#4A6D38]" />
                <h3 className="font-editorial text-xl text-[#1E2817]">
                  Conselho das Convicções — Olhar do Matheus
                </h3>
              </div>
              <button
                type="button"
                onClick={() => handleCopy('matheus-msg', MATHEUS_WHATSAPP_MSG)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
              >
                {copiedId === 'matheus-msg' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#C5F04A]" />
                    Mensagem copiada!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#C5F04A]" />
                    Copiar mensagem pro Matheus
                  </>
                )}
              </button>
            </div>
            <p className="text-xs text-[#55614A]">
              Assim que o Matheus responder as 6 frases sobre você, cole aqui (salva automaticamente
              no seu navegador) ou mande no chat para fecharmos o carimbo final em Azul.
            </p>
            <textarea
              rows={4}
              value={matheusNotes}
              onChange={(e) => handleMatheusChange(e.target.value)}
              placeholder="Cole aqui as 6 respostas do Matheus sobre a Lorena..."
              className="w-full p-3.5 rounded-xl bg-white border border-[#D4CBB6] text-xs sm:text-sm text-[#1E2817] focus:outline-none focus:border-[#4A6D38]"
            />
          </LaceCard>
        </div>
      )}

      {/* TAB 2: INIMIGO, MAPA JTBD & VOZ */}
      {activeTab === 'inimigo_mapa' && (
        <div className="space-y-6">
          {/* Inimigo + Mecanismo + Causa */}
          <LaceCard compact className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-hand text-xl text-[#4A6D38]">Tribunal do Inimigo & UMP/UMS</span>
                <h2 className="font-editorial text-2xl text-[#1E2817]">
                  A Cultura do Prompt & O Grande Abismo da Era IA
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#DCE9F9] text-[#18447C] font-typewriter text-[10.5px] font-bold">
                VALIDADO EM AZUL
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div className="rounded-xl bg-[#FDF2F2] border border-[#EDCFCF] p-4 space-y-1.5">
                <p className="font-typewriter text-[10px] uppercase font-bold text-[#9E1F24]">
                  Inimigo em Comum (UMP)
                </p>
                <p className="text-sm font-bold text-[#1E2817]">
                  A Cultura do Prompt + Ilusão da Embalagem
                </p>
                <p className="text-xs text-[#4B3636] leading-relaxed">
                  Gente culpando câmera, cenário e algoritmo enquanto terceiriza o texto inteiro pro
                  ChatGPT sem saber pesquisar nem ter guidelines. A distância entre os bons de antes
                  da IA e os clones só vai aumentar.
                </p>
              </div>

              <div className="rounded-xl bg-[#E6EAD2]/75 border border-[#C4D0A0] p-4 space-y-1.5">
                <p className="font-typewriter text-[10px] uppercase font-bold text-[#263D1A]">
                  Mecanismo Proprietário (UMS · 5 Passos)
                </p>
                <p className="text-xs sm:text-[13px] font-bold text-[#1E2817] leading-snug">
                  Garimpo fora da bolha → Colisão Semântica & Maslow → Copy Raiz & Palavras Brutas →
                  Efeito Eureka → Aterrissagem
                </p>
                <p className="text-xs text-[#38462E] leading-relaxed">
                  <strong>Causa (10 anos):</strong> tirar as pessoas do sofrimento criando, ensinar a
                  olhar por trás dos panos e construir um Brasil mais criativo com referências do
                  mundo.
                </p>
              </div>
            </div>
          </LaceCard>

          {/* Matriz 2x2 JTBD */}
          <LaceCard compact className="p-5 sm:p-6 space-y-4">
            <div>
              <span className="font-hand text-xl text-[#4A6D38]">Mapa Competitivo JTBD (Brasil 2026)</span>
              <h2 className="font-editorial text-2xl text-[#1E2817]">
                O Oceano Azul no Topo-Direito
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#F6F2E8] border border-[#DDD4BF] p-4 space-y-1.5">
                <span className="font-typewriter text-[10px] uppercase text-[#6D634E]">
                  Topo-Esquerdo · Mídia & Entretenimento Puro
                </span>
                <p className="text-xs font-semibold text-[#1E2817]">
                  Vogalizando a História · Estranha História · Eduardo Bueno · Manual do Mundo · Pedro
                  Panetto · Ponto Azul · Obvious
                </p>
                <p className="text-xs text-[#55614A]">
                  Têm audiência e formato vivo, mas não vendem engenharia fria de copy e atenção.
                </p>
              </div>

              <div className="rounded-xl bg-[#263D1A] text-[#FAF6EC] border-2 border-[#C5F04A] p-4 space-y-1.5 shadow-sm">
                <span className="font-typewriter text-[10px] uppercase text-[#C5F04A] font-bold">
                  ★ Topo-Direito · Oceano Azul da Lorena
                </span>
                <p className="text-sm font-bold">
                  Mídia Viva pelo Mundo + Engenharia de Copy Raiz & Atenção
                </p>
                <p className="text-xs text-[#DCE4D0] leading-relaxed">
                  Historiadora USP + Copywriter de bastidores de gigantes + Nômade Caçadora de
                  Histórias + Direção Criativa Anti-IA. (Refs globais: Johnny Harris, Anthony
                  Bourdain, Colin & Samir.)
                </p>
              </div>

              <div className="rounded-xl bg-[#F6F2E8] border border-[#DDD4BF] p-4 space-y-1.5">
                <span className="font-typewriter text-[10px] uppercase text-[#6D634E]">
                  Base-Esquerda · Criatividade Abstrata / Palestra
                </span>
                <p className="text-xs font-semibold text-[#1E2817]">
                  Murilo Gun · Rafa Cappai · Luli Radfahrer
                </p>
                <p className="text-xs text-[#55614A]">
                  Falam de criatividade comportamental/carreira sem focar em copy, gancho e venda.
                </p>
              </div>

              <div className="rounded-xl bg-[#F6F2E8] border border-[#DDD4BF] p-4 space-y-1.5">
                <span className="font-typewriter text-[10px] uppercase text-[#6D634E]">
                  Base-Direita · Professores & Estrategistas de Estúdio
                </span>
                <p className="text-xs font-semibold text-[#1E2817]">
                  Paulo Cuenca · Rafael Censon · Ícaro · Marcelo Kimura · Galileu · Hanah · Diandra ·
                  Tay Dantas
                </p>
                <p className="text-xs text-[#55614A]">
                  Forte método comercial, mas em formato aula/estúdio/texto — sem show cinematográfico
                  de rua pelo mundo.
                </p>
              </div>
            </div>
          </LaceCard>

          {/* Trinca Arquetípica + Vacinas + Voz */}
          <div className="grid sm:grid-cols-3 gap-4">
            <LaceCard compact className="p-4 space-y-2">
              <span className="px-2 py-0.5 rounded bg-[#DCE9F9] text-[#18447C] font-typewriter text-[10px] font-bold">
                PRIMÁRIO · TESE
              </span>
              <h3 className="font-editorial text-xl text-[#1E2817]">Mago</h3>
              <p className="text-xs text-[#3F4B37] leading-relaxed">
                Revela leis ocultas da mente e da história gerando Efeito Eureka. Signo: Costela-de-Adão
                + ponta de caneta-tinteiro + tela de roteiro.
              </p>
            </LaceCard>

            <LaceCard compact className="p-4 space-y-2">
              <span className="px-2 py-0.5 rounded bg-[#DCE9F9] text-[#18447C] font-typewriter text-[10px] font-bold">
                SECUNDÁRIO · CAMINHO
              </span>
              <h3 className="font-editorial text-xl text-[#1E2817]">Explorador</h3>
              <p className="text-xs text-[#3F4B37] leading-relaxed">
                Garimpa pelo mundo real (cafés, museus, ruas). CEP validado:{' '}
                <strong>História bizarra = Lorena</strong>.
              </p>
            </LaceCard>

            <LaceCard compact className="p-4 space-y-2">
              <span className="px-2 py-0.5 rounded bg-[#DCE9F9] text-[#18447C] font-typewriter text-[10px] font-bold">
                CONEXÃO · FORMA & TOM
              </span>
              <h3 className="font-editorial text-xl text-[#1E2817]">Criador + Ironia Ácida</h3>
              <p className="text-xs text-[#3F4B37] leading-relaxed">
                Estética de pôster de cinema amarelo × verde neon, horror ao genérico, provoca de igual
                para igual com pitada Fora-da-Lei.
              </p>
            </LaceCard>
          </div>

          {/* Fronteira Verbal + StoryBrand + Modelo de Negócio */}
          <div className="grid sm:grid-cols-2 gap-4">
            <LaceCard compact className="p-5 space-y-3">
              <h3 className="font-editorial text-xl text-[#1E2817]">Fronteira Verbal (Semântica)</h3>
              <div className="space-y-2">
                <div className="rounded-xl bg-[#E6EAD2]/65 p-3">
                  <p className="font-typewriter text-[10px] uppercase font-bold text-[#263D1A]">
                    Usamos (100% Lorena)
                  </p>
                  <p className="text-xs text-[#1E2817] mt-1 leading-relaxed">
                    olhar do criador · efeito eureka · brutal · liberta esse monstro que tem dentro de
                    você · repertório · por trás dos panos · escavar · copy raiz · palavras brutas ·
                    Cultura do Prompt
                  </p>
                </div>
                <div className="rounded-xl bg-[#FDF2F2] p-3">
                  <p className="font-typewriter text-[10px] uppercase font-bold text-[#9E1F24]">
                    Ficam de Fora (Proibidos)
                  </p>
                  <p className="text-xs text-[#4B3636] mt-1 leading-relaxed">
                    hackzinho · guru · o que ninguém te contou · dica rápida · fórmula secreta ·
                    diminutivos fofos (conteudinho/roteirinho) · gerúndios/ados burocráticos · "espero
                    ter ajudado"
                  </p>
                </div>
              </div>
            </LaceCard>

            <LaceCard compact className="p-5 space-y-3">
              <h3 className="font-editorial text-xl text-[#1E2817]">
                Antídoto de Venda & Vacina StoryBrand
              </h3>
              <div className="rounded-xl bg-[#FAF6EC] border border-[#D4CBB6] p-3 text-xs text-[#2B3624] space-y-1.5">
                <p className="font-semibold text-[#263D1A]">
                  1. Trava do comprador (Bob Moesta):
                </p>
                <p>
                  "Só funciona porque a Lorena é gênia da USP." → <strong>Antídoto obrigatório:</strong>{' '}
                  <em>"Um arqueólogo não inventa o tesouro nem precisa de dom — ele só sabe onde cavar."</em>
                </p>
              </div>
              <div className="rounded-xl bg-[#FAF6EC] border border-[#D4CBB6] p-3 text-xs text-[#2B3624] space-y-1.5">
                <p className="font-semibold text-[#263D1A]">
                  2. Vacina StoryBrand (Donald Miller):
                </p>
                <p>
                  <strong>O aluno é o Herói adormecido.</strong> Você é a <strong>Guia</strong> (sala
                  de música às 4h, 5 empregos, UTI) entregando o mapa para libertar o monstro criativo
                  dele — nunca gênia distante.
                </p>
              </div>
            </LaceCard>
          </div>

          {/* Decisão de Negócio */}
          <StitchedPatchCard className="p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-[#263D1A]" />
              <h3 className="font-editorial text-xl text-[#1E2817]">
                Decisão de Modelo: Mídia-Estúdio + Escola do Método (estilo Obvious)
              </h3>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 text-xs text-[#313E29]">
              <div className="rounded-lg bg-white p-3.5 border border-[#E0D9C6] space-y-1">
                <p className="font-typewriter text-[10px] uppercase font-bold text-[#4A6D38]">
                  Fase 1 · Agora até 90–120 dias (Caixa Rápido)
                </p>
                <p className="leading-relaxed">
                  <strong>Produtos = maior fonte de caixa</strong> (anúncios Ramsés + Múmias para o AA
                  2.0 R$ 397 + Order Bumps + Raio-X R$ 1.500). Agenda fechada para novos contratos de
                  rotina mensal de escrita; mantém apenas os contratos ativos de transição.
                </p>
              </div>
              <div className="rounded-lg bg-white p-3.5 border border-[#E0D9C6] space-y-1">
                <p className="font-typewriter text-[10px] uppercase font-bold text-[#263D1A]">
                  Fase 2 · 4 a 12 meses (Escala & Liberdade)
                </p>
                <p className="leading-relaxed">
                  <strong>Mídia Própria</strong> (IP, publis dirigidas R$ 15k–50k, viagens pagas por
                  marcas/destinos, prêmios) + <strong>Escola perpétua no automático</strong> + B2B
                  apenas em formato <em>Sniper</em> (Sprints fechados de Posicionamento ou Branded
                  Content).
                </p>
              </div>
            </div>
          </StitchedPatchCard>
        </div>
      )}

      {/* TAB 3: GPS EDITORIAL & 5 FILTROS */}
      {activeTab === 'gps' && (
        <div className="space-y-6">
          {/* Lente de 4 Camadas + 3 Destinos */}
          <LaceCard compact className="p-5 sm:p-6 space-y-4">
            <div>
              <span className="font-hand text-xl text-[#4A6D38]">Como cada peça começa e termina</span>
              <h2 className="font-editorial text-2xl text-[#1E2817]">
                Lente de 4 Camadas & Os 3 Destinos Autorizados
              </h2>
            </div>

            <div className="grid sm:grid-cols-4 gap-3">
              {[
                { step: '01', name: 'Achado Estranho', desc: 'Isca FCN / história bizarra / cena de rua ou pop que para qualquer um em 2s.' },
                { step: '02', name: 'Escavação', desc: 'Mecanismo histórico, psicológico (Maslow) ou narrativo por trás dos panos.' },
                { step: '03', name: 'Espelho (Eureka)', desc: 'Virada aos 60–75%: onde esse padrão aparece hoje no feed, marcas ou criação.' },
                { step: '04', name: 'Aterrissagem', desc: 'Pousar em 1 dos 3 destinos abaixo — acabando de vez com o Ruído 03!' },
              ].map((layer) => (
                <div key={layer.step} className="rounded-xl bg-[#FAF6EC] border border-[#D4CBB6] p-3.5">
                  <span className="font-typewriter text-[11px] font-bold text-[#4A6D38]">
                    CAMADA {layer.step}
                  </span>
                  <h3 className="font-editorial text-lg text-[#1E2817] mt-0.5">{layer.name}</h3>
                  <p className="text-xs text-[#45523D] mt-1 leading-relaxed">{layer.desc}</p>
                </div>
              ))}
            </div>

            <div className="grid sm:grid-cols-3 gap-3 pt-1">
              <div className="rounded-xl bg-[#263D1A] text-[#FAF6EC] p-4">
                <p className="font-typewriter text-[10px] uppercase text-[#C5F04A] font-bold">
                  Destino A · 20–30% + Anúncios
                </p>
                <p className="font-editorial text-lg mt-0.5">Atenção, Copy & Método</p>
                <p className="text-xs text-[#DCE4D0] mt-1 leading-relaxed">
                  Fecha revelando a engenharia (Curadoria, Contraste, Anti-IA, Maslow ou Blocos) e puxa
                  para o <strong>Arqueologia da Atenção</strong>.
                </p>
              </div>
              <div className="rounded-xl bg-[#E6EAD2] text-[#1E2817] p-4">
                <p className="font-typewriter text-[10px] uppercase text-[#3F572B] font-bold">
                  Destino B · 30–40%
                </p>
                <p className="font-editorial text-lg mt-0.5">Olhar Criativo & Marcas</p>
                <p className="text-xs text-[#313E29] mt-1 leading-relaxed">
                  Fecha numa tese autoral forte (Agatha Christie, Cafés na Ásia, Seitas, Marx) que atrai
                  publis dirigidas e prêmios.
                </p>
              </div>
              <div className="rounded-xl bg-[#F4EFE3] text-[#1E2817] border border-[#DDD4BE] p-4">
                <p className="font-typewriter text-[10px] uppercase text-[#6D634E] font-bold">
                  Destino C · 30–40%
                </p>
                <p className="font-editorial text-lg mt-0.5">Topo Massivo / Hysteric</p>
                <p className="text-xs text-[#45523D] mt-1 leading-relaxed">
                  Alcance Brasil inteiro (Hysteric Channel, Fodido, Krabi) alimentando a base para a bio
                  e os vídeos de Destino A converterem.
                </p>
              </div>
            </div>
          </LaceCard>

          {/* Interactive 5 Daily Filters */}
          <LaceCard compact className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-hand text-xl text-[#4A6D38]">Teste de Pauta Antes de Escrever</span>
                <h2 className="font-editorial text-2xl text-[#1E2817]">
                  Checklist Interativo — Os 5 Filtros Diários
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-full font-typewriter text-xs font-bold ${
                    filtersPassed === 5
                      ? 'bg-[#263D1A] text-[#C5F04A]'
                      : 'bg-[#E6EAD2] text-[#263D1A]'
                  }`}
                >
                  {filtersPassed === 5 ? '5/5 · PAUTA BRUTAL LIBERADA!' : `${filtersPassed}/5 marcados`}
                </span>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs text-[#55614A] hover:bg-[#ECE5D4] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Zerar
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {DAILY_FILTERS.map((f) => {
                const checked = Boolean(filterChecks[f.id]);
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => toggleFilter(f.id)}
                    className={`w-full flex items-start gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      checked
                        ? 'bg-[#E6EAD2]/75 border-[#799349]'
                        : 'bg-white border-[#DFD7C4] hover:bg-[#FAF6EC]'
                    }`}
                  >
                    {checked ? (
                      <CheckCircle2 className="w-5 h-5 text-[#263D1A] shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#9BA690] shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p className="text-xs font-bold text-[#1E2817]">{f.label}</p>
                      <p className="text-xs text-[#45523D] mt-0.5">{f.question}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </LaceCard>

          {/* 6 Universes */}
          <LaceCard compact className="p-5 sm:p-6 space-y-3">
            <div>
              <span className="font-hand text-xl text-[#4A6D38]">O que pesquisar sem se perder</span>
              <h2 className="font-editorial text-2xl text-[#1E2817]">Os 6 Universos Autorizados</h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {SIX_UNIVERSES.map((u) => (
                <div
                  key={u.num}
                  className="flex items-start gap-3 rounded-xl bg-white/85 border border-[#DFD7C4] p-3.5"
                >
                  <span className="px-2 py-0.5 rounded bg-[#E6EAD2] text-[#263D1A] font-typewriter text-xs font-bold shrink-0">
                    {u.num}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-[#1E2817]">{u.name}</p>
                    <p className="text-xs text-[#55614A] mt-0.5 leading-relaxed">{u.examples}</p>
                  </div>
                </div>
              ))}
            </div>
          </LaceCard>
        </div>
      )}

      {/* TAB 4: CURSO AA 2.0 */}
      {activeTab === 'curso' && (
        <div className="space-y-6">
          <LaceCard compact className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="font-hand text-xl text-[#4A6D38]">
                  Produto Principal · Maior Fonte de Caixa
                </span>
                <h2 className="font-editorial text-2xl sm:text-3xl text-[#1E2817]">
                  Arqueologia da Atenção 2.0
                </h2>
                <p className="text-xs text-[#55614A] mt-0.5">
                  22 aulas curtas (8–15 min · ~3h30 totais) · 1 folha entregue por módulo no Caderno
                  de Campo · gravável em 3 tardes.
                </p>
              </div>
              <a
                href={OFFICIAL_DOCS[1].url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold"
              >
                Abrir Plano no Google Docs
                <ExternalLink className="w-3.5 h-3.5 text-[#C5F04A]" />
              </a>
            </div>

            {/* Fast launch strategy */}
            <div className="grid sm:grid-cols-3 gap-3">
              <div className="rounded-xl bg-[#263D1A] text-[#FAF6EC] p-3.5">
                <p className="font-typewriter text-[10px] uppercase text-[#C5F04A] font-bold">
                  Tarde 1 · Abre o Carrinho!
                </p>
                <p className="text-xs mt-1 leading-relaxed">
                  Gravar <strong>Mód. 0 + Mód. 1 + Mód. 3</strong> + subir 3 cortes da Imersão antiga.
                  Já roda os anúncios Ramsés/Múmias vendendo!
                </p>
              </div>
              <div className="rounded-xl bg-[#E6EAD2] text-[#1E2817] p-3.5">
                <p className="font-typewriter text-[10px] uppercase text-[#3F572B] font-bold">
                  Tarde 2 · Semana 2
                </p>
                <p className="text-xs mt-1 leading-relaxed">
                  Gravar <strong>Mód. 2 (Garimpo na Tela)</strong> +{' '}
                  <strong>Mód. 4 (Copy Raiz & Aterrissagem)</strong>.
                </p>
              </div>
              <div className="rounded-xl bg-[#F4EFE3] text-[#1E2817] border border-[#DDD4BE] p-3.5">
                <p className="font-typewriter text-[10px] uppercase text-[#6D634E] font-bold">
                  Tarde 3 · Semana 3
                </p>
                <p className="text-xs mt-1 leading-relaxed">
                  Gravar <strong>Mód. 5 (Formatos/Anúncios)</strong> +{' '}
                  <strong>Mód. 6 (IA como Estagiária)</strong> + Autópsia 04.
                </p>
              </div>
            </div>

            {/* Expandable modules */}
            <div className="space-y-2.5 pt-2">
              {COURSE_MODULES.map((mod) => {
                const isOpen = openModuleId === mod.id;
                return (
                  <div
                    key={mod.id}
                    className="rounded-xl bg-white border border-[#D4CBB6] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenModuleId(isOpen ? '' : mod.id)}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#FAF6EC] cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="px-2 py-0.5 rounded-lg bg-[#263D1A] text-[#C5F04A] font-typewriter text-[10.5px] font-bold shrink-0">
                          {mod.badge}
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-editorial text-lg text-[#1E2817] truncate">
                            {mod.title}
                          </h3>
                          <p className="text-[11px] text-[#55614A]">{mod.duration}</p>
                        </div>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#4A6D38] shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#4A6D38] shrink-0" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="px-4 pb-4 pt-2 border-t border-dashed border-[#DFD7C4] bg-[#FAF6EC]/60 space-y-3">
                        <p className="text-xs text-[#3F4B37]">
                          <strong>Por que existe:</strong> {mod.why}
                        </p>
                        <div className="space-y-2">
                          {mod.lessons.map((l) => (
                            <div
                              key={l.code}
                              className="rounded-lg bg-white border border-[#E5DEC9] p-3 text-xs"
                            >
                              <p className="font-bold text-[#1E2817]">
                                <span className="font-typewriter text-[#4A6D38] mr-1.5">
                                  Aula {l.code}
                                </span>
                                {l.title}
                              </p>
                              <p className="text-[#55614A] mt-0.5 leading-relaxed">{l.detail}</p>
                            </div>
                          ))}
                        </div>
                        <div className="rounded-lg bg-[#E6EAD2]/75 px-3 py-2 text-xs text-[#1F3115]">
                          <BookOpen className="w-3.5 h-3.5 inline mr-1.5 text-[#263D1A]" />
                          <strong>Entregável no Caderno de Campo:</strong> {mod.deliverable}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </LaceCard>
        </div>
      )}

      {/* TAB 5: GRAVAÇÕES & ANÚNCIOS */}
      {activeTab === 'gravacoes' && (
        <div className="space-y-6">
          {/* Ad Landings */}
          <LaceCard compact className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-hand text-xl text-[#4A6D38]">
                  Dinheiro Mais Rápido · Teleprompter Pronto
                </span>
                <h2 className="font-editorial text-2xl text-[#1E2817]">
                  Finais de Anúncio: Ramsés (R61) & Múmias (R56)
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#263D1A] text-[#C5F04A] font-typewriter text-[10px] font-bold">
                <Flame className="w-3 h-3" />
                MUDANDO SÓ OS ÚLTIMOS 15–20s
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {AD_LANDINGS.map((ad) => (
                <div
                  key={ad.id}
                  className="rounded-xl bg-white border border-[#D4CBB6] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#E6EAD2] text-[#263D1A] font-typewriter text-[10px] font-bold">
                        {ad.badge}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(ad.id, ad.script)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#263D1A] text-[#FAF6EC] text-[11px] font-semibold cursor-pointer hover:bg-[#1D3014]"
                      >
                        {copiedId === ad.id ? (
                          <>
                            <Check className="w-3 h-3 text-[#C5F04A]" />
                            Copiado
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3 text-[#C5F04A]" />
                            Copiar texto
                          </>
                        )}
                      </button>
                    </div>
                    <h3 className="font-editorial text-lg text-[#1E2817] leading-snug">
                      {ad.title}
                    </h3>
                    <p className="text-[11px] text-[#55614A] bg-[#F5EFE2] rounded-lg px-2.5 py-1.5">
                      {ad.cutRule}
                    </p>
                    <p className="text-xs text-[#263020] leading-relaxed whitespace-pre-wrap border-l-2 border-[#799349] pl-3">
                      {ad.script}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </LaceCard>

          {/* Recording Checklist */}
          <LaceCard compact className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Mic className="w-4 h-4 text-[#4A6D38]" />
                <div>
                  <h2 className="font-editorial text-2xl text-[#1E2817]">
                    Lista de Gravações Pendentes (ClickUp + Chat Lorena)
                  </h2>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#E6EAD2] text-[#263D1A] font-typewriter text-xs font-bold">
                {recordingsDone}/{RECORDING_CHECKLIST.length} gravados
              </span>
            </div>

            <div className="space-y-4">
              {recordingGroups.map(([groupName, items]) => (
                <div key={groupName} className="space-y-2">
                  <p className="font-typewriter text-[10.5px] uppercase tracking-wider text-[#4A6D38] font-bold">
                    {groupName}
                  </p>
                  {items.map((item) => {
                    const done = Boolean(recordingChecks[item.id]);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleRecording(item.id)}
                        className={`w-full flex items-start gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          done
                            ? 'bg-[#E6EAD2]/60 border-[#9AB06E] opacity-75'
                            : 'bg-white border-[#DFD7C4] hover:bg-[#FAF6EC]'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-[#263D1A] shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="w-4 h-4 text-[#9BA690] shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <p
                            className={`text-xs font-bold ${
                              done ? 'line-through text-[#55614A]' : 'text-[#1E2817]'
                            }`}
                          >
                            {item.title}
                          </p>
                          <p className="text-[11.5px] text-[#55614A] mt-0.5 leading-relaxed">
                            {item.note}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </LaceCard>
        </div>
      )}

      {/* TAB 6: DOCS & LINKS */}
      {activeTab === 'docs' && (
        <div className="grid sm:grid-cols-2 gap-5 items-stretch">
          {OFFICIAL_DOCS.map((doc) => (
            <LaceCard key={doc.url} compact className="p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <span className="inline-block px-2.5 py-0.5 rounded bg-[#E6EAD2] text-[#263D1A] font-typewriter text-[10.5px] font-bold">
                  {doc.category}
                </span>
                <h3 className="font-editorial text-xl text-[#1E2817] leading-snug">{doc.title}</h3>
                <p className="text-xs text-[#45523D] leading-relaxed">{doc.notes}</p>
              </div>
              <a
                href={doc.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold transition-colors"
              >
                Abrir no Google Docs
                <ExternalLink className="w-3.5 h-3.5 text-[#C5F04A]" />
              </a>
            </LaceCard>
          ))}
        </div>
      )}
    </div>
  );
};
