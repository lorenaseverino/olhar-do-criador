import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  FolderOpen,
  Pencil,
  Plus,
  Trash2,
  X,
  Check,
} from 'lucide-react';
import type {
  CalendarPostStatus,
  CalendarProfile,
  Client,
  EditorialCalendarPost,
  ScriptItem,
} from '../types';
import { supabase } from '../lib/supabase';
import { LaceCard } from './StationeryUI';
import costelaSvg from '../assets/brand/costela.svg';

interface EditorialCalendarBoardProps {
  client: Client;
  isAdmin: boolean;
  posts: EditorialCalendarPost[];
  scripts?: ScriptItem[];
  onOpenScript?: (script: ScriptItem) => void;
  onRefresh: () => void;
}

const MONTH_NAMES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const WEEKDAYS_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const WEEKDAYS_SINGLE = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

const DIANDRA_WEEKDAY_FORMATS: Record<
  number,
  Array<{ profile: 'segueadi' | 'daily' | 'collab'; label: string }>
> = {
  0: [{ profile: 'daily', label: 'Carrossel de Visão de Mundo' }],
  1: [
    { profile: 'segueadi', label: 'Diva na Cadeira' },
    { profile: 'daily', label: 'Substack' },
  ],
  2: [{ profile: 'collab', label: 'Pauta Quente (Collab)' }],
  3: [
    { profile: 'segueadi', label: 'Carrossel Técnico' },
    { profile: 'daily', label: 'Substack' },
  ],
  4: [
    { profile: 'segueadi', label: 'Segredinhos Sujos' },
    { profile: 'daily', label: 'Formato Elástico (Teste Livre)' },
  ],
  5: [{ profile: 'daily', label: 'Mapa Mental (Analisando Marcas)' }],
  6: [{ profile: 'daily', label: 'Substack' }],
};

const PROFILE_META: Record<
  CalendarProfile,
  {
    label: string;
    shortLabel: string;
    pillClass: string;
    cellPillClass: string;
    barClass: string;
    dotStyle: React.CSSProperties;
    filterActiveClass: string;
    rhythmHint: string;
  }
> = {
  segueadi: {
    label: '@segueadi',
    shortLabel: '@segueadi',
    pillClass: 'bg-[#FBEAEA] text-[#8B181D] border-[#E7B5B7]',
    cellPillClass: 'bg-[#9E1F24] text-white',
    barClass: 'bg-[#9E1F24]',
    dotStyle: { backgroundColor: '#9E1F24' },
    filterActiveClass: 'bg-[#9E1F24] text-white border-[#9E1F24]',
    rhythmHint: 'Seg: Diva na Cadeira · Ter: Pauta Quente (Collab) · Qua: Carrossel Técnico · Qui: Segredinhos Sujos',
  },
  daily: {
    label: '@segueadi.daily',
    shortLabel: 'Daily',
    pillClass: 'bg-[#FEF5D4] text-[#7A5200] border-[#E6C766]',
    cellPillClass: 'bg-[#E0A300] text-[#1E1600]',
    barClass: 'bg-[#E0A300]',
    dotStyle: { backgroundColor: '#E0A300' },
    filterActiveClass: 'bg-[#D99B00] text-white border-[#D99B00]',
    rhythmHint: 'Seg/Qua/Sáb: Substack · Ter: Pauta Quente (Collab) · Qui: Formato Elástico · Sex: Mapa Mental · Dom: Visão de Mundo',
  },
  collab: {
    label: 'Collab (@segueadi + Daily)',
    shortLabel: 'Collab',
    pillClass: 'bg-gradient-to-r from-[#FBEAEA] to-[#FEF5D4] text-[#6B2D11] border-[#DFB584]',
    cellPillClass: 'bg-gradient-to-r from-[#9E1F24] to-[#D99B00] text-white',
    barClass: 'bg-gradient-to-b from-[#9E1F24] to-[#E0A300]',
    dotStyle: { background: 'linear-gradient(135deg, #9E1F24 50%, #E0A300 50%)' },
    filterActiveClass: 'bg-gradient-to-r from-[#9E1F24] to-[#D99B00] text-white border-[#9E1F24]',
    rhythmHint: '1x/semana nos dois perfis',
  },
  youtube: {
    label: 'YouTube',
    shortLabel: 'YouTube',
    pillClass: 'bg-[#E7EED8] text-[#263D1A] border-[#BDCCA0]',
    cellPillClass: 'bg-[#263D1A] text-[#DDF68E]',
    barClass: 'bg-[#263D1A]',
    dotStyle: { backgroundColor: '#263D1A' },
    filterActiveClass: 'bg-[#263D1A] text-[#FAF6EC] border-[#263D1A]',
    rhythmHint: 'Toda quarta-feira',
  },
  marco: {
    label: 'Marco',
    shortLabel: 'Marco',
    pillClass: 'bg-[#EFEAD9] text-[#394A2A] border-[#D4CBB6]',
    cellPillClass: 'bg-[#4A6D38] text-[#FAF6EC]',
    barClass: 'bg-[#4A6D38]',
    dotStyle: { backgroundColor: '#4A6D38' },
    filterActiveClass: 'bg-[#4A6D38] text-white border-[#4A6D38]',
    rhythmHint: 'Reuniões e datas de referência',
  },
};

