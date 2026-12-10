import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  Flame,
  Megaphone,
  Compass,
  FolderOpen,
  ClipboardList,
  Cloud,
  KeyRound,
  Copy,
  Check,
  Sparkles,
  Pencil,
  X,
  MessageSquareHeart,
  Video,
} from 'lucide-react';
import type { ChecklistItem, Client, NavSection } from '../types';
import { supabase } from '../lib/supabase';
import { LaceCard } from './StationeryUI';
import { HomeChecklistCorner } from './ChecklistSection';
import { TinderMonsteraBadge } from './BrandMarks';

interface EditorialLineInfo {
  id: 'linha-1' | 'linha-2' | 'linha-3';
  number: string;
  name: string;
  shortRole: string;
  googleTag: string;
  threadColor: string;
  threadLight: string;
  badgeBg: string;
  badgeText: string;
  shareLabel: string;
  plainSummary: string;
  formats: string[];
  examples: string[];
  goal: string;
  targetSection: NavSection;
}

const EDITORIAL_LINES: EditorialLineInfo[] = [
  {
    id: 'linha-1',
    number: 'Linha 1',
    name: 'Demanda',
    shortRole: 'Marca Pessoal & Posicionamento',
    googleTag: 'Hub · Gera desejo de compra',
    threadColor: '#7E9A46',
    threadLight: '#B6CE78',
    badgeBg: 'bg-[#E9F0D6]',
    badgeText: 'text-[#354E1C]',
    shareLabel: 'Carrosséis + YouTube + Lo-Fi',
    plainSummary:
      'Mostra como construir nome próprio, cobrar caro sem brigar por preço e virar primeira escolha do cliente. É a linha que transforma seguidor em comprador do Gênesis e do AMP.',
    formats: [
      'Carrossel contrastante ou autoral (sem print de Twitter)',
      'YouTube profundo (livros e método)',
      'Reels Lo-Fi diretos e práticos',
    ],
    examples: [
      'Seu concorrente sabe metade do que você sabe, mas liga a câmera',
      'How Brands Grow (Byron Sharp) no YouTube',
      'Carrossel contrastante com fotos antigas',
    ],
    goal: 'Construir autoridade comercial e trazer clientes de alto valor.',
    targetSection: 'scripts',
  },
  {
    id: 'linha-2',
    number: 'Linha 2',
    name: 'Decifra',
    shortRole: 'Segredinhos Sujos & Comportamento',
    googleTag: 'Hero · Fura bolha e traz gente nova',
    threadColor: '#263D1A',
    threadLight: '#4E7439',
    badgeBg: 'bg-[#DCE6CF]',
    badgeText: 'text-[#1D3014]',
    shareLabel: 'Foco 80% dos Reels em Dezembro',
    plainSummary:
      'Desmascara bastidores sujos do mercado, das big techs e de marcas pessoais famosas, sempre fechando com uma aplicação prática e ética para o negócio de quem assiste. A opinião técnica entra só no final.',
    formats: [
      'Segredinhos Sujos em série (ex: Série de IA)',
      'Tela Verde com 4 fotos no celular',
      'Formato Isabela Matte no escritório (imagens no centro)',
    ],
    examples: [
      'Série de IA: Quanto você custa para a IA, Glasswing, Subclasse e Filhos sem tela',
      'Hailey Bieber e a entrevista de 1 bilhão',
      'Por que toda marca hoje parece uma seita?',
    ],
    goal: 'Recuperar previsibilidade de alcance, gerar debate seguro e atrair público qualificado.',
    targetSection: 'scripts',
  },
  {
    id: 'linha-3',
    number: 'Linha 3',
    name: 'A Empresária Decide',
    shortRole: 'Liderança, Bastidores & Mentalidade',
    googleTag: 'Help · Conecta com empresários e decisores',
    threadColor: '#9E1F24',
    threadLight: '#D4474C',
    badgeBg: 'bg-[#F9E3E4]',
    badgeText: 'text-[#7F171B]',
    shareLabel: 'Bastidores + YouTube + Lo-Fi',
    plainSummary:
      'Traz a Diandra empresária sem personagem: decisões difíceis de time, dinheiro, rotina de quem lidera empresa, erros de percurso e conversas francas com quem já fatura e quer subir de nível.',
    formats: [
      'Vídeos soltos no carro ou no escritório (sem roteiro engessado)',
      'Cortes de reuniões e bastidores de viagem/empresa',
      'YouTube sobre mentalidade e liderança feminina',
    ],
    examples: [
      'Como eu preparo a minha empresa antes de tirar férias',
      'Torne-se a empresária que você tem medo de ser (YouTube Y5)',
      'Reunião com Ferri e como construir respeito na mesa',
    ],
    goal: 'Gerar identificação profunda com empresários, executivos e compradores prontos.',
    targetSection: 'scripts',
  },
];

