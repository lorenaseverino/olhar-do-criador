import React, { useState } from 'react';
import {
  ArrowRight,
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
} from 'lucide-react';
import type { ChecklistItem, Client, NavSection } from '../types';
import { supabase } from '../lib/supabase';
import { LaceCard } from './StationeryUI';
import { HomeChecklistCorner } from './ChecklistSection';
import heroTresLinhasImg from '../assets/threads/hero-tres-linhas.webp';
import swatchDemandaImg from '../assets/threads/swatch-demanda-verde-claro.webp';
import swatchDecifraImg from '../assets/threads/swatch-decifra-verde-escuro.webp';
import swatchDecideImg from '../assets/threads/swatch-decide-vermelho.webp';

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
  swatchImage: string;
  swatchAlt: string;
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
    threadColor: '#6F8E3E',
    threadLight: '#B6CE78',
    badgeBg: 'bg-[#E9F0D6]',
    badgeText: 'text-[#354E1C]',
    swatchImage: swatchDemandaImg,
    swatchAlt: 'Amostra de lã tricotada verde claro com agulhas de madeira representando a Linha 1 Demanda',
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
    threadColor: '#26461D',
    threadLight: '#4E7439',
    badgeBg: 'bg-[#DCE6CF]',
    badgeText: 'text-[#1D3014]',
    swatchImage: swatchDecifraImg,
    swatchAlt: 'Amostra de lã tricotada verde escuro com agulhas de madeira representando a Linha 2 Decifra',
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
    swatchImage: swatchDecideImg,
    swatchAlt: 'Amostra de lã tricotada vermelho escuro com agulhas de madeira representando a Linha 3 A Empresária Decide',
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
  checklistItems: ChecklistItem[];
  onRefreshChecklist: () => void;
  onSelectSection: (section: NavSection) => void;
  onClientUpdated?: (updated: Client) => void;
  pendingCounts: {
    scriptsPending: number;
    scriptsTotal: number;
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
  checklistItems,
  onRefreshChecklist,
  onSelectSection,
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

          {totalToApprove > 0 && (
            <button
              type="button"
              onClick={() => onSelectSection('scripts')}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#9E1F24] hover:bg-[#82171B] text-[#FAF6EC] text-xs font-semibold shadow-sm transition-all cursor-pointer shrink-0"
            >
              <Flame className="w-4 h-4 text-[#F8D08B]" />
              Revisar {pendingCounts.scriptsPending} roteiros no Modo Tinder
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Ultra-Realistic Studio Photography of the 3 Intertwined Yarn Threads & Wooden Needles */}
        <div className="rounded-2xl border border-[#E5DEC9] bg-[#FBF8F1] px-4 py-5 sm:px-6 sm:py-6 space-y-4">
          <div className="flex flex-col items-center justify-center">
            {selectedLineObj ? (
              <div className="flex flex-col items-center gap-2 py-1">
                <img
                  src={selectedLineObj.swatchImage}
                  alt={selectedLineObj.swatchAlt}
                  className="w-48 h-48 sm:w-56 sm:h-56 object-contain mix-blend-multiply select-none transition-all duration-300"
                />
                <p className="font-typewriter text-[11px] uppercase tracking-widest text-[#55614A]">
                  {selectedLineObj.number} · {selectedLineObj.name}
                </p>
              </div>
            ) : (
              <img
                src={heroTresLinhasImg}
                alt="Três fios de lã ultrarrealistas em dois tons de verde e vermelho escuro entrelaçados com agulhas de madeira"
                className="w-full max-w-[740px] h-auto object-contain mix-blend-multiply select-none transition-all duration-300"
              />
            )}
          </div>

          {/* Quick line filter pills */}
          <div className="pt-2 border-t border-dashed border-[#E2D9C4] flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setActiveLine('all')}
              className={`px-3.5 py-1.5 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                activeLine === 'all'
                  ? 'bg-[#263D1A] text-[#FAF6EC] shadow-xs'
                  : 'bg-white border border-[#D4CBB6] text-[#4E5A45] hover:border-[#799349]'
              }`}
            >
              Ver os 3 fios juntos
            </button>
            {EDITORIAL_LINES.map((line) => (
              <button
                key={line.id}
                type="button"
                onClick={() => setActiveLine(activeLine === line.id ? 'all' : line.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer border ${
                  activeLine === line.id
                    ? 'text-white shadow-xs'
                    : 'bg-white text-[#2E3827] hover:bg-[#FAF6EC]'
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
                className="group text-left rounded-2xl bg-[#FBF8F1] hover:bg-white border border-[#DDD4BF] p-4 flex flex-col justify-between gap-3 transition-all hover:-translate-y-0.5 shadow-xs cursor-pointer"
                style={{ borderTopWidth: '3px', borderTopColor: line.threadColor }}
              >
                <div className="space-y-2.5">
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

                  {/* Ultra-realistic knitted swatch with wooden needles */}
                  <div className="py-1 flex items-center justify-center">
                    <img
                      src={line.swatchImage}
                      alt={line.swatchAlt}
                      className="w-28 h-28 object-contain mix-blend-multiply select-none transition-transform duration-300 group-hover:scale-105"
                    />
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

      {/* Photographed Embroidered Square Patch Checklist Corner (NOT lace!) */}
      <HomeChecklistCorner
        items={checklistItems}
        isAdmin={isAdmin}
        onRefresh={onRefreshChecklist}
        onOpenFullChecklist={() => onSelectSection('checklist')}
      />

      {/* Action Hub Cards: Tinder Scripts, Ads, Personal Brand Radar, Kickoff, Docs */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onSelectSection('scripts')}
          className="text-left group cursor-pointer flex"
        >
          <LaceCard
            compact
            className="w-full p-4 flex flex-col justify-between gap-3 transition-transform group-hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-xl bg-[#F9E3E4]">
                <Flame className="w-4 h-4 text-[#9E1F24]" />
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#9E1F24] text-white text-[11px] font-bold">
                {pendingCounts.scriptsPending} pendentes
              </span>
            </div>
            <div>
              <h3 className="font-editorial text-xl text-[#1E2817] flex items-center justify-between">
                Aprovar Roteiros
                <ArrowRight className="w-4 h-4 text-[#9E1F24]" />
              </h3>
              <p className="text-xs text-[#55614A] mt-1">
                Modo Tinder para aprovar Reels, Carrosséis e YouTube rápido, com link direto do Docs.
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
                Espaço exclusivo dos anúncios (R1-#1 a R1-#5) para aprovar, comentar e gravar.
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
                Links dos Docs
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
                Todos os ajustes das reuniões e espaço aberto para você mandar novos feedbacks em texto ou áudio.
              </p>
            </div>
          </LaceCard>
        </button>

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