const STATUS_META: Record<
  CalendarPostStatus,
  { label: string; className: string; dotColor: string }
> = {
  planejado: {
    label: 'Planejado',
    className: 'bg-[#F3EFE4] text-[#5C6653] border-[#D8CEB9]',
    dotColor: '#9CA3AF',
  },
  escrevendo: {
    label: 'Escrevendo',
    className: 'bg-[#EEF3FA] text-[#2B4F81] border-[#C4D6EE]',
    dotColor: '#60A5FA',
  },
  gravacao: {
    label: 'Gravação',
    className: 'bg-[#FEF3D9] text-[#855800] border-[#E9CA79]',
    dotColor: '#F59E0B',
  },
  edicao: {
    label: 'Edição',
    className: 'bg-[#F4ECFA] text-[#5E2E86] border-[#D7BEEB]',
    dotColor: '#C084FC',
  },
  revisao: {
    label: 'Revisão',
    className: 'bg-[#FDECE8] text-[#9A3412] border-[#F1BEAE]',
    dotColor: '#FB923C',
  },
  pronto: {
    label: 'Pronto',
    className: 'bg-[#E5F2DE] text-[#275A1D] border-[#B4D8A4]',
    dotColor: '#4ADE80',
  },
  publicado: {
    label: 'Publicado',
    className: 'bg-[#263D1A] text-[#FAF6EC] border-[#263D1A]',
    dotColor: '#C5F04A',
  },
};

const FORMAT_SUGGESTIONS = [
  'Substack no Escritório',
  'Diva na Cadeira',
  'Bastidores LMP',
  'Mapa Mental',
  'Segredinhos Sujos',
  'Pauta Quente · Nada é Óbvio',
  'Carrossel Cross-YT',
  'Carrossel Técnico',
  'Carrossel Visão de Mundo',
  'Formato Elástico',
  'Reels Autoral',
  'YouTube',
  'Marco',
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function getLocalTodayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

function formatDayHeading(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3) return isoDate;
  const [y, m, d] = parts;
  const dt = new Date(y, m - 1, d);
  const wd = WEEKDAYS_SHORT[dt.getDay()] ?? '';
  return `${wd} · ${pad2(d)}/${pad2(m)}`;
}

