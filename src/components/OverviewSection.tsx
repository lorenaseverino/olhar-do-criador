import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ClipboardList,
  Compass,
  FileText,
  Bookmark,
  Cloud,
  Pencil,
  Check,
  X,
  KeyRound,
  Copy,
} from 'lucide-react';
import type { Client, NavSection } from '../types';
import { RichPrompt } from './RichPrompt';
import {
  LaceCard,
  BrandCalendar,
  parseMilestonesFromNote,
  type CalendarScriptDeadline,
  type CalendarTeamGroup,
  type CalendarTeamScheduleEntry,
} from './StationeryUI';
import { supabase } from '../lib/supabase';
import conteudoIndiasLogo from '../assets/brand/conteudo-das-indias-logo.png';

interface OverviewSectionProps {
  client: Client;
  isAdmin: boolean;
  onSelectSection: (section: NavSection) => void;
  counts: {
    answeredKickoff: number;
    totalKickoff: number;
    curations: number;
    scripts: number;
    references: number;
  };
  onClientUpdated: (updated: Client) => void;
}

const DEFAULT_FALLBACK_MILESTONES = [
  {
    dateLabel: '04/12',
    dayNum: 4,
    title: 'Pontapé e envio do Kickoff',
    symbol: 'costela' as const,
  },
  {
    dateLabel: '07/12',
    dayNum: 7,
    title: 'Retorno do Kickoff preenchido',
    symbol: 'asterisco' as const,
  },
  {
    dateLabel: '14/12 (22h BR)',
    dayNum: 14,
    title: 'Call de Plano de Ação com curadoria e teses',
    symbol: 'fone' as const,
  },
  {
    dateLabel: 'Levas 1 a 4',
    dayNum: undefined,
    title:
      '11 roteiros entregues progressivamente para a rota em Doha e na Índia',
    symbol: 'estatua' as const,
  },
];

const ANA_CALENDAR_SCRIPT_DEADLINES: CalendarScriptDeadline[] = [
  { dayNum: 17, dateLabel: '17/12', code: 'R01', symbol: 'costela' },
  { dayNum: 18, dateLabel: '18/12', code: 'R02', symbol: 'costela' },
  { dayNum: 20, dateLabel: '20/12', code: 'R03', symbol: 'costela' },
  { dayNum: 23, dateLabel: '23/12', code: 'R04', symbol: 'costela' },
  { dayNum: 25, dateLabel: '25/12', code: 'R05', symbol: 'costela' },
  { dayNum: 27, dateLabel: '27/12', code: 'R06', symbol: 'costela' },
  { dayNum: 29, dateLabel: '29/12', code: 'R07', symbol: 'costela' },
  { dayNum: 30, dateLabel: '30/12', code: 'R08', symbol: 'costela' },
  { dayNum: 31, dateLabel: '31/12', code: 'R09', symbol: 'costela' },
  { dateLabel: '01/01', code: 'R10', symbol: 'costela' },
  { dateLabel: '03 ou 04/01', code: 'R11', symbol: 'costela' },
];

const ANA_TEAM_CALENDAR_SCHEDULE: CalendarTeamScheduleEntry[] = [
  { dayNum: 16, dateLabel: '16/12', label: 'Carrossel', symbol: 'asterisco' },
  { dayNum: 17, dateLabel: '17/12', label: 'Reels delas (reciclado)', symbol: 'fone' },
  { dayNum: 18, dateLabel: '18/12', label: 'Carrossel', symbol: 'asterisco' },
  { dayNum: 19, dateLabel: '19/12', label: 'Reels delas (reciclado)', symbol: 'fone' },
  { dayNum: 20, dateLabel: '20/12', label: 'Carrossel', symbol: 'asterisco' },
  { dayNum: 21, dateLabel: '21/12', label: 'Reels delas (reciclado)', symbol: 'fone' },
  { dayNum: 22, dateLabel: '22/12', label: 'Carrossel', symbol: 'asterisco' },
  { dayNum: 23, dateLabel: '23/12', label: 'Reels delas (reciclado)', symbol: 'fone' },
  { dayNum: 24, dateLabel: '24/12', label: 'Carrossel', symbol: 'asterisco' },
  { dayNum: 25, dateLabel: '25/12', label: 'Reels delas (reciclado)', symbol: 'fone' },
  { dayNum: 26, dateLabel: '26/12', label: 'Carrossel', symbol: 'asterisco' },
  { dayNum: 27, dateLabel: '27/12', label: 'Reels delas (reciclado)', symbol: 'fone' },
  { dayNum: 28, dateLabel: '28/12', label: 'Carrossel', symbol: 'asterisco' },
  { dayNum: 29, dateLabel: '29/12', label: 'Reels delas (reciclado)', symbol: 'fone' },
  { dayNum: 30, dateLabel: '30/12', label: 'Carrossel', symbol: 'asterisco' },
  { dayNum: 31, dateLabel: '31/12', label: 'Reels delas (reciclado)', symbol: 'fone' },
];

