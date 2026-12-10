import React, { useMemo, useState } from 'react';
import {
  Bell,
  Check,
  CheckCheck,
  ExternalLink,
  FileText,
  Pencil,
  Sparkles,
} from 'lucide-react';
import type { Client, NotificationItem, NotificationSource } from '../types';
import { supabase } from '../lib/supabase';
import {
  LaceCard,
  BrandCalendar,
  parseMilestonesFromNote,
  type MilestoneItem,
} from './StationeryUI';

interface NotificationsSectionProps {
  client: Client;
  isAdmin: boolean;
  notifications: NotificationItem[];
  onRefresh: () => void;
  onClientUpdated?: (updated: Client) => void;
  onOpenScript?: (scriptId: number | null) => void;
}

const DIANDRA_FALLBACK_MILESTONES: MilestoneItem[] = [
  {
    dateLabel: '10/12 (10h BR)',
    dayNum: 10,
    title: 'Reunião Casa Vorus: Novo Posicionamento',
    symbol: 'costela',
  },
];

const SOURCE_META: Record<
  NotificationSource,
  { label: string; dotClass: string }
> = {
  google_docs: {
    label: 'Docs',
    dotClass: 'bg-sky-600',
  },
  olhar_do_criador: {
    label: 'Olhar',
    dotClass: 'bg-[#4A6D38]',
  },
  clickup: {
    label: 'ClickUp',
    dotClass: 'bg-purple-600',
  },
  sistema: {
    label: 'Novo',
    dotClass: 'bg-[#9E1F24]',
  },
};