function splitCellCodeAndTitle(post: EditorialCalendarPost): { code: string; name: string } {
  const cleaned = post.title.replace(/^\[(C\d+|Daily #\d+|R\d+|Collab)\]\s*/i, '').trim();
  const dotParts = cleaned.split('·').map((s) => s.trim()).filter(Boolean);
  if (dotParts.length >= 2 && dotParts[0].length <= 12) {
    return { code: dotParts[0], name: dotParts.slice(1).join(' · ') };
  }
  const codeMatch = cleaned.match(/^([RCY]\d{1,2})\s+(.+)$/i);
  if (codeMatch) {
    return { code: codeMatch[1].toUpperCase(), name: codeMatch[2].trim() };
  }
  return { code: '', name: cleaned };
}

interface PostFormState {
  post_date: string;
  profile: CalendarProfile;
  format_label: string;
  title: string;
  status: CalendarPostStatus;
  notes: string;
  automation_note: string;
  clickup_url: string;
  asset_url: string;
}

const EMPTY_FORM: PostFormState = {
  post_date: getLocalTodayIso(),
  profile: 'segueadi',
  format_label: 'Segredinhos Sujos',
  title: '',
  status: 'planejado',
  notes: '',
  automation_note: '',
  clickup_url: '',
  asset_url: '',
};

function extractPostCodeToken(title: string): string | null {
  const m = title.match(/\b([RCY])0?(\d{1,2})\b/i);
  if (!m) return null;
  const letter = m[1].toUpperCase();
  const num = Number(m[2]);
  return `${letter}${num}`;
}

function normalizeScriptCodeTokens(code: string, title: string): string[] {
  const tokens = new Set<string>();
  const combined = `${code} ${title}`;
  for (const m of combined.matchAll(/\b([RCY])0?(\d{1,2})\b/gi)) {
    tokens.add(`${m[1].toUpperCase()}${Number(m[2])}`);
  }
  return Array.from(tokens);
}

function findMatchingScript(
  post: EditorialCalendarPost,
  scripts: ScriptItem[]
): ScriptItem | null {
  if (!scripts.length) return null;
  const postUrl = (post.asset_url || '').trim();
  if (postUrl) {
    for (const s of scripts) {
      const sTab = (s.docs_tab_id || '').replace(/^(car|yt):/, '').trim();
      if (sTab && sTab !== 't.0' && postUrl.includes(`tab=${sTab}`)) {
        return s;
      }
      if (s.docs_url && postUrl === s.docs_url.trim()) {
        return s;
      }
    }
  }
  const token = extractPostCodeToken(post.title);
  if (token) {
    for (const s of scripts) {
      if (s.category === 'Anúncio') continue;
      const sTokens = normalizeScriptCodeTokens(s.code, s.title);
      if (sTokens.includes(token)) {
        return s;
      }
    }
  }
  return null;
}

export const EditorialCalendarBoard: React.FC<EditorialCalendarBoardProps> = ({
  client,
  isAdmin,
  posts,
  scripts = [],
  onOpenScript,
  onRefresh,
}) => {
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(11); // 0-indexed: 11 = Dezembro
  const [profileFilter, setProfileFilter] = useState<'all' | CalendarProfile>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | CalendarPostStatus>('all');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<PostFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  const monthKeyPrefix = `${viewYear}-${pad2(viewMonth + 1)}-`;

  const monthPosts = useMemo(
    () =>
      posts
        .filter((p) => p.post_date.startsWith(monthKeyPrefix))
        .sort((a, b) => {
          if (a.post_date !== b.post_date) return a.post_date.localeCompare(b.post_date);
          if (a.sort_order !== b.sort_order) return a.sort_order - b.sort_order;
          return a.id - b.id;
        }),
    [posts, monthKeyPrefix]
  );

  const profileCounts = useMemo(() => {
    const counts: Record<'all' | CalendarProfile, number> = {
      all: monthPosts.length,
      segueadi: 0,
      daily: 0,
      collab: 0,
      youtube: 0,
      marco: 0,
    };
    for (const p of monthPosts) {
      counts[p.profile] = (counts[p.profile] || 0) + 1;
    }
    return counts;
  }, [monthPosts]);

  const statusCounts = useMemo(() => {
    const counts: Partial<Record<CalendarPostStatus, number>> = {};
    for (const p of monthPosts) {
      if (profileFilter === 'all' || p.profile === profileFilter) {
        counts[p.status] = (counts[p.status] || 0) + 1;
      }
    }
    return counts;
  }, [monthPosts, profileFilter]);

  const filteredMonthPosts = useMemo(() => {
    return monthPosts.filter((p) => {
      const okProfile = profileFilter === 'all' || p.profile === profileFilter;
      const okStatus = statusFilter === 'all' || p.status === statusFilter;
      return okProfile && okStatus;
    });
  }, [monthPosts, profileFilter, statusFilter]);

  const postsByDate = useMemo(() => {
    const map = new Map<string, EditorialCalendarPost[]>();
    for (const p of filteredMonthPosts) {
      const list = map.get(p.post_date) ?? [];
      list.push(p);
      map.set(p.post_date, list);
    }
    return map;
  }, [filteredMonthPosts]);

  const visibleListPosts = useMemo(() => {
    if (!selectedDate) return filteredMonthPosts;
    return filteredMonthPosts.filter((p) => p.post_date === selectedDate);
  }, [filteredMonthPosts, selectedDate]);

  const groupedByDate = useMemo(() => {
    const groups: { date: string; items: EditorialCalendarPost[] }[] = [];
    for (const p of visibleListPosts) {
      const last = groups[groups.length - 1];
      if (last && last.date === p.post_date) {
        last.items.push(p);
      } else {
        groups.push({ date: p.post_date, items: [p] });
      }
    }
    return groups;
  }, [visibleListPosts]);

  const calendarCells = useMemo(() => {
    const firstDayWeekday = new Date(viewYear, viewMonth, 1).getDay(); // 0=Dom
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: (number | null)[] = [
      ...Array(firstDayWeekday).fill(null),
      ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];
    return cells;
  }, [viewYear, viewMonth]);

  const handlePrevMonth = () => {
    setSelectedDate(null);
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    setSelectedDate(null);
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const openCreateForm = (prefillDate?: string) => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      post_date: prefillDate || selectedDate || `${viewYear}-${pad2(viewMonth + 1)}-15`,
    });
    setShowForm(true);
  };

  const openEditForm = (item: EditorialCalendarPost) => {
    setEditingId(item.id);
    setForm({
      post_date: item.post_date,
      profile: item.profile,
      format_label: item.format_label,
      title: item.title,
      status: item.status,
      notes: item.notes,
      automation_note: item.automation_note,
      clickup_url: item.clickup_url,
      asset_url: item.asset_url,
    });
    setShowForm(true);
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.post_date) return;
    setSaving(true);
    const payload = {
      client_id: client.id,
      post_date: form.post_date,
      profile: form.profile,
      format_label: form.format_label.trim() || PROFILE_META[form.profile].shortLabel,
      title: form.title.trim(),
      status: form.status,
      notes: form.notes.trim(),
      automation_note: form.automation_note.trim(),
      clickup_url: form.clickup_url.trim(),
      asset_url: form.asset_url.trim(),
    };
    if (editingId) {
      await supabase
        .from('editorial_calendar_posts')
        .update(payload)
        .eq('id', editingId);
    } else {
      await supabase.from('editorial_calendar_posts').insert(payload);
    }
    setSaving(false);
    setShowForm(false);
    setEditingId(null);
    onRefresh();
  };

  const handleQuickStatus = async (item: EditorialCalendarPost, nextStatus: CalendarPostStatus) => {
    setBusyId(item.id);
    await supabase
      .from('editorial_calendar_posts')
      .update({ status: nextStatus })
      .eq('id', item.id);
    setBusyId(null);
    onRefresh();
  };

  const handleDelete = async (item: EditorialCalendarPost) => {
    if (!window.confirm(`Remover "${item.title}" do calendário?`)) return;
    setBusyId(item.id);
    await supabase.from('editorial_calendar_posts').delete().eq('id', item.id);
    setBusyId(null);
    onRefresh();
  };

  return (
    <LaceCard accent="wax" className="p-4 sm:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-dashed border-[#D8CEB9] pb-3.5">
        <div>
          <span className="font-hand text-xl text-[#4A6D38] leading-none">
            Visão geral · {client.name} ({client.handle} + @segueadi.daily)
          </span>
          <h1 className="font-editorial text-2xl sm:text-3xl text-[#1E2817] leading-tight mt-0.5">
            Calendário editorial
          </h1>
          <p className="text-xs text-[#55614A] mt-1">
            Vermelho para <strong className="text-[#8B181D]">@segueadi</strong>, amarelo para{' '}
            <strong className="text-[#8A5D00]">@segueadi.daily</strong>, bicolor para{' '}
            <strong className="text-[#6B2D11]">Collab</strong> e verde para{' '}
            <strong className="text-[#263D1A]">YouTube</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center rounded-xl bg-[#F4EFE2] border border-[#DDD4BF] p-0.5">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Mês anterior"
              className="p-1.5 rounded-lg text-[#263D1A] hover:bg-white cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2.5 font-typewriter text-[11px] uppercase tracking-wider font-bold text-[#263D1A]">
              {MONTH_NAMES_PT[viewMonth]} · {viewYear}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Próximo mês"
              className="p-1.5 rounded-lg text-[#263D1A] hover:bg-white cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={() => openCreateForm()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#C5F04A]" />
              <span className="hidden sm:inline">Novo post</span>
            </button>
          )}
        </div>
      </div>

      {/* Color Legend + Rhythm Bar */}
      <div className="grid sm:grid-cols-2 gap-2.5">
        <div className="rounded-xl bg-[#FBF4F4] border border-[#ECCACA] px-3.5 py-2.5 flex items-start gap-2.5">
          <span
            className="w-3 h-3 rounded-full shrink-0 mt-1"
            style={PROFILE_META.segueadi.dotStyle}
          />
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#8B181D]">@segueadi · Principal</p>
            <p className="text-[11px] text-[#6B4A4B] leading-snug">
              {PROFILE_META.segueadi.rhythmHint}
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-[#FFFBEF] border border-[#ECD689] px-3.5 py-2.5 flex items-start gap-2.5">
          <span
            className="w-3 h-3 rounded-full shrink-0 mt-1"
            style={PROFILE_META.daily.dotStyle}
          />
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#7A5200]">@segueadi.daily · Diário</p>
            <p className="text-[11px] text-[#6E5C2C] leading-snug">
              {PROFILE_META.daily.rhythmHint}
            </p>
          </div>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(
          [
            ['all', `Todos (${profileCounts.all})`],
            ['segueadi', `@segueadi (${profileCounts.segueadi})`],
            ['daily', `@segueadi.daily (${profileCounts.daily})`],
            ['collab', `Collab (${profileCounts.collab})`],
            ['youtube', `YouTube (${profileCounts.youtube})`],
          ] as const
        ).map(([key, label]) => {
          const active = profileFilter === key;
          const activeStyle =
            key === 'all'
              ? 'bg-[#263D1A] text-[#FAF6EC] border-[#263D1A]'
              : PROFILE_META[key].filterActiveClass;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setProfileFilter(key)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold transition-all cursor-pointer ${
                active
                  ? activeStyle
                  : 'bg-[#FAF6EC] border-[#DDD4BF] text-[#4E5A45] hover:bg-white'
              }`}
            >
              {key !== 'all' && !active && (
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={PROFILE_META[key].dotStyle}
                />
              )}
              {label}
            </button>
          );
        })}

        {selectedDate && (
          <button
            type="button"
            onClick={() => setSelectedDate(null)}
            className="ml-auto inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#EFEAD9] hover:bg-[#E4DCC6] text-[#263D1A] text-[11px] font-semibold cursor-pointer"
          >
            <X className="w-3 h-3" />
            Dia {formatDayHeading(selectedDate)} · Mostrar mês inteiro
          </button>
        )}
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="font-typewriter text-[10px] uppercase tracking-wider font-bold text-[#5C6851] mr-1">
          Status:
        </span>
        <button
          type="button"
          onClick={() => setStatusFilter('all')}
          className={`px-2.5 py-1 rounded-lg border text-[10.5px] font-semibold transition-all cursor-pointer ${
            statusFilter === 'all'
              ? 'bg-[#263D1A] text-[#C5F04A] border-[#263D1A]'
              : 'bg-[#FAF6EC] border-[#DDD4BF] text-[#4E5A45] hover:bg-white'
          }`}
        >
          Todos
        </button>
        {(Object.keys(STATUS_META) as CalendarPostStatus[]).map((stKey) => {
          const cnt = statusCounts[stKey] || 0;
          if (cnt === 0 && statusFilter !== stKey) return null;
          const active = statusFilter === stKey;
          return (
            <button
              key={stKey}
              type="button"
              onClick={() => setStatusFilter(active ? 'all' : stKey)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10.5px] font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-[#263D1A] text-[#FAF6EC] border-[#263D1A]'
                  : `${STATUS_META[stKey].className} hover:opacity-90`
              }`}
            >
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: STATUS_META[stKey].dotColor }}
              />
              {STATUS_META[stKey].label} ({cnt})
            </button>
          );
        })}
      </div>

      {/* Admin Add / Edit Form */}
      {showForm && isAdmin && (
        <form
          onSubmit={handleSaveForm}
          className="rounded-2xl bg-[#FAF6EC] border border-[#C9C0AA] p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-lg text-[#1E2817]">
              {editingId ? 'Editar item do calendário' : 'Novo item no calendário'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="p-1 rounded-lg text-[#55614A] hover:bg-[#EAE3D2] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid sm:grid-cols-3 gap-2.5">
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#4E5A45]">Data</span>
              <input
                type="date"
                required
                value={form.post_date}
                onChange={(e) => setForm((f) => ({ ...f, post_date: e.target.value }))}
                className="w-full px-2.5 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#4E5A45]">Perfil / Cor</span>
              <select
                value={form.profile}
                onChange={(e) =>
                  setForm((f) => ({ ...f, profile: e.target.value as CalendarProfile }))
                }
                className="w-full px-2.5 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs"
              >
                <option value="segueadi">Vermelho · @segueadi</option>
                <option value="daily">Amarelo · @segueadi.daily</option>
                <option value="collab">Collab · @segueadi + Daily</option>
                <option value="youtube">Verde · YouTube</option>
                <option value="marco">Marco · Reunião / Data</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#4E5A45]">Status</span>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((f) => ({ ...f, status: e.target.value as CalendarPostStatus }))
                }
                className="w-full px-2.5 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs"
              >
                {Object.entries(STATUS_META).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid sm:grid-cols-2 gap-2.5">
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#4E5A45]">Formato editorial</span>
              <input
                type="text"
                list="calendar-format-suggestions"
                value={form.format_label}
                onChange={(e) => setForm((f) => ({ ...f, format_label: e.target.value }))}
                placeholder="Ex: Substack no Escritório, Mapa Mental..."
                className="w-full px-2.5 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs"
              />
              <datalist id="calendar-format-suggestions">
                {FORMAT_SUGGESTIONS.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#4E5A45]">Título do conteúdo</span>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Ex: C5 Carrossel Seita (Cross Y3)"
                className="w-full px-2.5 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs"
              />
            </label>
          </div>

          <div className="grid sm:grid-cols-2 gap-2.5">
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#4E5A45]">
                Observações / Próximo passo
              </span>
              <input
                type="text"
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                placeholder="Ex: Mandar para o Lopes editar"
                className="w-full px-2.5 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#4E5A45]">
                Alerta de QA / Automação (opcional)
              </span>
              <input
                type="text"
                value={form.automation_note}
                onChange={(e) => setForm((f) => ({ ...f, automation_note: e.target.value }))}
                placeholder="Ex: ManyChat SEITA -> link Y3 · Trocar thumb Slide 10"
                className="w-full px-2.5 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs"
              />
            </label>
          </div>

          <div className="grid sm:grid-cols-2 gap-2.5">
            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#4E5A45]">Link ClickUp</span>
              <input
                type="url"
                value={form.clickup_url}
                onChange={(e) => setForm((f) => ({ ...f, clickup_url: e.target.value }))}
                placeholder="https://app.clickup.com/t/..."
                className="w-full px-2.5 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-semibold text-[#4E5A45]">
                Link Drive ou Docs
              </span>
              <input
                type="url"
                value={form.asset_url}
                onChange={(e) => setForm((f) => ({ ...f, asset_url: e.target.value }))}
                placeholder="https://drive.google.com/..."
                className="w-full px-2.5 py-2 rounded-xl bg-white border border-[#D4CBB6] text-xs"
              />
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-3 py-1.5 rounded-xl text-xs text-[#55614A] hover:bg-[#ECE5D4] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#263D1A] text-[#FAF6EC] text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              <Check className="w-3.5 h-3.5 text-[#C5F04A]" />
              {saving ? 'Salvando...' : editingId ? 'Salvar alterações' : 'Adicionar ao calendário'}
            </button>
          </div>
        </form>
      )}

      {/* Visual Monthly Grid */}
      <div className="rounded-2xl stitched-inner p-3 sm:p-4 space-y-2.5">
        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {WEEKDAYS_SHORT.map((wd, idx) => {
            const isDiandra =
              client.slug === 'diandra-santos' ||
              (client.handle || '').toLowerCase().includes('segueadi');
            const fixedFormats = isDiandra
              ? (DIANDRA_WEEKDAY_FORMATS[idx] || []).filter((f) => {
                  if (profileFilter === 'all') return true;
                  if (profileFilter === 'segueadi') return f.profile === 'segueadi' || f.profile === 'collab';
                  if (profileFilter === 'daily') return f.profile === 'daily' || f.profile === 'collab';
                  if (profileFilter === 'collab') return f.profile === 'collab';
                  return false;
                })
              : [];

            return (
              <div
                key={wd}
                className="rounded-xl bg-[#EAF4E2] border border-[#BED8A8] px-1.5 py-2 sm:px-2 sm:py-2.5 flex flex-col justify-start gap-1.5 min-h-[44px] sm:min-h-[86px]"
              >
                <div className="text-center border-b border-[#CBE1B8] pb-1">
                  <span className="hidden sm:inline font-typewriter text-[11px] uppercase tracking-wider font-extrabold text-[#1E4B15]">
                    {wd}
                  </span>
                  <span className="sm:hidden font-typewriter text-[10px] font-extrabold text-[#1E4B15]">
                    {WEEKDAYS_SINGLE[idx]}
                  </span>
                </div>

                {fixedFormats.length > 0 && (
                  <div className="hidden sm:flex flex-col gap-1.5">
                    {fixedFormats.map((fmt) => (
                      <div
                        key={`${idx}-${fmt.profile}-${fmt.label}`}
                        className="flex items-start gap-1.5 text-left"
                        title={`${PROFILE_META[fmt.profile].label} · ${fmt.label}`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 mt-0.5 ring-1 ring-black/15"
                          style={PROFILE_META[fmt.profile].dotStyle}
                        />
                        <span className="text-[12px] lg:text-[13px] font-bold leading-[1.2] text-[#1B5E14] break-words">
                          {fmt.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {calendarCells.map((day, idx) => {
            if (!day) return <div key={`empty-${idx}`} className="min-h-[54px] sm:min-h-[82px]" />;
            const iso = `${viewYear}-${pad2(viewMonth + 1)}-${pad2(day)}`;
            const dayItems = postsByDate.get(iso) ?? [];
            const isSelected = selectedDate === iso;
            const isToday = iso === getLocalTodayIso();
            const hasWarning = dayItems.some((i) => i.automation_note.trim().length > 0);

            return (
              <button
                key={iso}
                type="button"
                onClick={() => setSelectedDate(isSelected ? null : iso)}
                className={`min-h-[58px] sm:min-h-[112px] rounded-xl p-1 sm:p-1.5 text-left flex flex-col justify-start transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-white border-[#263D1A] ring-2 ring-[#263D1A]/20 shadow-xs'
                    : dayItems.length > 0
                      ? 'bg-white/90 border-[#DDD4BF] hover:border-[#A4B05B] hover:bg-white'
                      : 'bg-[#FAF6EC]/45 border-transparent hover:border-[#E2DAC7]'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span
                    className={`text-[11px] font-semibold leading-none px-1.5 py-0.5 rounded-md ${
                      isToday
                        ? 'bg-[#263D1A] text-[#C5F04A]'
                        : dayItems.length > 0
                          ? 'text-[#1E2817]'
                          : 'text-[#8B9382]'
                    }`}
                  >
                    {day}
                  </span>
                  {hasWarning && (
                    <span
                      title="Tem observação de automação ou revisão"
                      className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"
                    />
                  )}
                </div>

                {/* Desktop: full readable multi-line pills with code + status dot */}
                <div className="hidden sm:flex flex-col gap-1 w-full">
                  {dayItems.slice(0, 4).map((item) => {
                    const { code, name } = splitCellCodeAndTitle(item);
                    const stDot = (STATUS_META[item.status] || STATUS_META.planejado).dotColor;
                    return (
                      <div
                        key={item.id}
                        title={`${PROFILE_META[item.profile].label} · ${item.format_label} · ${STATUS_META[item.status]?.label || item.status}: ${item.title}`}
                        className={`w-full rounded-md px-1.5 py-1 text-[10px] leading-[1.2] shadow-2xs ${
                          PROFILE_META[item.profile].cellPillClass
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          {code ? (
                            <span className="font-typewriter text-[9px] font-bold tracking-tight opacity-95">
                              {code}
                            </span>
                          ) : (
                            <span className="text-[8.5px] font-bold uppercase tracking-tight opacity-85">
                              {PROFILE_META[item.profile].shortLabel}
                            </span>
                          )}
                          <span
                            className="w-1.5 h-1.5 rounded-full shrink-0 ring-1 ring-black/25"
                            style={{ backgroundColor: stDot }}
                            title={STATUS_META[item.status]?.label || item.status}
                          />
                        </div>
                        <span className="block font-semibold whitespace-normal break-words line-clamp-2 mt-0.5">
                          {name}
                        </span>
                      </div>
                    );
                  })}
                  {dayItems.length > 4 && (
                    <span className="text-[9.5px] text-[#55614A] font-semibold px-0.5">
                      +{dayItems.length - 4}
                    </span>
                  )}
                </div>

                {/* Mobile: color dots */}
                <div className="flex sm:hidden flex-wrap items-center gap-1 mt-1">
                  {dayItems.map((item) => (
                    <span
                      key={item.id}
                      className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/10"
                      style={PROFILE_META[item.profile].dotStyle}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        <div className="pt-2 border-t border-[#E1D8C5] flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-[#5C6851]">
          <div className="flex flex-wrap items-center gap-3">
            {(['segueadi', 'daily', 'collab', 'youtube'] as CalendarProfile[]).map((p) => (
              <span key={p} className="inline-flex items-center gap-1.5 font-medium">
                <span
                  className="w-2.5 h-2.5 rounded-full inline-block"
                  style={PROFILE_META[p].dotStyle}
                />
                {PROFILE_META[p].shortLabel}
              </span>
            ))}
            <span className="inline-flex items-center gap-1 font-medium">
              <img src={costelaSvg} alt="" className="w-3 h-3 object-contain" />
              Marco
            </span>
          </div>
          <span className="font-typewriter text-[10px]">
            Clique em qualquer dia para filtrar
          </span>
        </div>
      </div>

      {/* Chronological Detail Feed */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="font-typewriter text-[11px] uppercase tracking-widest text-[#4A6D38] font-bold flex items-center gap-1.5">
            <CalendarIcon className="w-3.5 h-3.5" />
            {selectedDate
              ? `Programação de ${formatDayHeading(selectedDate)}`
              : `Previsibilidade de ${MONTH_NAMES_PT[viewMonth]} (${visibleListPosts.length})`}
          </p>
          {isAdmin && selectedDate && (
            <button
              type="button"
              onClick={() => openCreateForm(selectedDate)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#263D1A] hover:underline cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              Adicionar neste dia
            </button>
          )}
        </div>

        {groupedByDate.length === 0 ? (
          <div className="rounded-xl bg-[#FAF6EC]/80 border border-dashed border-[#D8CEB9] p-5 text-center space-y-2">
            <p className="text-xs text-[#55614A]">
              {selectedDate
                ? 'Nenhum conteúdo agendado para esta data com o filtro atual.'
                : 'Nenhum conteúdo cadastrado para este mês ainda.'}
            </p>
            {selectedDate && (
              <button
                type="button"
                onClick={() => setSelectedDate(null)}
                className="px-3 py-1.5 rounded-lg bg-[#EFEAD9] hover:bg-[#E4DCC6] text-[#263D1A] text-[11px] font-semibold cursor-pointer"
              >
                Ver todo o mês
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {groupedByDate.map((group) => (
              <div key={group.date} className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="font-typewriter text-[11px] font-bold text-[#263D1A] bg-[#E6ECD4] px-2.5 py-0.5 rounded-md">
                    {formatDayHeading(group.date)}
                  </span>
                  <span className="h-px flex-1 bg-[#E5DEC9]" />
                </div>

                <div className="space-y-2">
                  {group.items.map((item) => {
                    const pMeta = PROFILE_META[item.profile];
                    const sMeta = STATUS_META[item.status] || STATUS_META.planejado;
                    const matchedScript = findMatchingScript(item, scripts);
                    const effectiveDocUrl =
                      item.asset_url?.trim() || matchedScript?.docs_url?.trim() || '';
                    const extraDesignUrl =
                      matchedScript?.design_url?.trim() &&
                      matchedScript.design_url.trim() !== effectiveDocUrl
                        ? matchedScript.design_url.trim()
                        : '';
                    return (
                      <div
                        key={item.id}
                        className="relative overflow-hidden rounded-xl bg-white/95 border border-[#DDD4BF] pl-3.5 pr-3.5 py-3 shadow-2xs"
                      >
                        <div
                          className={`absolute left-0 top-0 bottom-0 w-1.5 ${pMeta.barClass}`}
                        />

                        <div className="flex flex-wrap items-start justify-between gap-2 pl-1">
                          <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10.5px] font-bold ${pMeta.pillClass}`}
                              >
                                <span
                                  className="w-1.5 h-1.5 rounded-full"
                                  style={pMeta.dotStyle}
                                />
                                {pMeta.label}
                              </span>

                              <span className="px-2 py-0.5 rounded-full bg-[#F4EFE2] border border-[#E2D9C5] text-[10.5px] font-semibold text-[#3C4A32]">
                                {item.format_label}
                              </span>

                              {isAdmin ? (
                                <select
                                  disabled={busyId === item.id}
                                  value={item.status}
                                  onChange={(e) =>
                                    void handleQuickStatus(
                                      item,
                                      e.target.value as CalendarPostStatus
                                    )
                                  }
                                  className={`px-2 py-0.5 rounded-full border text-[10.5px] font-semibold cursor-pointer ${sMeta.className}`}
                                >
                                  {Object.entries(STATUS_META).map(([k, v]) => (
                                    <option key={k} value={k}>
                                      {v.label}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <span
                                  className={`px-2 py-0.5 rounded-full border text-[10.5px] font-semibold ${sMeta.className}`}
                                >
                                  {sMeta.label}
                                </span>
                              )}
                            </div>

                            {matchedScript && onOpenScript ? (
                              <button
                                type="button"
                                onClick={() => onOpenScript(matchedScript)}
                                className="text-left text-sm font-semibold text-[#1E2817] hover:text-[#4A6D38] hover:underline leading-snug cursor-pointer"
                              >
                                {item.title}
                              </button>
                            ) : (
                              <h3 className="text-sm font-semibold text-[#1E2817] leading-snug">
                                {item.title}
                              </h3>
                            )}

                            {item.notes && (
                              <p className="text-xs text-[#4F5B46] leading-relaxed">
                                {item.notes}
                              </p>
                            )}

                            {item.automation_note && (
                              <div className="inline-flex items-start gap-1.5 rounded-lg bg-[#FFF8E6] border border-[#ECCD7B] px-2.5 py-1.5 text-[11px] text-[#7A4E00] leading-snug">
                                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#B46900]" />
                                <span>{item.automation_note}</span>
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            {matchedScript && onOpenScript && (
                              <button
                                type="button"
                                onClick={() => onOpenScript(matchedScript)}
                                title={`Abrir ${matchedScript.code} em Roteiros`}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-[11px] font-semibold cursor-pointer"
                              >
                                <FileText className="w-3.5 h-3.5 text-[#C5F04A]" />
                                <span>Ver roteiro</span>
                              </button>
                            )}
                            {effectiveDocUrl && (
                              <a
                                href={effectiveDocUrl}
                                target="_blank"
                                rel="noreferrer"
                                title="Abrir Google Docs ou pasta do Drive"
                                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#F4EFE2] hover:bg-[#E7E0CC] text-[#263D1A] text-[11px] font-semibold"
                              >
                                <FolderOpen className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">
                                  {effectiveDocUrl.includes('docs.google.com') ? 'Docs' : 'Material'}
                                </span>
                              </a>
                            )}
                            {extraDesignUrl && (
                              <a
                                href={extraDesignUrl}
                                target="_blank"
                                rel="noreferrer"
                                title="Abrir pasta de design"
                                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#FBEAEA] hover:bg-[#F5D6D7] text-[#8B181D] text-[11px] font-semibold"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Design</span>
                              </a>
                            )}
                            {item.clickup_url && (
                              <a
                                href={item.clickup_url}
                                target="_blank"
                                rel="noreferrer"
                                title="Abrir tarefa no ClickUp"
                                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-[#EFEAF8] hover:bg-[#E2D8F4] text-[#4C2B85] text-[11px] font-semibold"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">ClickUp</span>
                              </a>
                            )}
                            {isAdmin && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => openEditForm(item)}
                                  title="Editar"
                                  className="p-1.5 rounded-lg text-[#4A6D38] hover:bg-[#E9EDD8] cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={busyId === item.id}
                                  onClick={() => void handleDelete(item)}
                                  title="Remover"
                                  className="p-1.5 rounded-lg text-[#9E1F24] hover:bg-[#FDECEC] cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </LaceCard>
  );
};