const ANA_TEAM_GROUPS: CalendarTeamGroup[] = [
  {
    label: 'Reels delas',
    daysText: '17, 19, 21, 23, 25, 27, 29 e 31/12 (e 02 e 04/01)',
    symbol: 'fone',
  },
  {
    label: 'Carrosséis',
    daysText: '16, 18, 20, 22, 24, 26, 28 e 30/12 (e 01 e 03/01)',
    symbol: 'asterisco',
  },
];

const NATALIA_FALLBACK_MILESTONES = [
  {
    dateLabel: '09/12',
    dayNum: 9,
    title: 'Envio do Kickoff personalizado para preenchimento',
    symbol: 'costela' as const,
  },
  {
    dateLabel: '11/12',
    dayNum: 11,
    title: 'Reunião inicial de kick-off (posicionamento, objetivos e rotina de gravação)',
    symbol: 'asterisco' as const,
  },
  {
    dateLabel: '12/12',
    dayNum: 12,
    title: 'Início das 2 semanas de imersão, pesquisa, benchmark e referências visuais',
    symbol: 'fone' as const,
  },
  {
    dateLabel: 'Jan/2027',
    dayNum: undefined,
    title:
      'Aprovação do plano de ação e início das gravações com a filmmaker (4 a 5 conteúdos por semana)',
    symbol: 'estatua' as const,
  },
];