function formatDatePt(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const NotificationsSection: React.FC<NotificationsSectionProps> = ({
  client,
  isAdmin,
  notifications,
  onRefresh,
  onClientUpdated,
  onOpenScript,
}) => {
  const isDiandra = client.slug === 'diandra-santos';

  const [filter, setFilter] = useState<'unread' | 'all' | 'google_docs' | 'olhar_do_criador'>('unread');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  const [editingCalendar, setEditingCalendar] = useState(false);
  const [calendarDraft, setCalendarDraft] = useState(client.welcome_note || '');
  const [savingCalendar, setSavingCalendar] = useState(false);

  const calendarMilestones = useMemo(() => {
    const parsed = parseMilestonesFromNote(client.welcome_note || '');
    if (parsed.milestones.length > 0) return parsed.milestones;
    return isDiandra ? DIANDRA_FALLBACK_MILESTONES : [];
  }, [client.welcome_note, isDiandra]);

  const handleSaveCalendar = async () => {
    setSavingCalendar(true);
    const { data, error } = await supabase
      .from('clients')
      .update({ welcome_note: calendarDraft })
      .eq('id', client.id)
      .select('*')
      .single();
    setSavingCalendar(false);
    if (!error && data) {
      onClientUpdated?.(data as Client);
      setEditingCalendar(false);
    }
  };

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.is_read).length,
    [notifications]
  );

  const filtered = useMemo(() => {
    if (filter === 'unread') return notifications.filter((n) => !n.is_read);
    if (filter === 'google_docs') return notifications.filter((n) => n.source === 'google_docs');
    if (filter === 'olhar_do_criador') {
      return notifications.filter((n) => n.source === 'olhar_do_criador');
    }
    return notifications;
  }, [notifications, filter]);

  const handleToggleRead = async (item: NotificationItem) => {
    setBusyId(item.id);
    await supabase
      .from('notifications')
      .update({ is_read: !item.is_read })
      .eq('id', item.id);
    setBusyId(null);
    onRefresh();
  };

  const handleMarkAllRead = async () => {
    if (unreadCount === 0) return;
    setMarkingAll(true);
    await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('client_id', client.id)
      .eq('is_read', false);
    setMarkingAll(false);
    onRefresh();
  };

  return (
    <div className="space-y-5 max-w-[840px] mx-auto">
      {/* Calendário (Diandra's general top view with Lorena's brand symbols) */}
      {isDiandra && (
        <LaceCard accent="wax" className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#D8CEB9] pb-3">
            <div>
              <span className="font-hand text-xl text-[#4A6D38] leading-none">
                Visão geral · {client.name} ({client.handle})
              </span>
              <h1 className="font-editorial text-2xl sm:text-3xl text-[#1E2817] leading-tight">
                Calendário
              </h1>
            </div>
            {isAdmin && !editingCalendar && (
              <button
                type="button"
                onClick={() => {
                  setCalendarDraft(client.welcome_note || '');
                  setEditingCalendar(true);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#ECEFD9] hover:bg-[#DFE6C3] text-[#263D1A] text-xs font-semibold cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                Editar datas
              </button>
            )}
          </div>

          {editingCalendar && isAdmin ? (
            <div className="space-y-3">
              <p className="text-xs text-[#55614A]">
                Adicione 1 data por linha no formato{' '}
                <code className="font-mono bg-[#EFEAD9] px-1.5 py-0.5 rounded">
                  • 10/12 (10h BR) | Reunião Casa Vorus: Novo Posicionamento
                </code>
                . Cada data ganha automaticamente um dos seus símbolos no calendário.
              </p>
              <textarea
                rows={5}
                value={calendarDraft}
                onChange={(e) => setCalendarDraft(e.target.value)}
                className="w-full p-3 rounded-xl bg-white border border-[#D4CBB6] text-xs sm:text-sm font-mono leading-relaxed focus:outline-none focus:border-[#4A6D38]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingCalendar(false)}
                  className="px-3 py-1.5 rounded-lg text-xs text-[#55614A] hover:bg-[#ECE5D4] cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={savingCalendar}
                  onClick={() => void handleSaveCalendar()}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#263D1A] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5 text-[#C5F04A]" />
                  {savingCalendar ? 'Salvando...' : 'Salvar calendário'}
                </button>
              </div>
            </div>
          ) : (
            <BrandCalendar
              milestones={calendarMilestones}
              sectionTitle="Datas do mês"
              legendLabel="Datas no calendário"
              footerNote="As datas dos posts programados também vão aparecer aqui no calendário assim que o cronograma de publicação for fechado."
            />
          )}
        </LaceCard>
      )}

      {/* Minimalist Notifications Feed */}
      <LaceCard compact className="px-5 py-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-editorial text-2xl text-[#1E2817] leading-tight">
              Notificações
            </h2>
            <p className="text-xs text-[#55614A] mt-0.5">
              Apenas atualizações e comentários deste espaço privado, sincronizados com o Docs.
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              disabled={markingAll}
              onClick={() => void handleMarkAllRead()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] disabled:opacity-60 text-[#FAF6EC] text-xs font-semibold cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5 text-[#C5F04A]" />
              {markingAll ? 'Limpando...' : 'Limpar não lidas'}
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-dashed border-[#E2DAC7]">
          {(
            [
              ['unread', `Novas (${unreadCount})`],
              ['all', `Histórico (${notifications.length})`],
              ['olhar_do_criador', 'Olhar'],
              ['google_docs', 'Docs'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                filter === key
                  ? 'bg-[#263D1A] text-[#FAF6EC]'
                  : 'bg-[#FAF6EC] border border-[#DDD4BF] text-[#4E5A45] hover:bg-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </LaceCard>

      {filtered.length === 0 ? (
        <LaceCard compact className="px-6 py-7 text-center space-y-2 max-w-md mx-auto">
          <div className="w-9 h-9 rounded-full bg-[#E9EDD8] flex items-center justify-center mx-auto">
            {filter === 'unread' ? (
              <Sparkles className="w-4 h-4 text-[#4A6D38]" />
            ) : (
              <Bell className="w-4 h-4 text-[#4A6D38]" />
            )}
          </div>
          <p className="font-editorial text-xl text-[#1E2817]">
            {filter === 'unread' ? 'Tudo em dia' : 'Sem registros aqui'}
          </p>
          <p className="text-xs text-[#55614A]">
            {filter === 'unread'
              ? 'Nenhuma atualização nova por enquanto.'
              : 'Quando houver novos comentários ou conteúdos, eles aparecem aqui.'}
          </p>
          {filter === 'unread' && notifications.length > 0 && (
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="mt-1 px-3 py-1.5 rounded-lg bg-[#EFEAD9] hover:bg-[#E4DCC6] text-[#263D1A] text-[11px] font-semibold cursor-pointer"
            >
              Ver histórico ({notifications.length})
            </button>
          )}
        </LaceCard>
      ) : (
        <LaceCard compact className="overflow-hidden p-0">
          <ul className="divide-y divide-dashed divide-[#E2DAC7]">
            {filtered.map((item) => {
              const src = SOURCE_META[item.source] || SOURCE_META.sistema;
              return (
                <li
                  key={item.id}
                  className={`px-4 sm:px-5 py-3.5 transition-colors hover:bg-[#FAF6EC]/70 ${
                    item.is_read ? 'opacity-70' : 'bg-white/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#55614A]">
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            item.is_read ? 'bg-[#C8C2B0]' : src.dotClass
                          }`}
                        />
                        <span className="font-semibold text-[#1E2817]">
                          {item.author_name || 'Equipe'}
                        </span>
                        <span className="text-[#8B9382]">·</span>
                        <span className="font-typewriter text-[10px] uppercase tracking-wider text-[#4A6D38]">
                          {src.label}
                        </span>
                        {item.script_code && (
                          <>
                            <span className="text-[#8B9382]">·</span>
                            <span className="font-mono text-[10.5px] font-semibold text-[#263D1A]">
                              {item.script_code}
                            </span>
                          </>
                        )}
                        <span className="text-[#8B9382] ml-auto sm:ml-0">
                          {formatDatePt(item.created_at)}
                        </span>
                      </div>

                      <p className="text-xs sm:text-[13px] text-[#1E2817] leading-snug">
                        {item.message}
                      </p>

                      {item.quote_text && (
                        <p className="text-[11px] text-[#6B7664] italic truncate">
                          "{item.quote_text}"
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0 pt-0.5">
                      {item.script_id && onOpenScript && (
                        <button
                          type="button"
                          onClick={() => onOpenScript(item.script_id)}
                          title="Ver conteúdo"
                          className="p-1.5 rounded-lg text-[#4A6D38] hover:bg-[#E9EDD8] cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {item.docs_url && (
                        <a
                          href={item.docs_url}
                          target="_blank"
                          rel="noreferrer"
                          title="Abrir no Docs"
                          className="p-1.5 rounded-lg text-[#4A6D38] hover:bg-[#E9EDD8]"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => void handleToggleRead(item)}
                        title={item.is_read ? 'Marcar como nova' : 'Marcar como lida'}
                        className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                          item.is_read
                            ? 'text-[#9DA595] hover:text-[#263D1A] hover:bg-[#EFEAD9]'
                            : 'text-[#263D1A] bg-[#E6EAD2] hover:bg-[#D5DFB4]'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </LaceCard>
      )}
    </div>
  );
};
