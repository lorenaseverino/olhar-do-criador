import React, { useMemo, useState } from 'react';
import {
  Bell,
  Check,
  CheckCheck,
  ExternalLink,
  FileText,
  MessageSquare,
  Sparkles,
  Cloud,
} from 'lucide-react';
import type { Client, NotificationItem, NotificationSource } from '../types';
import { supabase } from '../lib/supabase';
import { LaceCard } from './StationeryUI';

interface NotificationsSectionProps {
  client: Client;
  notifications: NotificationItem[];
  onRefresh: () => void;
  onOpenScript?: (scriptId: number | null) => void;
}

const SOURCE_META: Record<
  NotificationSource,
  { label: string; badgeClass: string }
> = {
  google_docs: {
    label: 'Google Docs',
    badgeClass: 'bg-sky-100 text-sky-900 border border-sky-200',
  },
  olhar_do_criador: {
    label: 'Olhar do Criador',
    badgeClass: 'bg-[#E6EAD2] text-[#263D1A] border border-[#C5D29E]',
  },
  clickup: {
    label: 'ClickUp',
    badgeClass: 'bg-purple-100 text-purple-900 border border-purple-200',
  },
  sistema: {
    label: 'Novo conteúdo',
    badgeClass: 'bg-amber-100 text-amber-900 border border-amber-200',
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
  notifications,
  onRefresh,
  onOpenScript,
}) => {
  const [filter, setFilter] = useState<'unread' | 'all' | 'google_docs' | 'olhar_do_criador'>('unread');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.is_read).length,
    [notifications]
  );

  const docsCount = useMemo(
    () => notifications.filter((n) => n.source === 'google_docs').length,
    [notifications]
  );

  const olharCount = useMemo(
    () => notifications.filter((n) => n.source === 'olhar_do_criador').length,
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
    <div className="space-y-6 max-w-[860px] mx-auto">
      <LaceCard compact className="px-5 py-4 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-hand text-xl text-[#4A6D38] leading-none">
              Conversa unificada entre Docs e plataforma
            </span>
            <h1 className="font-editorial text-3xl text-[#1E2817] leading-tight">
              Notificações & Comentários
            </h1>
            <p className="text-xs text-[#55614A] mt-0.5">
              Tudo que é comentado no Google Docs e no Olhar do Criador aparece aqui em um só lugar, com atualização diária automática.
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              disabled={markingAll}
              onClick={() => void handleMarkAllRead()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] disabled:opacity-60 text-[#FAF6EC] text-xs font-semibold cursor-pointer"
            >
              <CheckCheck className="w-4 h-4 text-[#C5F04A]" />
              {markingAll ? 'Marcando...' : `Marcar todas como lidas (${unreadCount})`}
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-dashed border-[#D8CEB9]">
          {(
            [
              ['unread', `Não lidas (${unreadCount})`],
              ['all', `Todas (${notifications.length})`],
              ['google_docs', `Google Docs (${docsCount})`],
              ['olhar_do_criador', `Olhar do Criador (${olharCount})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                filter === key
                  ? 'bg-[#263D1A] text-[#FAF6EC] shadow-xs'
                  : 'bg-[#FAF6EC]/90 border border-[#D5CBB5] text-[#3F4A36] hover:bg-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </LaceCard>

      {filtered.length === 0 ? (
        <LaceCard compact className="p-10 text-center space-y-2.5 max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-[#E6EAD2] flex items-center justify-center mx-auto">
            {filter === 'unread' ? (
              <Sparkles className="w-5 h-5 text-[#4A6D38]" />
            ) : (
              <Bell className="w-5 h-5 text-[#4A6D38]" />
            )}
          </div>
          <h3 className="font-editorial text-2xl text-[#1E2817]">
            {filter === 'unread'
              ? 'Tudo em dia por aqui!'
              : 'Nenhuma notificação neste filtro'}
          </h3>
          <p className="text-xs text-[#55614A] leading-relaxed">
            {filter === 'unread'
              ? 'Você já leu todos os comentários recentes do Google Docs e do Olhar do Criador.'
              : 'Troque o filtro acima para ver todo o histórico de comentários.'}
          </p>
          {filter === 'unread' && notifications.length > 0 && (
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="mt-2 px-4 py-2 rounded-xl bg-[#ECE6D5] hover:bg-[#E1D9C3] text-[#263D1A] text-xs font-semibold cursor-pointer"
            >
              Ver todas ({notifications.length})
            </button>
          )}
        </LaceCard>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const src = SOURCE_META[item.source] || SOURCE_META.sistema;
            return (
              <LaceCard
                key={item.id}
                compact
                className={`p-4 sm:p-5 transition-all ${
                  item.is_read ? 'opacity-80' : 'ring-1 ring-[#9E1F24]/25'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {!item.is_read && (
                        <span className="w-2 h-2 rounded-full bg-[#9E1F24] shrink-0" />
                      )}
                      <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${src.badgeClass}`}>
                        {src.label}
                      </span>
                      {item.script_code && (
                        <span className="px-2 py-0.5 rounded bg-[#263D1A] text-[#FAF6EC] font-typewriter text-[10.5px] font-bold">
                          {item.script_code}
                        </span>
                      )}
                      <span className="text-xs font-semibold text-[#1E2817]">
                        {item.author_name || 'Equipe'}
                      </span>
                      <span className="text-[11px] text-[#6B7664]">
                        · {formatDatePt(item.created_at)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {item.source === 'olhar_do_criador' && (
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            item.synced_to_docs
                              ? 'bg-[#EEF4DC] text-[#263D1A]'
                              : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}
                        >
                          <Cloud className="w-3 h-3" />
                          {item.synced_to_docs ? 'No Docs' : 'Na fila do Docs'}
                        </span>
                      )}
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => void handleToggleRead(item)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer border transition-colors ${
                          item.is_read
                            ? 'bg-white text-[#55614A] border-[#D5CBB5] hover:bg-[#FAF6EC]'
                            : 'bg-[#EEF4DC] text-[#1D3014] border-[#C5D69E] hover:bg-[#DFEBBF]'
                        }`}
                      >
                        <Check className="w-3 h-3" />
                        {item.is_read ? 'Lida' : 'Marcar lida'}
                      </button>
                    </div>
                  </div>

                  {item.script_title && (
                    <p className="font-editorial text-lg text-[#1E2817] leading-snug">
                      {item.script_title}
                    </p>
                  )}

                  {item.quote_text && (
                    <blockquote className="rounded-xl bg-[#FAF6EC] border-l-3 border-[#7E9A46] px-3 py-2 text-xs text-[#4F5B46] italic">
                      "{item.quote_text}"
                    </blockquote>
                  )}

                  <div className="flex items-start gap-2 rounded-xl bg-white/95 border border-[#DED5C2] px-3.5 py-2.5">
                    <MessageSquare className="w-4 h-4 text-[#4A6D38] shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm text-[#1E2817] leading-relaxed whitespace-pre-line">
                      {item.message}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {item.script_id && onOpenScript && (
                      <button
                        type="button"
                        onClick={() => onOpenScript(item.script_id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#ECEFD9] hover:bg-[#DFE6C3] text-[#263D1A] text-xs font-semibold cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Ver roteiro na plataforma
                      </button>
                    )}
                    {item.docs_url && (
                      <a
                        href={item.docs_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold"
                      >
                        Abrir aba no Google Docs
                        <ExternalLink className="w-3.5 h-3.5 text-[#C5F04A]" />
                      </a>
                    )}
                  </div>
                </div>
              </LaceCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