export const OverviewSection: React.FC<OverviewSectionProps> = ({
  client,
  isAdmin,
  onSelectSection,
  counts,
  onClientUpdated,
}) => {
  const [editingNote, setEditingNote] = useState(false);
  const [noteDraft, setNoteDraft] = useState(client.welcome_note || '');
  const [savingNote, setSavingNote] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const isAna =
    client.slug === 'ana-eliza' ||
    client.project_name.toLowerCase().includes('conteúdo das índias');
  const isNatalia = client.slug === 'natalia-palmero';

  const calendarHighlightRange = isAna
    ? {
        startDay: 24,
        endDay: 31,
        label: 'Rota Índia',
        title: 'Viagem Índia',
      }
    : isNatalia
      ? {
          startDay: 12,
          endDay: 23,
          label: 'Imersão & estratégia',
          title: '2 semanas de imersão e estratégia',
        }
      : undefined;

  const pct =
    counts.totalKickoff > 0
      ? Math.round((counts.answeredKickoff / counts.totalKickoff) * 100)
      : 0;

  const { introText, milestones } = useMemo(() => {
    const parsed = parseMilestonesFromNote(client.welcome_note || '');
    const fallback = isNatalia
      ? NATALIA_FALLBACK_MILESTONES
      : isAna
        ? DEFAULT_FALLBACK_MILESTONES
        : [];
    return {
      introText: parsed.introText,
      milestones: parsed.milestones.length > 0 ? parsed.milestones : fallback,
    };
  }, [client.welcome_note, isAna, isNatalia]);

  const handleSaveNote = async () => {
    setSavingNote(true);
    const { data, error } = await supabase
      .from('clients')
      .update({ welcome_note: noteDraft })
      .eq('id', client.id)
      .select()
      .single();

    setSavingNote(false);
    if (!error && data) {
      onClientUpdated(data as Client);
      setEditingNote(false);
    }
  };

  const copyInvite = () => {
    if (!client.invite_code) return;
    navigator.clipboard.writeText(
      `Acesso ao Olhar do Criador:\nLink: ${window.location.origin}${window.location.pathname}\nE-mail: ${client.client_email}\nCódigo de convite (aba Primeiro acesso): ${client.invite_code}`
    );
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2500);
  };

  return (
    <div className="space-y-7 max-w-[820px] mx-auto">
      {/* Top Row: Compact Stationery Hero + 2x2 Lace Index Cards */}
      <div className="grid md:grid-cols-12 gap-5 items-stretch pt-2">
        {/* Left: Compact Hero Postcard with Olive Wax Seal */}
        <div className="md:col-span-7 flex">
          <LaceCard accent="wax" className="w-full p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-[#DED5C2] pb-2 mb-4 text-[10.5px] font-typewriter text-[#55614A]">
                <span>O seu oásis criativo</span>
                <span className="inline-flex items-center gap-1 text-[#4A6D38] font-bold">
                  <Cloud className="w-3.5 h-3.5" />
                  Nuvem ativa
                </span>
              </div>

              <div>
                {isAna ? (
                  <div className="mb-2">
                    <h1 className="sr-only">{client.project_name}</h1>
                    <img
                      src={conteudoIndiasLogo}
                      alt={client.project_name}
                      className="h-[82px] sm:h-[94px] w-auto object-contain drop-shadow-[0_2px_4px_rgba(68,54,18,0.24)]"
                    />
                  </div>
                ) : isNatalia ? (
                  <div className="flex items-center gap-3.5 mb-2">
                    <div
                      aria-hidden="true"
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#E9EDD8] border border-[#B8C48B] ring-1 ring-inset ring-[#FAF6EC] flex items-center justify-center shrink-0 shadow-xs"
                    >
                      <span className="font-editorial italic text-2xl sm:text-[27px] tracking-[-0.04em] text-[#263D1A] pr-0.5">
                        NP
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="block font-typewriter text-[10px] uppercase tracking-[0.2em] text-[#6B7A54]">
                        Direção criativa & copy
                      </span>
                      <h1 className="font-editorial text-2xl sm:text-[32px] font-medium tracking-tight text-[#263D1A] leading-tight">
                        {client.project_name}
                      </h1>
                    </div>
                  </div>
                ) : (
                  <h1 className="font-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[#263D1A] leading-tight">
                    {client.project_name}
                  </h1>
                )}
                <p className="text-xs sm:text-sm text-[#4F5B46] mt-1">
                  {isNatalia ? (
                    <span className="text-[#4A6D38] font-medium">{client.handle}</span>
                  ) : (
                    <>
                      {client.name}{' '}
                      {client.handle && <span className="text-[#799349]">· {client.handle}</span>}
                    </>
                  )}
                </p>
                {client.subtitle && (
                  <p className="font-typewriter text-[11px] text-[#69745E] mt-1.5">
                    {client.subtitle}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-dashed border-[#D5CBB5] space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-[#4E5A45] font-medium">Progresso do kickoff</span>
                  <span className="font-typewriter font-bold text-[#263D1A]">
                    {counts.answeredKickoff}/{counts.totalKickoff} ({pct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#DCE4C4] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#4A6D38] transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectSection('kickoff')}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#C5F04A] font-semibold text-xs sm:text-sm transition-all cursor-pointer shadow-xs"
              >
                {counts.answeredKickoff === 0
                  ? 'Começar o kickoff'
                  : counts.answeredKickoff < counts.totalKickoff
                    ? 'Continuar kickoff'
                    : 'Revisar kickoff'}
                <ArrowRight className="w-4 h-4 text-[#C5F04A]" />
              </button>
            </div>
          </LaceCard>
        </div>

        {/* Right: Compact 2x2 Lace Index Cards */}
        <div className="md:col-span-5 grid grid-cols-2 gap-3.5">
          {[
            {
              id: 'kickoff' as NavSection,
              title: 'Kickoff',
              value: `${counts.answeredKickoff}/${counts.totalKickoff}`,
              desc: 'Suas respostas',
              icon: <ClipboardList className="w-4 h-4 text-[#4A6D38]" />,
            },
            {
              id: 'curations' as NavSection,
              title: 'Curadoria',
              value: String(counts.curations),
              desc: 'Histórias & teses',
              icon: <Compass className="w-4 h-4 text-[#4A6D38]" />,
            },
            {
              id: 'scripts' as NavSection,
              title: 'Roteiros',
              value: String(counts.scripts),
              desc: 'Textos & Docs',
              icon: <FileText className="w-4 h-4 text-[#4A6D38]" />,
            },
            {
              id: 'references' as NavSection,
              title: 'Referências',
              value: String(counts.references),
              desc: 'Inspirações',
              icon: <Bookmark className="w-4 h-4 text-[#4A6D38]" />,
            },
          ].map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => onSelectSection(card.id)}
              className="text-left group cursor-pointer flex appearance-none bg-transparent border-0 p-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C5F04A] rounded-2xl"
            >
              <div className="w-full p-3.5 sm:p-4 rounded-2xl bg-[#FBF8F1] hover:bg-white shadow-[0_10px_24px_rgba(16,28,10,0.22)] flex flex-col justify-between transition-all group-hover:-translate-y-0.5">
                <div className="flex items-center justify-between mb-2">
                  <div className="p-1.5 rounded-lg bg-[#E9EDD8]">{card.icon}</div>
                  <span className="font-editorial text-xl font-medium text-[#263D1A]">
                    {card.value}
                  </span>
                </div>
                <div>
                  <div className="font-semibold text-xs text-[#1E2817] flex items-center justify-between">
                    {card.title}
                    <ArrowRight className="w-3 h-3 text-[#799349] opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <p className="text-[11px] text-[#5C6752] mt-0.5 leading-snug">{card.desc}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Pending invite banner for Admin when onboarding a new client */}
      {isAdmin && client.invite_code && !client.user_id && (
        <LaceCard compact className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <KeyRound className="w-4 h-4 text-[#4A6D38] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-[#263D1A]">
                Convite pendente para {client.name} ({client.client_email})
              </p>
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
            {copiedInvite ? <Check className="w-3.5 h-3.5 text-[#C5F04A]" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedInvite ? 'Copiado!' : 'Copiar convite'}
          </button>
        </LaceCard>
      )}

      {/* Alinhamento & próximos passos + Brand Symbol Calendar */}
      <LaceCard accent="clip" className="p-5 sm:p-7 space-y-6">
        <div className="flex items-start justify-between gap-3 border-b border-dashed border-[#D5CBB5] pb-4">
          <div>
            <p className="font-hand text-2xl text-[#4A6D38] leading-none">
              Notas da Direção Criativa
            </p>
            <h2 className="font-editorial text-2xl sm:text-3xl text-[#1E2817] mt-1">
              Cronograma
            </h2>
          </div>

          {isAdmin && !editingNote && (
            <button
              type="button"
              onClick={() => {
                setNoteDraft(client.welcome_note || '');
                setEditingNote(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-[#4A6D38] bg-[#ECEFD9] hover:bg-[#E1E6C8] cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              Editar
            </button>
          )}
        </div>

        {editingNote ? (
          <div className="space-y-3">
            <p className="text-[11px] text-[#5C6752]">
              Dica: linhas no formato <code className="bg-[#ECE5D4] px-1.5 py-0.5 rounded">• 04/12 | Texto do marco</code> aparecem automaticamente no calendário com seus símbolos.
            </p>
            <textarea
              rows={8}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              className="w-full p-4 rounded-xl bg-white border border-[#D4CBB6] text-sm leading-relaxed focus:outline-none focus:border-[#4A6D38]"
            />
            <div className="flex items-center gap-2 justify-end">
              <button
                type="button"
                onClick={() => setEditingNote(false)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs text-[#55614A] hover:bg-[#ECE5D4] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Cancelar
              </button>
              <button
                type="button"
                disabled={savingNote}
                onClick={handleSaveNote}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold bg-[#263D1A] text-[#FAF6EC] hover:bg-[#1D3014] cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 text-[#C5F04A]" />
                {savingNote ? 'Salvando...' : 'Salvar nota'}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="text-sm text-[#2D3826] leading-relaxed whitespace-pre-line">
              {introText ? (
                <RichPrompt text={introText} />
              ) : (
                <>
                  <p className="font-semibold text-[#1E2817]">
                    Bem-vinda ao seu espaço criativo do projeto {client.project_name}!
                  </p>
                  <p className="mt-2">
                    Aqui ficam reunidos o nosso kickoff, a curadoria{' '}
                    {isAna ? 'das histórias da sua rota' : 'de histórias e teses do seu projeto'}, os
                    seus roteiros (com links do Google Docs) e as referências do projeto.
                  </p>
                </>
              )}
            </div>

            <BrandCalendar
              milestones={milestones}
              scriptDeadlines={isAna ? ANA_CALENDAR_SCRIPT_DEADLINES : undefined}
              teamSchedule={isAna ? ANA_TEAM_CALENDAR_SCHEDULE : undefined}
              teamGroups={isAna ? ANA_TEAM_GROUPS : undefined}
              highlightRange={calendarHighlightRange}
            />

            <div className="pt-4 border-t border-dashed border-[#D8CEB9] text-center">
              <p className="font-hand text-2xl text-[#4A6D38]">
                As pessoas param pela história e ficam pela forma como você lê o mundo.
              </p>
            </div>
          </div>
        )}
      </LaceCard>
    </div>
  );
};
