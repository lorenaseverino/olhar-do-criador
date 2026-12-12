import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Compass,
  Copy,
  Flame,
  Heart,
  Layers,
  ShieldAlert,
  Sparkles,
  Star,
} from 'lucide-react';
import type { Client } from '../../types';
import {
  FERNANDA_FIVE_CITIES,
  FERNANDA_MANIFESTO_2027,
  NAMING_LAB,
  QUADRANT_PLAYERS,
  type QuadrantPlayer,
} from './fernandaData';
import { useZampriStore } from './useZampriStore';

interface ZampriPositioningSectionProps {
  client: Client;
  isAdmin: boolean;
}

type PosTab = 'quadrantes' | 'cidades' | 'naming' | 'gps';

const CAT_COLORS: Record<QuadrantPlayer['category'], { fill: string; label: string }> = {
  target: { fill: '#F5400A', label: 'Fernanda meta 2027' },
  current: { fill: '#F59B0A', label: 'Fernanda hoje (2026)' },
  pediatra: { fill: '#2563EB', label: 'Pediatras e médicos' },
  sono: { fill: '#D97706', label: 'Consultoras de sono' },
  amamentacao: { fill: '#059669', label: 'Amamentação (IBCLC)' },
  parentalidade: { fill: '#9333EA', label: 'Educação positiva' },
  volume: { fill: '#646464', label: 'Vida no lar e dicas' },
};

const SIX_UNIVERSES = [
  {
    num: '01 ★',
    title: 'Autópsias da indústria',
    badge: 'Aprovado · Motor viral de raiva',
    desc: 'Nestlé, Danone, papinhas Gerber 1928, brinquedos de Natal, Biotônico, congressos patrocinados e Vale do Silício.',
    highlight: true,
  },
  {
    num: '02',
    title: 'Biologia mamífera e primeiros 1.000 dias',
    badge: 'Ciência viva e ponte amamentação',
    desc: 'Breast crawl, Efeito Pica-Pau, Pega de ninho, leite como tecido vivo, microquimerismo, 25% do cérebro e febre.',
    highlight: false,
  },
  {
    num: '03 ★',
    title: 'Lado B do berço',
    badge: 'Aprovado · Série editorial',
    desc: 'Parteiras da Amazônia, Japão (Mimamoru, Kodakara, Randoseru), Finlândia (Baby Box), Alemanha e culturas originárias.',
    highlight: true,
  },
  {
    num: '04',
    title: 'Mitos da criação moderna',
    badge: 'Quebra de consenso',
    desc: 'Sono vitoriano (1894/1928), Montessori de Pinterest, boneco de curso, adaptação escolar e festas infantis.',
    highlight: false,
  },
  {
    num: '05',
    title: 'Bastidores sem jaleco e consultório',
    badge: 'Conversão online e esteira',
    desc: 'Casos anonimizados (Juliana, Caetano, Archangelo, Ludi), colchão no chão, pantufa e consultas internacionais.',
    highlight: false,
  },
  {
    num: '06',
    title: 'Vida cotidiana, resiliência e tribo',
    badge: 'Stories orgânicos e comunidade',
    desc: 'Filhos mandam, pais obedecem · Still Face e celular · ajudar não é cuidar · crítica à anestesia dos processos.',
    highlight: false,
  },
];

const DAILY_FILTERS = [
  { id: 'f1', label: '1. Choque ou raiva inteligente', q: 'Abre detonando um símbolo comum, marca da indústria ou frase repetida no automático, sem formato "3 dicas"?' },
  { id: 'f2', label: '2. Fonte primária verificada', q: 'Sobrevive à pergunta "onde que tu leu isso?" com 1 autoridade + 1 mecanismo proporcionais à evidência?' },
  { id: 'f3', label: '3. Repertório de pensadora', q: 'Traz pelo menos uma camada fora da cartilha rasa (história, incentivo comercial, antropologia ou biologia)?' },
  { id: 'f4', label: '4. Sem sal na ferida e sem "praga"', q: 'Corta o sistema/indústria (nunca a mãe nem uma categoria profissional) e evita termos vetados?' },
  { id: 'f5', label: '5. Destino 2027 + blindagem jurídica', q: 'Tem destino definido, zero hashtags, cortes ≤ 4s e zero foto de menor sem licença?' },
];