interface EditorialEmbroideryHomeProps {
  client: Client;
  isAdmin: boolean;
  isCollaborator?: boolean;
  checklistItems: ChecklistItem[];
  onRefreshChecklist: () => void;
  onSelectSection: (section: NavSection) => void;
  onOpenScriptsTab?: (tab: 'tinder' | 'record' | 'list') => void;
  onClientUpdated?: (updated: Client) => void;
  pendingCounts: {
    scriptsPending: number;
    scriptsToRecord: number;
    scriptsTotal: number;
    unreadNotifications: number;
    adsPending: number;
    adsTotal: number;
    radarPending: number;
    radarTotal: number;
    docsTotal: number;
    feedbacksTotal: number;
    answeredKickoff: number;
    totalKickoff: number;
  };
}

export const EditorialEmbroideryHome: React.FC<EditorialEmbroideryHomeProps> = ({
  client,
  isAdmin,
  isCollaborator = false,
  checklistItems,
  onRefreshChecklist,
  onSelectSection,
  onOpenScriptsTab,
  onClientUpdated,
  pendingCounts,
}) => {
  const [activeLine, setActiveLine] = useState<'all' | 'linha-1' | 'linha-2' | 'linha-3'>('all');
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [editingEmail, setEditingEmail] = useState(false);
  const [emailDraft, setEmailDraft] = useState(client.client_email);
  const [savingEmail, setSavingEmail] = useState(false);

  const handleSaveEmail = async () => {
    const cleaned = emailDraft.trim().toLowerCase();
    if (!cleaned || cleaned === client.client_email) {
      setEditingEmail(false);
      return;
    }
    setSavingEmail(true);
    const { data, error } = await supabase
      .from('clients')
      .update({ client_email: cleaned })
      .eq('id', client.id)
      .select('*')
      .single();
    setSavingEmail(false);
    if (!error && data) {
      onClientUpdated?.(data as Client);
      setEditingEmail(false);
    }
  };

  const selectedLineObj =
    activeLine === 'all'
      ? null
      : EDITORIAL_LINES.find((l) => l.id === activeLine) ?? null;

  const totalToApprove =
    pendingCounts.scriptsPending + pendingCounts.adsPending + pendingCounts.radarPending;

  const copyInvite = () => {
    if (!client.invite_code) return;
    navigator.clipboard.writeText(
      `Acesso ao QG da Diandra no Olhar do Criador:\nLink: ${window.location.origin}${window.location.pathname}\nE-mail: ${client.client_email}\nCódigo de primeiro acesso: ${client.invite_code}`
    );
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2500);
  };

  const getOpacity = (lineId: 'linha-1' | 'linha-2' | 'linha-3') =>
    activeLine === 'all' || activeLine === lineId ? 1 : 0.22;

  return (
    <div className="space-y-6 max-w-[860px] mx-auto">
      {/* Main Embroidery Hero Card */}
      <LaceCard accent="wax" className="p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DED5C2] pb-2.5 text-[10.5px] font-typewriter text-[#55614A]">
          <span>QG Editorial · {client.name} ({client.handle})</span>
          <span className="inline-flex items-center gap-1 text-[#4A6D38] font-bold">
            <Cloud className="w-3.5 h-3.5" />
            Sincronizado na nuvem
          </span>
        </div>

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="font-hand text-2xl text-[#4A6D38] leading-none">
              O bordado do seu conteúdo
            </p>
            <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[#1E2817] leading-tight mt-1">
              As 3 linhas editoriais da Diandra
            </h1>
            <p className="text-xs sm:text-sm text-[#4F5B46] mt-1.5 max-w-xl leading-relaxed">
              Cada fio cumpre um papel diferente, mas os três se entrelaçam para formar uma única marca pessoal. Clique em qualquer linha abaixo para ver formatos, exemplos e proporção.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full md:w-auto shrink-0">
            {pendingCounts.scriptsPending > 0 && (
              <button
                type="button"
                onClick={() =>
                  onOpenScriptsTab ? onOpenScriptsTab('tinder') : onSelectSection('scripts')
                }
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#9E1F24] hover:bg-[#82171B] text-[#FAF6EC] text-xs font-semibold shadow-sm transition-all cursor-pointer"
              >
                <TinderMonsteraBadge className="w-5 h-5" />
                Tinder ({pendingCounts.scriptsPending})
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            {pendingCounts.scriptsToRecord > 0 && (
              <button
                type="button"
                onClick={() =>
                  onOpenScriptsTab ? onOpenScriptsTab('record') : onSelectSection('scripts')
                }
                className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold shadow-sm transition-all cursor-pointer"
              >
                <Video className="w-4 h-4 text-[#C5F04A]" />
                Para Gravar ({pendingCounts.scriptsToRecord})
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Artisanal Interlacing Embroidery Canvas with 3 Needles (2 Greens + 1 Red) */}
        <div className="relative rounded-2xl border border-[#D8CFB8] bg-[#F7F2E4] overflow-hidden shadow-inner">
          {/* Subtle linen weave pattern */}
          <div
            className="absolute inset-0 opacity-35 pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(rgba(74, 109, 56, 0.14) 1px, transparent 1px), radial-gradient(rgba(158, 31, 36, 0.08) 1px, transparent 1px)',
              backgroundSize: '14px 14px',
              backgroundPosition: '0 0, 7px 7px',
            }}
          />

          <div className="relative p-3 sm:p-5">
            <svg
              viewBox="0 0 820 250"
              className="w-full h-auto select-none"
              role="img"
              aria-label="Bordado interativo com três linhas editoriais entrelaçadas puxadas por agulhas: verde claro Demanda, verde escuro Decifra e vermelho A Empresária Decide"
            >
              <defs>
                {/* Metallic needle gradient */}
                <linearGradient id="needleSteel" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#F5F6F2" />
                  <stop offset="45%" stopColor="#9FA69E" />
                  <stop offset="75%" stopColor="#5D645D" />
                  <stop offset="100%" stopColor="#D6DCD5" />
                </linearGradient>

                {/* Thread soft drop shadow */}
                <filter id="threadShadow" x="-10%" y="-20%" width="120%" height="140%">
                  <feDropShadow dx="0" dy="2.2" stdDeviation="1.8" floodColor="#1E2817" floodOpacity="0.22" />
                </filter>
              </defs>

              {/* Subtle embroidery hoop arcs in corners */}
              <path
                d="M 18 22 H 802 M 18 228 H 802"
                stroke="#C9BFA5"
                strokeWidth="1"
                strokeDasharray="4 6"
                opacity="0.7"
              />

              {/* ================= BACK PASSES (for true over/under weaving) ================= */}

              {/* LINHA 1 (Verde-musgo claro: Demanda) */}
              <g
                style={{ opacity: getOpacity('linha-1'), transition: 'opacity 260ms ease' }}
                className="cursor-pointer"
                onClick={() => setActiveLine(activeLine === 'linha-1' ? 'all' : 'linha-1')}
              >
                {/* Base cotton cord */}
                <path
                  d="M 46 62 C 145 55, 195 162, 305 148 C 415 134, 465 48, 575 76 C 655 96, 695 72, 742 64"
                  fill="none"
                  stroke="#7E9A46"
                  strokeWidth="7.5"
                  strokeLinecap="round"
                  filter="url(#threadShadow)"
                />
                {/* Embroidered twist highlights */}
                <path
                  d="M 46 62 C 145 55, 195 162, 305 148 C 415 134, 465 48, 575 76 C 655 96, 695 72, 742 64"
                  fill="none"
                  stroke="#C4DA8A"
                  strokeWidth="2.4"
                  strokeDasharray="7 8"
                  strokeLinecap="round"
                />
                {/* Fine stitch marks on fabric */}
                <path
                  d="M 46 62 C 145 55, 195 162, 305 148 C 415 134, 465 48, 575 76 C 655 96, 695 72, 742 64"
                  fill="none"
                  stroke="#4E6623"
                  strokeWidth="1.2"
                  strokeDasharray="2 13"
                  strokeLinecap="round"
                  opacity="0.75"
                />
              </g>

              {/* LINHA 2 (Verde-floresta profundo: Decifra / Segredinhos Sujos) */}
              <g
                style={{ opacity: getOpacity('linha-2'), transition: 'opacity 260ms ease' }}
                className="cursor-pointer"
                onClick={() => setActiveLine(activeLine === 'linha-2' ? 'all' : 'linha-2')}
              >
                <path
                  d="M 46 130 C 145 144, 210 62, 325 84 C 440 106, 478 188, 592 152 C 668 128, 700 132, 746 128"
                  fill="none"
                  stroke="#263D1A"
                  strokeWidth="8.5"
                  strokeLinecap="round"
                  filter="url(#threadShadow)"
                />
                <path
                  d="M 46 130 C 145 144, 210 62, 325 84 C 440 106, 478 188, 592 152 C 668 128, 700 132, 746 128"
                  fill="none"
                  stroke="#6A9250"
                  strokeWidth="2.6"
                  strokeDasharray="8 7"
                  strokeLinecap="round"
                />
                <path
                  d="M 46 130 C 145 144, 210 62, 325 84 C 440 106, 478 188, 592 152 C 668 128, 700 132, 746 128"
                  fill="none"
                  stroke="#13210C"
                  strokeWidth="1.2"
                  strokeDasharray="3 12"
                  strokeLinecap="round"
                  opacity="0.8"
                />
              </g>

              {/* LINHA 3 (Vermelho-bordô Diandra: A Empresária Decide) */}
              <g
                style={{ opacity: getOpacity('linha-3'), transition: 'opacity 260ms ease' }}
                className="cursor-pointer"
                onClick={() => setActiveLine(activeLine === 'linha-3' ? 'all' : 'linha-3')}
              >
                <path
                  d="M 46 194 C 155 190, 222 108, 338 168 C 445 224, 495 104, 608 112 C 676 117, 706 184, 744 190"
                  fill="none"
                  stroke="#9E1F24"
                  strokeWidth="8"
                  strokeLinecap="round"
                  filter="url(#threadShadow)"
                />
                <path
                  d="M 46 194 C 155 190, 222 108, 338 168 C 445 224, 495 104, 608 112 C 676 117, 706 184, 744 190"
                  fill="none"
                  stroke="#E57277"
                  strokeWidth="2.4"
                  strokeDasharray="6 8"
                  strokeLinecap="round"
                />
                <path
                  d="M 46 194 C 155 190, 222 108, 338 168 C 445 224, 495 104, 608 112 C 676 117, 706 184, 744 190"
                  fill="none"
                  stroke="#630E12"
                  strokeWidth="1.2"
                  strokeDasharray="2 12"
                  strokeLinecap="round"
                  opacity="0.8"
                />
              </g>

              {/* ================= OVER-WEAVE CROSSINGS (makes the threads truly interlace!) ================= */}
              {/* Crossing 1: Linha 1 passes OVER Linha 2 around x=200 */}
              <g style={{ opacity: getOpacity('linha-1'), transition: 'opacity 260ms ease', pointerEvents: 'none' }}>
                <path
                  d="M 168 95 C 188 114, 212 136, 240 146"
                  fill="none"
                  stroke="#7E9A46"
                  strokeWidth="7.8"
                  strokeLinecap="round"
                />
                <path
                  d="M 168 95 C 188 114, 212 136, 240 146"
                  fill="none"
                  stroke="#C4DA8A"
                  strokeWidth="2.4"
                  strokeDasharray="7 8"
                  strokeLinecap="round"
                />
              </g>

              {/* Crossing 2: Linha 2 passes OVER Linha 3 around x=470 */}
              <g style={{ opacity: getOpacity('linha-2'), transition: 'opacity 260ms ease', pointerEvents: 'none' }}>
                <path
                  d="M 432 136 C 460 156, 488 168, 518 166"
                  fill="none"
                  stroke="#263D1A"
                  strokeWidth="8.8"
                  strokeLinecap="round"
                />
                <path
                  d="M 432 136 C 460 156, 488 168, 518 166"
                  fill="none"
                  stroke="#6A9250"
                  strokeWidth="2.6"
                  strokeDasharray="8 7"
                  strokeLinecap="round"
                />
              </g>

              {/* Crossing 3: Linha 3 (vermelha) passes OVER Linha 1 around x=585 */}
              <g style={{ opacity: getOpacity('linha-3'), transition: 'opacity 260ms ease', pointerEvents: 'none' }}>
                <path
                  d="M 548 124 C 570 112, 594 110, 622 114"
                  fill="none"
                  stroke="#9E1F24"
                  strokeWidth="8.2"
                  strokeLinecap="round"
                />
                <path
                  d="M 548 124 C 570 112, 594 110, 622 114"
                  fill="none"
                  stroke="#E57277"
                  strokeWidth="2.4"
                  strokeDasharray="6 8"
                  strokeLinecap="round"
                />
              </g>

              {/* ================= STARTING KNOTS (left side) ================= */}
              <g style={{ opacity: getOpacity('linha-1') }}>
                <circle cx="44" cy="62" r="6" fill="#7E9A46" stroke="#4E6623" strokeWidth="1.5" />
                <circle cx="43" cy="61" r="2" fill="#D2E49D" />
              </g>
              <g style={{ opacity: getOpacity('linha-2') }}>
                <circle cx="44" cy="130" r="6.5" fill="#263D1A" stroke="#13210C" strokeWidth="1.5" />
                <circle cx="43" cy="129" r="2" fill="#82AD66" />
              </g>
              <g style={{ opacity: getOpacity('linha-3') }}>
                <circle cx="44" cy="194" r="6.2" fill="#9E1F24" stroke="#630E12" strokeWidth="1.5" />
                <circle cx="43" cy="193" r="2" fill="#EB8C90" />
              </g>

              {/* ================= 3 METALLIC EMBROIDERY NEEDLES (right side, pulling each thread) ================= */}
              {/* Needle 1 (Linha 1: angled slightly upward) */}
              <g
                transform="translate(736, 65) rotate(-14)"
                style={{ opacity: getOpacity('linha-1'), transition: 'opacity 260ms ease' }}
                className="cursor-pointer"
                onClick={() => setActiveLine(activeLine === 'linha-1' ? 'all' : 'linha-1')}
              >
                {/* Needle body */}
                <path
                  d="M -6 -2.6 L 42 -1.8 L 62 0 L 42 1.8 L -6 2.6 C -11 2.6 -11 -2.6 -6 -2.6 Z"
                  fill="url(#needleSteel)"
                  stroke="#4B524B"
                  strokeWidth="0.8"
                  filter="url(#threadShadow)"
                />
                {/* Needle eye */}
                <ellipse cx="1.5" cy="0" rx="5.2" ry="1.2" fill="#F7F2E4" stroke="#5D645D" strokeWidth="0.6" />
                {/* Thread loop passing through eye */}
                <path
                  d="M -12 0 C -6 -3.5, 2 -2.2, 4 0"
                  fill="none"
                  stroke="#7E9A46"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </g>

              {/* Needle 2 (Linha 2: horizontal steady stitch) */}
              <g
                transform="translate(740, 128) rotate(-2)"
                style={{ opacity: getOpacity('linha-2'), transition: 'opacity 260ms ease' }}
                className="cursor-pointer"
                onClick={() => setActiveLine(activeLine === 'linha-2' ? 'all' : 'linha-2')}
              >
                <path
                  d="M -6 -2.8 L 44 -1.9 L 65 0 L 44 1.9 L -6 2.8 C -11 2.8 -11 -2.8 -6 -2.8 Z"
                  fill="url(#needleSteel)"
                  stroke="#4B524B"
                  strokeWidth="0.8"
                  filter="url(#threadShadow)"
                />
                <ellipse cx="1.5" cy="0" rx="5.5" ry="1.25" fill="#F7F2E4" stroke="#5D645D" strokeWidth="0.6" />
                <path
                  d="M -12 0 C -6 -3.5, 2 -2.2, 4 0"
                  fill="none"
                  stroke="#263D1A"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </g>

              {/* Needle 3 (Linha 3: Vermelha, angled slightly downward) */}
              <g
                transform="translate(738, 190) rotate(11)"
                style={{ opacity: getOpacity('linha-3'), transition: 'opacity 260ms ease' }}
                className="cursor-pointer"
                onClick={() => setActiveLine(activeLine === 'linha-3' ? 'all' : 'linha-3')}
              >
                <path
                  d="M -6 -2.7 L 43 -1.8 L 63 0 L 43 1.8 L -6 2.7 C -11 2.7 -11 -2.7 -6 -2.7 Z"
                  fill="url(#needleSteel)"
                  stroke="#4B524B"
                  strokeWidth="0.8"
                  filter="url(#threadShadow)"
                />
                <ellipse cx="1.5" cy="0" rx="5.3" ry="1.2" fill="#F7F2E4" stroke="#5D645D" strokeWidth="0.6" />
                <path
                  d="M -12 0 C -6 -3.5, 2 -2.2, 4 0"
                  fill="none"
                  stroke="#9E1F24"
                  strokeWidth="3.4"
                  strokeLinecap="round"
                />
              </g>

              {/* Clean floating fabric labels */}
              <g
                className="cursor-pointer"
                style={{ opacity: getOpacity('linha-1') }}
                onClick={() => setActiveLine(activeLine === 'linha-1' ? 'all' : 'linha-1')}
              >
                <rect x="64" y="32" width="138" height="22" rx="11" fill="#FBF8F1" stroke="#7E9A46" strokeWidth="1.1" />
                <text x="133" y="47" textAnchor="middle" fill="#354E1C" fontSize="10.5" fontWeight="700" fontFamily="DM Sans, sans-serif">
                  1 · DEMANDA
                </text>
              </g>

              <g
                className="cursor-pointer"
                style={{ opacity: getOpacity('linha-2') }}
                onClick={() => setActiveLine(activeLine === 'linha-2' ? 'all' : 'linha-2')}
              >
                <rect x="266" y="42" width="174" height="22" rx="11" fill="#FBF8F1" stroke="#263D1A" strokeWidth="1.2" />
                <text x="353" y="57" textAnchor="middle" fill="#1D3014" fontSize="10.5" fontWeight="700" fontFamily="DM Sans, sans-serif">
                  2 · DECIFRA (80% DEZ)
                </text>
              </g>

              <g
                className="cursor-pointer"
                style={{ opacity: getOpacity('linha-3') }}
                onClick={() => setActiveLine(activeLine === 'linha-3' ? 'all' : 'linha-3')}
              >
                <rect x="242" y="196" width="194" height="22" rx="11" fill="#FBF8F1" stroke="#9E1F24" strokeWidth="1.2" />
                <text x="339" y="211" textAnchor="middle" fill="#8B181D" fontSize="10.5" fontWeight="700" fontFamily="DM Sans, sans-serif">
                  3 · A EMPRESÁRIA DECIDE
                </text>
              </g>
            </svg>

            {/* Quick line filter pills */}
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setActiveLine('all')}
                className={`px-3 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer ${activeLine === 'all'
                    ? 'bg-[#263D1A] text-[#FAF6EC]'
                    : 'bg-white/80 border border-[#D4CBB6] text-[#4E5A45] hover:bg-white'
                  }`}
              >
                Ver os 3 fios juntos
              </button>
              {EDITORIAL_LINES.map((line) => (
                <button
                  key={line.id}
                  type="button"
                  onClick={() => setActiveLine(activeLine === line.id ? 'all' : line.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer border ${activeLine === line.id
                      ? 'text-white shadow-xs'
                      : 'bg-white/90 text-[#2E3827] hover:bg-white'
                    }`}
                  style={{
                    backgroundColor: activeLine === line.id ? line.threadColor : undefined,
                    borderColor: line.threadColor,
                  }}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{
                      backgroundColor: activeLine === line.id ? '#FAF6EC' : line.threadColor,
                    }}
                  />
                  {line.number}: {line.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 3 Editorial Line Cards (or focused detail card when one thread is selected) */}
        {selectedLineObj ? (
          <div
            className="rounded-2xl bg-white/90 border-2 p-5 sm:p-6 space-y-4 transition-all"
            style={{ borderColor: selectedLineObj.threadColor }}
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-dashed border-[#D8CEB9] pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white"
                    style={{ backgroundColor: selectedLineObj.threadColor }}
                  >
                    {selectedLineObj.number} · {selectedLineObj.name}
                  </span>
                  <span className="font-typewriter text-[11px] text-[#55614A]">
                    {selectedLineObj.googleTag}
                  </span>
                </div>
                <h2 className="font-editorial text-2xl text-[#1E2817] mt-1.5">
                  {selectedLineObj.shortRole}
                </h2>
              </div>
              <span
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${selectedLineObj.badgeBg} ${selectedLineObj.badgeText}`}
              >
                {selectedLineObj.shareLabel}
              </span>
            </div>

            <p className="text-sm text-[#2D3826] leading-relaxed">
              {selectedLineObj.plainSummary}
            </p>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="rounded-xl stitched-inner p-3.5 space-y-1.5">
                <p className="font-typewriter text-[10.5px] uppercase tracking-wider font-bold text-[#4A6D38]">
                  Formatos que entram aqui
                </p>
                <ul className="space-y-1 text-xs text-[#2D3826]">
                  {selectedLineObj.formats.map((f) => (
                    <li key={f} className="flex items-start gap-1.5">
                      <span style={{ color: selectedLineObj.threadColor }}>•</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl stitched-inner p-3.5 space-y-1.5">
                <p className="font-typewriter text-[10.5px] uppercase tracking-wider font-bold text-[#4A6D38]">
                  Exemplos do seu perfil
                </p>
                <ul className="space-y-1 text-xs text-[#2D3826]">
                  {selectedLineObj.examples.map((ex) => (
                    <li key={ex} className="flex items-start gap-1.5">
                      <span style={{ color: selectedLineObj.threadColor }}>•</span>
                      <span>{ex}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-dashed border-[#D8CEB9]">
              <p className="text-xs text-[#4F5B46]">
                <strong className="text-[#1E2817]">Objetivo:</strong> {selectedLineObj.goal}
              </p>
              <button
                type="button"
                onClick={() => onSelectSection(selectedLineObj.targetSection)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-[#FAF6EC] cursor-pointer"
                style={{ backgroundColor: selectedLineObj.threadColor }}
              >
                Ir para os roteiros
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-4">
            {EDITORIAL_LINES.map((line) => (
              <button
                key={line.id}
                type="button"
                onClick={() => setActiveLine(line.id)}
                className="text-left rounded-2xl bg-white/90 hover:bg-white border border-[#DDD4BF] p-4 flex flex-col justify-between gap-3 transition-all hover:-translate-y-0.5 shadow-xs cursor-pointer"
                style={{ borderTopWidth: '4px', borderTopColor: line.threadColor }}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[10.5px] font-typewriter font-bold uppercase tracking-wider"
                      style={{ color: line.threadColor }}
                    >
                      {line.number}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-semibold ${line.badgeBg} ${line.badgeText}`}
                    >
                      {line.shareLabel.split('+')[0].trim()}
                    </span>
                  </div>
                  <h3 className="font-editorial text-xl font-medium text-[#1E2817] leading-snug">
                    {line.name}
                  </h3>
                  <p className="text-[11px] font-semibold text-[#55614A]">{line.shortRole}</p>
                  <p className="text-xs text-[#3A4632] leading-relaxed">{line.plainSummary}</p>
                </div>

                <div className="pt-2 border-t border-dashed border-[#E2D9C6] flex items-center justify-between text-[11px] font-semibold" style={{ color: line.threadColor }}>
                  <span>Ver formatos e exemplos</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            ))}
          </div>
        )}
      </LaceCard>

      {/* Pending invite banner for Admin */}
      {isAdmin && client.invite_code && !client.user_id && (
        <LaceCard compact className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 flex-1 min-w-0">
            <KeyRound className="w-4 h-4 text-[#4A6D38] shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              {editingEmail ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  <input
                    type="email"
                    value={emailDraft}
                    onChange={(e) => setEmailDraft(e.target.value)}
                    placeholder="email-da-diandra@..."
                    className="px-2.5 py-1 rounded-lg bg-white border border-[#9BAE68] text-xs text-[#1E2817] focus:outline-none min-w-[210px]"
                  />
                  <button
                    type="button"
                    disabled={savingEmail}
                    onClick={() => void handleSaveEmail()}
                    className="px-2.5 py-1 rounded-lg bg-[#263D1A] text-white text-[11px] font-semibold cursor-pointer"
                  >
                    {savingEmail ? 'Salvando...' : 'Salvar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEmailDraft(client.client_email);
                      setEditingEmail(false);
                    }}
                    className="p-1 text-[#6C7762] hover:text-[#1E2817] cursor-pointer"
                    aria-label="Cancelar"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <p className="text-xs font-semibold text-[#263D1A] flex flex-wrap items-center gap-1.5">
                  <span>
                    Convite pendente para {client.name} ({client.client_email})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEmailDraft(client.client_email);
                      setEditingEmail(true);
                    }}
                    className="inline-flex items-center gap-0.5 text-[11px] font-normal text-[#4A6D38] hover:underline cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    trocar e-mail
                  </button>
                </p>
              )}
              <p className="text-xs text-[#55614A] mt-0.5">
                Código de primeiro acesso:{' '}
                <strong className="font-mono bg-[#E4E9CB] px-2 py-0.5 rounded text-[#263D1A]">
                  {client.invite_code}
                </strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={copyInvite}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#263D1A] text-[#FAF6EC] text-xs font-medium hover:bg-[#1D3014] cursor-pointer shrink-0"
          >
            {copiedInvite ? (
              <Check className="w-3.5 h-3.5 text-[#C5F04A]" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            {copiedInvite ? 'Copiado!' : 'Copiar convite'}
          </button>
        </LaceCard>
      )}

      {/* Photographed Embroidered Square Patch Checklist Corner (hidden from collaborators) */}
      {!isCollaborator && (
        <HomeChecklistCorner
          items={checklistItems}
          isAdmin={isAdmin}
          onRefresh={onRefreshChecklist}
          onOpenFullChecklist={() => onSelectSection('checklist')}
        />
      )}

      {/* Featured Full-Width Tinder de Roteiros Strip (Lorena Monstera + Diandra Crimson Flame Fusion) */}
      <LaceCard
        compact
        className="p-5 sm:p-6 bg-gradient-to-br from-[#FBF7EC] via-[#FAF3E6] to-[#F9EAE8] border-[#DFB9BA]"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <TinderMonsteraBadge className="w-14 h-14 sm:w-16 sm:h-16" />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-typewriter text-[10px] uppercase tracking-wider font-bold text-[#9E1F24]">
                  Aprovação gamificada · Olhar × Segueadi
                </span>
                {pendingCounts.scriptsPending > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#9E1F24] text-white text-[10.5px] font-bold">
                    {pendingCounts.scriptsPending} para aprovar
                  </span>
                )}
              </div>
              <h2 className="font-editorial text-2xl sm:text-[26px] text-[#1E2817] leading-tight">
                Tinder de Roteiros
              </h2>
              <p className="text-xs sm:text-sm text-[#4F5B46] max-w-xl leading-relaxed">
                Deslize para a direita para aprovar, para a esquerda para reprovar ou toque em qualquer linha para deixar um comentário. Tudo que você aprova já vai direto para a fila <strong>Para Gravar</strong>.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-col md:items-end gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                onOpenScriptsTab ? onOpenScriptsTab('tinder') : onSelectSection('scripts')
              }
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#9E1F24] hover:bg-[#82171B] text-[#FAF6EC] text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              <Flame className="w-3.5 h-3.5 text-[#F8D08B]" />
              Abrir Tinder ({pendingCounts.scriptsPending})
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() =>
                onOpenScriptsTab ? onOpenScriptsTab('record') : onSelectSection('scripts')
              }
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold transition-all cursor-pointer"
            >
              <Video className="w-3.5 h-3.5 text-[#C5F04A]" />
              Para Gravar ({pendingCounts.scriptsToRecord})
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </LaceCard>

      {/* Balanced 6-Card Action Hub (3x2 for Diandra/Admin, 2x2 for Collaborator: ZERO empty gaps!) */}
      <div className={`grid sm:grid-cols-2 ${isCollaborator ? '' : 'lg:grid-cols-3'} gap-4`}>
        <button
          type="button"
          onClick={() => onSelectSection('project')}
          className="text-left group cursor-pointer flex"
        >
          <LaceCard
            compact
            className="w-full p-4 flex flex-col justify-between gap-3 transition-transform group-hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-xl bg-[#E9EDD8]">
                <FolderOpen className="w-4 h-4 text-[#4A6D38]" />
              </span>
              <span className="font-typewriter text-xs font-bold text-[#263D1A]">
                {pendingCounts.docsTotal} links
              </span>
            </div>
            <div>
              <h3 className="font-editorial text-xl text-[#1E2817] flex items-center justify-between">
                Nossos Links
                <ArrowRight className="w-4 h-4 text-[#4A6D38]" />
              </h3>
              <p className="text-xs text-[#55614A] mt-1">
                Instagram, Carrosséis, YouTube, Anúncios e referências centralizados em 1 clique.
              </p>
            </div>
          </LaceCard>
        </button>

        <button
          type="button"
          onClick={() => onSelectSection('ads')}
          className="text-left group cursor-pointer flex"
        >
          <LaceCard
            compact
            className="w-full p-4 flex flex-col justify-between gap-3 transition-transform group-hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-xl bg-[#E9EDD8]">
                <Megaphone className="w-4 h-4 text-[#263D1A]" />
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#263D1A] text-[#FAF6EC] text-[11px] font-bold">
                {pendingCounts.adsPending} / {pendingCounts.adsTotal}
              </span>
            </div>
            <div>
              <h3 className="font-editorial text-xl text-[#1E2817] flex items-center justify-between">
                Anúncios
                <ArrowRight className="w-4 h-4 text-[#4A6D38]" />
              </h3>
              <p className="text-xs text-[#55614A] mt-1">
                Todos os anúncios (Remessas 1 e 2) com Tinder, mapa mental, prints e link do Docs.
              </p>
            </div>
          </LaceCard>
        </button>

        <button
          type="button"
          onClick={() => onSelectSection('notifications')}
          className="text-left group cursor-pointer flex"
        >
          <LaceCard
            compact
            className="w-full p-4 flex flex-col justify-between gap-3 transition-transform group-hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-xl bg-sky-50">
                <Bell className="w-4 h-4 text-sky-800" />
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  pendingCounts.unreadNotifications > 0
                    ? 'bg-[#9E1F24] text-white'
                    : 'bg-[#E6EAD2] text-[#263D1A]'
                }`}
              >
                {pendingCounts.unreadNotifications > 0
                  ? `${pendingCounts.unreadNotifications} novas`
                  : 'Tudo em dia'}
              </span>
            </div>
            <div>
              <h3 className="font-editorial text-xl text-[#1E2817] flex items-center justify-between">
                Notificações
                <ArrowRight className="w-4 h-4 text-[#4A6D38]" />
              </h3>
              <p className="text-xs text-[#55614A] mt-1">
                Resumo limpo e privado dos comentários e atualizações entre Docs e Olhar.
              </p>
            </div>
          </LaceCard>
        </button>

        <button
          type="button"
          onClick={() => onSelectSection('curations')}
          className="text-left group cursor-pointer flex"
        >
          <LaceCard
            compact
            className="w-full p-4 flex flex-col justify-between gap-3 transition-transform group-hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-xl bg-[#E9EDD8]">
                <Compass className="w-4 h-4 text-[#4A6D38]" />
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#E6EAD2] text-[#263D1A] text-[11px] font-bold">
                {pendingCounts.radarTotal} casos
              </span>
            </div>
            <div>
              <h3 className="font-editorial text-xl text-[#1E2817] flex items-center justify-between">
                Radar de Marcas Pessoais
                <ArrowRight className="w-4 h-4 text-[#4A6D38]" />
              </h3>
              <p className="text-xs text-[#55614A] mt-1">
                Casos de fundadores, criadores e líderes usando o próprio nome, em texto simples.
              </p>
            </div>
          </LaceCard>
        </button>

        {!isCollaborator && (
          <button
            type="button"
            onClick={() => onSelectSection('feedbacks')}
            className="text-left group cursor-pointer flex"
          >
            <LaceCard
              compact
              className="w-full p-4 flex flex-col justify-between gap-3 transition-transform group-hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between">
                <span className="p-2 rounded-xl bg-[#F9E3E4]">
                  <MessageSquareHeart className="w-4 h-4 text-[#9E1F24]" />
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#F9E3E4] text-[#8B181D] text-[11px] font-bold">
                  {pendingCounts.feedbacksTotal} notas
                </span>
              </div>
              <div>
                <h3 className="font-editorial text-xl text-[#1E2817] flex items-center justify-between">
                  Caixinha de Feedbacks
                  <ArrowRight className="w-4 h-4 text-[#9E1F24]" />
                </h3>
                <p className="text-xs text-[#55614A] mt-1">
                  Todos os ajustes das reuniões e espaço aberto para mandar novos feedbacks em texto ou áudio.
                </p>
              </div>
            </LaceCard>
          </button>
        )}

        {!isCollaborator && (
          <button
            type="button"
            onClick={() => onSelectSection('kickoff')}
            className="text-left group cursor-pointer flex"
          >
            <LaceCard
              compact
              className="w-full p-4 flex flex-col justify-between gap-3 transition-transform group-hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between">
                <span className="p-2 rounded-xl bg-[#E9EDD8]">
                  <ClipboardList className="w-4 h-4 text-[#4A6D38]" />
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#263D1A] text-[#FAF6EC] text-[11px] font-bold">
                  <Sparkles className="w-3 h-3 text-[#C5F04A]" />
                  {pendingCounts.answeredKickoff}/{pendingCounts.totalKickoff}
                </span>
              </div>
              <div>
                <h3 className="font-editorial text-xl text-[#1E2817] flex items-center justify-between">
                  Kickoff & Bíblia da Marca
                  <ArrowRight className="w-4 h-4 text-[#4A6D38]" />
                </h3>
                <p className="text-xs text-[#55614A] mt-1">
                  Suas respostas completas do Kickoff, histórias, bandeiras e espaço aberto para complementar.
                </p>
              </div>
            </LaceCard>
          </button>
        )}
      </div>

      {/* December 80/20 Reminder Strip */}
      <LaceCard compact className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="font-hand text-xl text-[#9E1F24] leading-none">
            Combinado de Dezembro · Janela de Previsibilidade
          </p>
          <p className="text-xs sm:text-sm text-[#2D3826] leading-relaxed">
            <strong>80% dos Reels</strong> focados em <strong>Segredinhos Sujos</strong> (Série de IA em Tela Verde 4 fotos ou Formato Isabela Matte) + <strong>20%</strong> em Lo-Fi e bastidores + <strong>1 formato fixo de Carrossel</strong> e frases estilo Pinterest.
          </p>
        </div>
      </LaceCard>
    </div>
  );
};