export const ZampriPositioningSection: React.FC<ZampriPositioningSectionProps> = ({ client }) => {
  const [tab, setTab] = useState<PosTab>('quadrantes');
  const [selectedPlayer, setSelectedPlayer] = useState<QuadrantPlayer>(QUADRANT_PLAYERS[0]);
  const [votes, setVotes] = useZampriStore<{
    frontendId: string;
    backendId: string;
    territoryId: string;
    notes: string;
  }>(client.id, 'naming_votes_v1', {
    frontendId: 'fe-1',
    backendId: 'be-1',
    territoryId: 'tr-1',
    notes: '',
  });
  const [checkedFilters, setCheckedFilters] = useState<Record<string, boolean>>({});
  const [copiedManifesto, setCopiedManifesto] = useState(false);

  const px = (x: number) => 60 + (x / 100) * 640;
  const py = (y: number) => 430 - (y / 100) * 380;

  const currentPt = QUADRANT_PLAYERS.find((p) => p.id === 'fernanda-2026')!;
  const targetPt = QUADRANT_PLAYERS.find((p) => p.id === 'fernanda-2027')!;

  const handleCopyManifesto = () => {
    void navigator.clipboard.writeText(FERNANDA_MANIFESTO_2027);
    setCopiedManifesto(true);
    setTimeout(() => setCopiedManifesto(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-[760px] mx-auto pb-12">
      {/* Header */}
      <div className="rounded-2xl zampri-hero-banner text-white p-6 border border-white/15 shadow-[0_16px_38px_rgba(0,1,20,0.3)] space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#F59B0A]">
              Posicionamento 2027 · Protocolo Zampri
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
              Mapa competitivo, 5 cidades, naming e manifesto
            </h1>
            <p className="text-xs sm:text-sm text-[#D4D4D8] mt-1">
              Apresentação visual interativa para validar em sala com a Fernanda (zero palavra
              proibida · sentence case em todos os títulos).
            </p>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-[#F5400A]/20 border border-[#F5400A]/40 text-xs font-bold text-[#F59B0A]">
            “Filhos mandam, pais obedecem.”
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
          {(
            [
              { id: 'quadrantes', label: 'Mapa de 4 quadrantes', icon: <Compass className="w-3.5 h-3.5" /> },
              { id: 'cidades', label: '5 cidades e inimigo', icon: <ShieldAlert className="w-3.5 h-3.5" /> },
              { id: 'naming', label: 'Laboratório de naming', icon: <Star className="w-3.5 h-3.5" /> },
              { id: 'gps', label: 'GPS editorial e manifesto', icon: <Layers className="w-3.5 h-3.5" /> },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                tab === t.id
                  ? 'bg-[#F5400A] text-white shadow-sm'
                  : 'bg-white/8 text-[#D4D4D8] hover:bg-white/15'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: INTERACTIVE 4-QUADRANT MAP */}
      {tab === 'quadrantes' && (
        <div className="grid lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-8 rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-4 sm:p-5 shadow-xs space-y-3">
            <div>
              <h2 className="text-lg font-extrabold text-[#000114]">
                Mapa de posicionamento em 4 quadrantes (Instagram Brasil)
              </h2>
              <p className="text-xs text-[#646464]">
                Clique ou passe o mouse em qualquer um dos 15 concorrentes verificados para ler o
                contraste estratégico.
              </p>
            </div>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 760 470"
                className="w-full min-w-[540px] h-auto select-none"
                role="img"
                aria-label="Mapa de posicionamento em 4 quadrantes"
              >
                <defs>
                  <marker
                    id="zArrow"
                    markerWidth="10"
                    markerHeight="10"
                    refX="8"
                    refY="3.5"
                    orient="auto"
                  >
                    <path d="M0,0 L9,3.5 L0,7 Z" fill="#F5400A" />
                  </marker>
                </defs>

                {/* Quadrant backgrounds */}
                <rect x="60" y="50" width="320" height="190" fill="#F8FAFC" />
                <rect x="380" y="50" width="320" height="190" fill="#FFF7F2" />
                <rect
                  x="380"
                  y="50"
                  width="320"
                  height="190"
                  fill="none"
                  stroke="#F5400A"
                  strokeWidth="1.8"
                  strokeDasharray="6,5"
                  opacity="0.65"
                />
                <rect x="60" y="240" width="320" height="190" fill="#F4F4F6" />
                <rect x="380" y="240" width="320" height="190" fill="#FFFBEB" />

                {/* Border & Axes */}
                <rect
                  x="60"
                  y="50"
                  width="640"
                  height="380"
                  rx="8"
                  fill="none"
                  stroke="#D4D4D8"
                  strokeWidth="1.2"
                />
                <line x1="380" y1="45" x2="380" y2="435" stroke="#000114" strokeWidth="1.8" />
                <line x1="55" y1="240" x2="705" y2="240" stroke="#000114" strokeWidth="1.8" />

                {/* Corner labels */}
                <text x="72" y="68" fill="#334155" fontSize="9.5" fontWeight="700">
                  Q2 · Ciência institucional e protocolo
                </text>
                <rect x="392" y="57" width="194" height="18" rx="4" fill="#000114" />
                <text x="400" y="69" fill="#F59B0A" fontSize="9.5" fontWeight="800">
                  Q1 ★ Espaço livre · Fernanda 2027
                </text>
                <text x="72" y="420" fill="#646464" fontSize="9.5" fontWeight="700">
                  Q3 · Rotina rígida, treino e dicas
                </text>
                <text x="688" y="420" textAnchor="end" fill="#92400E" fontSize="9.5" fontWeight="700">
                  Q4 · Vínculo sem clínica pediátrica
                </text>

                {/* Axis Titles */}
                <text x="380" y="24" textAnchor="middle" fill="#000114" fontSize="11" fontWeight="800">
                  ▲ Rigor científico, tese autoral e crítica ao sistema
                </text>
                <text x="380" y="458" textAnchor="middle" fill="#646464" fontSize="10.5" fontWeight="700">
                  ▼ Dica cotidiana, volume de respostas ou acolhimento genérico
                </text>
                <text
                  x="22"
                  y="240"
                  textAnchor="middle"
                  fill="#646464"
                  fontSize="10"
                  fontWeight="700"
                  transform="rotate(-90 22 240)"
                >
                  ◀ Protocolo, rotina rígida e controle
                </text>
                <text
                  x="738"
                  y="240"
                  textAnchor="middle"
                  fill="#000114"
                  fontSize="10"
                  fontWeight="700"
                  transform="rotate(90 738 240)"
                >
                  Biologia evolutiva e leitura da criança ▶
                </text>

                {/* Trajectory arrow 2026 -> 2027 */}
                <path
                  d={`M ${px(currentPt.x)} ${py(currentPt.y) - 10} Q ${px(72) - 10} ${py(75)} ${px(targetPt.x) - 12} ${py(targetPt.y) + 6}`}
                  fill="none"
                  stroke="#F5400A"
                  strokeWidth="2.5"
                  strokeDasharray="5,4"
                  markerEnd="url(#zArrow)"
                />

                {/* Players */}
                {QUADRANT_PLAYERS.map((p) => {
                  const cx = px(p.x);
                  const cy = py(p.y);
                  const isSel = selectedPlayer.id === p.id;
                  const color = CAT_COLORS[p.category].fill;
                  const r = p.category === 'target' ? 10 : p.category === 'current' ? 8 : 6.5;
                  return (
                    <g
                      key={p.id}
                      onClick={() => setSelectedPlayer(p)}
                      onMouseEnter={() => setSelectedPlayer(p)}
                      className="cursor-pointer"
                    >
                      {(p.category === 'target' || isSel) && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r={r + 7}
                          fill={color}
                          opacity={isSel ? 0.28 : 0.18}
                        />
                      )}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={r}
                        fill={color}
                        stroke={isSel ? '#000114' : '#FFFFFF'}
                        strokeWidth={isSel ? 2.6 : 1.8}
                      />
                      <text
                        x={cx + (p.x > 78 ? -10 : 10)}
                        y={cy + 3.5}
                        textAnchor={p.x > 78 ? 'end' : 'start'}
                        fill={p.category === 'target' ? '#F5400A' : '#18181B'}
                        fontSize={p.category === 'target' || p.category === 'current' ? '10' : '8.8'}
                        fontWeight={p.category === 'target' || isSel ? '800' : '600'}
                      >
                        {p.name.replace(' (meta 2027)', ' ★ 2027').replace(' (hoje 2026)', ' (2026)')}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Compact Legend */}
            <div className="flex flex-wrap gap-3 pt-2 border-t border-[#E4E4E7] text-[11px] text-[#323232]">
              {Object.entries(CAT_COLORS).map(([k, v]) => (
                <span key={k} className="inline-flex items-center gap-1.5 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: v.fill }} />
                  {v.label}
                </span>
              ))}
            </div>
          </div>

          {/* Interactive Detail Panel */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl bg-[#000114] text-white p-5 border border-white/10 space-y-3 shadow-md">
              <div className="flex items-center justify-between gap-2">
                <span
                  className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase text-white"
                  style={{ background: CAT_COLORS[selectedPlayer.category].fill }}
                >
                  {selectedPlayer.quadrant} · {CAT_COLORS[selectedPlayer.category].label}
                </span>
                <span className="text-[11px] font-mono text-[#A4A4A4]">
                  X:{selectedPlayer.x} · Y:{selectedPlayer.y}
                </span>
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-white">{selectedPlayer.name}</h3>
                <p className="text-xs font-semibold text-[#F59B0A] mt-0.5">
                  {selectedPlayer.handle} · {selectedPlayer.followers}
                </p>
              </div>
              <p className="text-xs text-[#E4E4E7] leading-relaxed">{selectedPlayer.note}</p>
            </div>

            <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-4 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#F5400A]">
                Todos os perfis mapeados ({QUADRANT_PLAYERS.length})
              </p>
              <div className="max-h-[260px] overflow-y-auto space-y-1 pr-1">
                {QUADRANT_PLAYERS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPlayer(p)}
                    className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      selectedPlayer.id === p.id
                        ? 'bg-[#000114] text-white font-bold'
                        : 'hover:bg-[#F4F4F6] text-[#323232]'
                    }`}
                  >
                    <span className="truncate flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ background: CAT_COLORS[p.category].fill }}
                      />
                      {p.name}
                    </span>
                    <span
                      className={`text-[10px] shrink-0 ${
                        selectedPlayer.id === p.id ? 'text-[#F59B0A]' : 'text-[#646464]'
                      }`}
                    >
                      {p.quadrant}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: 5 CITIES + ENEMY */}
      {tab === 'cidades' && (
        <div className="space-y-5">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FERNANDA_FIVE_CITIES.map((c) => (
              <div
                key={c.num}
                className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] border-t-4 border-t-[#F5400A] p-5 space-y-3 shadow-xs"
              >
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-[#000114] text-[#F59B0A] text-xs font-extrabold">
                    {c.num}
                  </span>
                  <h3 className="text-base font-extrabold text-[#000114]">{c.name}</h3>
                </div>
                <p className="text-xs font-bold text-[#18181B] leading-relaxed">“{c.phrase}”</p>
                <div className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-3 text-[11.5px] text-[#323232] leading-relaxed">
                  <strong className="text-[#000114]">Prova biográfica:</strong> {c.proof}
                </div>
                <div className="rounded-xl bg-[#FFF3EE] p-2.5 text-[11px] text-[#9A2506] leading-relaxed">
                  <strong>Filtro:</strong> {c.filter}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-[#000114] text-white p-6 grid md:grid-cols-3 gap-4">
            <div className="rounded-xl bg-white/6 border border-[#F59B0A]/45 p-4 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#F59B0A]">
                Ponto A · Inimigo (UMP)
              </span>
              <h3 className="text-base font-extrabold">Indústria da infância terceirizada</h3>
              <p className="text-xs text-[#D4D4D8] leading-relaxed">
                <strong>Síndrome da terceirização do olhar</strong> e{' '}
                <strong>armadilha da pega de boneco</strong>: manuais mecânicos, cursos com boneco e
                marketing de medo que desligam a observação dos pais.
              </p>
            </div>
            <div className="rounded-xl bg-white text-[#000114] p-4 space-y-2 border-2 border-[#F5400A]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#F5400A]">
                Virada · Mecanismo (UMS)
              </span>
              <h3 className="text-base font-extrabold">Observar, cuidar e agir na Mamaoca</h3>
              <p className="text-xs text-[#323232] leading-relaxed">
                Menos mão, mais olhar. Menos boneco, mais bebê de carne e osso. Leitura fisiológica
                nas primeiras 48h / 7 dias e acompanhamento longitudinal 0 a 3 anos.
              </p>
            </div>
            <div className="rounded-xl bg-[#F5400A]/15 border border-[#F59B0A]/50 p-4 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#F59B0A]">
                Ponto B · Causa e bandeira
              </span>
              <h3 className="text-base font-extrabold">Vire especialista no seu filho</h3>
              <p className="text-xs text-[#F4F4F5] leading-relaxed">
                <strong>“Filhos mandam, pais obedecem.”</strong> Famílias soberanas que sabem ler
                fome, sono e febre, se defendem de intervenções e crescem em aldeia.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: INTERACTIVE NAMING LAB */}
      {tab === 'naming' && (
        <div className="space-y-5">
          <div className="rounded-2xl bg-[#FFF7ED] border border-[#FDBA74] p-4 text-xs text-[#7C2D12] leading-relaxed">
            <strong>Por que vamos mudar os nomes atuais (Ton Luccas + Hormozi MAGIC + Todd Brown):</strong>{' '}
            “dar de mamar todo mundo sabe” (<code>método MAMAR</code> não comunica mecanismo nem prazo),
            e <code>método OCA</code> é sigla opaca para quem chega frio. A submarca{' '}
            <strong>Mamaoca</strong> permanece confirmada como casa das aulas, ferramentas e
            comunidade, e abaixo a Fernanda pode clicar e escolher os nomes de vitrine que deixam
            claro o resultado e o prazo em 3 segundos!
          </div>

          {/* Front-end naming */}
          <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#F5400A]">
                1. Substituto de método MAMAR (front-end R$ 188 com prazo ético)
              </span>
              <h3 className="text-lg font-extrabold text-[#000114]">
                Clique para marcar o favorito da Fernanda
              </h3>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {NAMING_LAB.frontend.map((opt) => {
                const picked = votes.frontendId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setVotes((v) => ({ ...v, frontendId: opt.id }))}
                    className={`text-left rounded-xl p-4 border transition-all cursor-pointer space-y-1.5 ${
                      picked
                        ? 'bg-[#000114] text-white border-[#F5400A] ring-2 ring-[#F5400A]/30'
                        : 'bg-[#F9F9F9] border-[#E4E4E7] hover:border-[#F5400A]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          picked ? 'bg-[#F5400A] text-white' : 'bg-[#000114] text-[#F59B0A]'
                        }`}
                      >
                        Prazo: {opt.timeframe}
                      </span>
                      {opt.recommended && (
                        <span className="text-[10px] font-bold text-[#F59B0A]">★ Top 3 Zampri</span>
                      )}
                    </div>
                    <p className="text-sm font-extrabold flex items-center gap-1.5">
                      {picked && <Heart className="w-3.5 h-3.5 text-[#F5400A] fill-[#F5400A]" />}
                      {opt.name}
                    </p>
                    <p className={`text-xs leading-relaxed ${picked ? 'text-[#D4D4D8]' : 'text-[#646464]'}`}>
                      {opt.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Back-end naming */}
          <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#F5400A]">
                2. Substituto de método OCA (programa longitudinal 0 a 3 anos dentro da Mamaoca)
              </span>
              <h3 className="text-lg font-extrabold text-[#000114]">
                Grupo de gestantes que evolui por trimestres com Hot Seat quinzenal
              </h3>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {NAMING_LAB.backend.map((opt) => {
                const picked = votes.backendId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setVotes((v) => ({ ...v, backendId: opt.id }))}
                    className={`text-left rounded-xl p-4 border transition-all cursor-pointer space-y-1.5 ${
                      picked
                        ? 'bg-[#000114] text-white border-[#F5400A] ring-2 ring-[#F5400A]/30'
                        : 'bg-[#F9F9F9] border-[#E4E4E7] hover:border-[#F5400A]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          picked ? 'bg-[#F59B0A] text-[#000114]' : 'bg-[#E4E4E7] text-[#323232]'
                        }`}
                      >
                        {opt.timeframe}
                      </span>
                      {opt.recommended && (
                        <span className="text-[10px] font-bold text-[#F59B0A]">★ Top 3 Zampri</span>
                      )}
                    </div>
                    <p className="text-sm font-extrabold">{opt.name}</p>
                    <p className={`text-xs leading-relaxed ${picked ? 'text-[#D4D4D8]' : 'text-[#646464]'}`}>
                      {opt.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Territory naming */}
          <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#F5400A]">
                3. Território de marca (autorais da Fernanda, sem copiar outras metodologias)
              </span>
              <h3 className="text-lg font-extrabold text-[#000114]">
                Escolha do território editorial 2027
              </h3>
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              {NAMING_LAB.territory.map((opt) => {
                const picked = votes.territoryId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setVotes((v) => ({ ...v, territoryId: opt.id }))}
                    className={`text-left rounded-xl p-3.5 border transition-all cursor-pointer space-y-1 ${
                      picked
                        ? 'bg-[#000114] text-white border-[#F5400A]'
                        : 'bg-[#F9F9F9] border-[#E4E4E7] hover:border-[#F5400A]/60'
                    }`}
                  >
                    <p className="text-sm font-extrabold">{opt.name}</p>
                    <p className={`text-[11.5px] leading-snug ${picked ? 'text-[#D4D4D8]' : 'text-[#646464]'}`}>
                      {opt.note}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="pt-2">
              <label className="block text-xs font-bold text-[#323232] mb-1">
                Comentários ou ideias novas da Fernanda / Lorena sobre naming:
              </label>
              <textarea
                rows={2}
                value={votes.notes}
                onChange={(e) => setVotes((v) => ({ ...v, notes: e.target.value }))}
                placeholder="Ex: gostei de Primeira semana no peito, vamos testar com a base..."
                className="w-full p-3 rounded-xl bg-[#F9F9F9] border border-[#D4D4D8] text-xs"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: GPS EDITORIAL + NEW MANIFESTO */}
      {tab === 'gps' && (
        <div className="space-y-5">
          {/* 6 Universes */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {SIX_UNIVERSES.map((u) => (
              <div
                key={u.num}
                className={`rounded-2xl p-4 border space-y-1.5 ${
                  u.highlight
                    ? 'bg-[#000114] text-white border-[#F5400A] shadow-md'
                    : 'bg-white text-[#000114] border-[#E4E4E7]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#F59B0A]">
                    Universo {u.num}
                  </span>
                  <span
                    className={`text-[10px] font-semibold ${
                      u.highlight ? 'text-[#F5400A]' : 'text-[#646464]'
                    }`}
                  >
                    {u.badge}
                  </span>
                </div>
                <h3 className="text-sm font-extrabold flex items-center gap-1.5">
                  {u.highlight && <Flame className="w-3.5 h-3.5 text-[#F5400A]" />}
                  {u.title}
                </h3>
                <p className={`text-xs leading-relaxed ${u.highlight ? 'text-[#D4D4D8]' : 'text-[#646464]'}`}>
                  {u.desc}
                </p>
              </div>
            ))}
          </div>

          {/* 5 Interactive Daily Filters */}
          <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#F5400A]">
                  Checklist antes de gravar qualquer peça
                </span>
                <h3 className="text-lg font-extrabold text-[#000114]">
                  Os 5 filtros diários de pauta
                </h3>
              </div>
              <span className="text-xs font-bold text-[#646464]">
                {Object.values(checkedFilters).filter(Boolean).length}/5 marcados
              </span>
            </div>
            <div className="space-y-2">
              {DAILY_FILTERS.map((f) => {
                const checked = Boolean(checkedFilters[f.id]);
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setCheckedFilters((prev) => ({ ...prev, [f.id]: !prev[f.id] }))}
                    className={`w-full text-left rounded-xl border p-3 flex items-start gap-3 cursor-pointer transition-all ${
                      checked
                        ? 'bg-[#FFF3EE] border-[#F5400A]'
                        : 'bg-[#F9F9F9] border-[#E4E4E7] hover:bg-white'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                        checked
                          ? 'bg-[#F5400A] border-[#F5400A] text-white'
                          : 'bg-white border-[#A4A4A4]'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5" />}
                    </span>
                    <div>
                      <p className="text-xs font-extrabold text-[#000114]">{f.label}</p>
                      <p className="text-xs text-[#646464] mt-0.5">{f.q}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* New Manifesto 2027 */}
          <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 sm:p-6 space-y-4">
            <div className="rounded-xl bg-[#FFF7ED] border border-[#F59B0A] p-3.5 flex items-start gap-2.5 text-xs text-[#7C2D12]">
              <AlertTriangle className="w-4 h-4 text-[#F5400A] shrink-0 mt-0.5" />
              <span>
                <strong>Alinhamento importante com a Fernanda:</strong> sabemos que você já gravou
                um manifesto anterior, mas o manifesto vai mudar para consolidar a nova postura de
                2027, o tom antissistema e a esteira da Mamaoca.
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F5400A]" />
                <h3 className="text-lg font-extrabold text-[#000114]">
                  Novo manifesto 2027: Fernanda Lima pediatria
                </h3>
              </div>
              <button
                type="button"
                onClick={handleCopyManifesto}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#000114] hover:bg-[#1E1F33] text-white text-xs font-semibold cursor-pointer"
              >
                {copiedManifesto ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#F59B0A]" />
                    Manifesto copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#F59B0A]" />
                    Copiar texto
                  </>
                )}
              </button>
            </div>

            <div className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-5 whitespace-pre-line text-sm text-[#1F2937] leading-relaxed">
              {FERNANDA_MANIFESTO_2027}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
