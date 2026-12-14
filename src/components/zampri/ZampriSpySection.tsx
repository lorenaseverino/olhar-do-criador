import React, { useMemo, useState } from 'react';
import {
  Check,
  Cloud,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  Globe,
  Link2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { Client } from '../../types';
import { useZampriStore } from './useZampriStore';

export type SpyChannel = 'Meta Ads' | 'Instagram' | 'YouTube' | 'TikTok' | 'Landing Page' | 'Outro';
export type SpyStatus = 'analisar' | 'modelar' | 'testado' | 'arquivado';

export interface SpyAdItem {
  id: string;
  advertiserName: string;
  adUrl: string;
  advertiserPageUrl: string;
  channel: SpyChannel;
  status: SpyStatus;
  notes: string;
  addedBy: string;
  createdAt: string;
}

const CHANNELS: SpyChannel[] = [
  'Meta Ads',
  'Instagram',
  'YouTube',
  'TikTok',
  'Landing Page',
  'Outro',
];

const STATUS_META: Record<
  SpyStatus,
  { label: string; badgeClass: string; activePillClass: string }
> = {
  analisar: {
    label: 'Analisar',
    badgeClass: 'bg-[#FFF4E8] text-[#B45309] border-[#F59B0A]/40',
    activePillClass: 'bg-[#F59B0A] text-[#000114]',
  },
  modelar: {
    label: 'Modelar',
    badgeClass: 'bg-[#FFF1EB] text-[#F5400A] border-[#F5400A]/35',
    activePillClass: 'bg-[#F5400A] text-white',
  },
  testado: {
    label: 'Testado',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    activePillClass: 'bg-emerald-600 text-white',
  },
  arquivado: {
    label: 'Arquivado',
    badgeClass: 'bg-[#F4F4F5] text-[#646464] border-[#E4E4E7]',
    activePillClass: 'bg-[#000114] text-white',
  },
};

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function getDisplayHost(raw: string): string {
  if (!raw.trim()) return '';
  try {
    const parsed = new URL(normalizeUrl(raw));
    const path = parsed.pathname.length > 28 ? `${parsed.pathname.slice(0, 28)}…` : parsed.pathname;
    return `${parsed.hostname.replace(/^www\./, '')}${path === '/' ? '' : path}`;
  } catch {
    return raw.slice(0, 48);
  }
}

function inferAdvertiserName(name: string, advertiserPageUrl: string, adUrl: string): string {
  if (name.trim()) return name.trim();
  const candidate = advertiserPageUrl.trim() || adUrl.trim();
  if (!candidate) return 'Anunciante sem nome';
  try {
    const parsed = new URL(normalizeUrl(candidate));
    const host = parsed.hostname.replace(/^www\./, '');
    const firstSegment = parsed.pathname.split('/').filter(Boolean)[0];
    if (host.includes('instagram.com') && firstSegment) {
      return `@${firstSegment.replace(/^@/, '')}`;
    }
    return host;
  } catch {
    return 'Anunciante sem nome';
  }
}

function formatDatePtBr(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
    });
  } catch {
    return '';
  }
}

interface ZampriSpySectionProps {
  client: Client;
  isAdmin: boolean;
  currentAuthorName?: string;
}

export const ZampriSpySection: React.FC<ZampriSpySectionProps> = ({
  client,
  isAdmin,
  currentAuthorName,
}) => {
  const [items, setItems, { saving, syncedCloud }] = useZampriStore<SpyAdItem[]>(
    client.id,
    'ad_spy_v1',
    []
  );

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [advertiserName, setAdvertiserName] = useState('');
  const [adUrl, setAdUrl] = useState('');
  const [advertiserPageUrl, setAdvertiserPageUrl] = useState('');
  const [channel, setChannel] = useState<SpyChannel>('Meta Ads');
  const [status, setStatus] = useState<SpyStatus>('analisar');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'todos' | SpyStatus>('todos');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setAdvertiserName('');
    setAdUrl('');
    setAdvertiserPageUrl('');
    setChannel('Meta Ads');
    setStatus('analisar');
    setNotes('');
    setFormError(null);
  };

  const openNewForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (item: SpyAdItem) => {
    setEditingId(item.id);
    setAdvertiserName(item.advertiserName);
    setAdUrl(item.adUrl);
    setAdvertiserPageUrl(item.advertiserPageUrl);
    setChannel(item.channel);
    setStatus(item.status);
    setNotes(item.notes);
    setFormError(null);
    setShowForm(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanAdUrl = normalizeUrl(adUrl);
    const cleanPageUrl = normalizeUrl(advertiserPageUrl);

    if (!cleanAdUrl && !cleanPageUrl) {
      setFormError('Informe pelo menos o link do anúncio ou o link da página do anunciante.');
      return;
    }

    const finalName = inferAdvertiserName(advertiserName, cleanPageUrl, cleanAdUrl);

    if (editingId) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                advertiserName: finalName,
                adUrl: cleanAdUrl,
                advertiserPageUrl: cleanPageUrl,
                channel,
                status,
                notes: notes.trim(),
              }
            : item
        )
      );
    } else {
      const nextItem: SpyAdItem = {
        id: `spy-${Date.now()}`,
        advertiserName: finalName,
        adUrl: cleanAdUrl,
        advertiserPageUrl: cleanPageUrl,
        channel,
        status,
        notes: notes.trim(),
        addedBy: currentAuthorName || (isAdmin ? 'Equipe Zampri' : client.name),
        createdAt: new Date().toISOString(),
      };
      setItems((prev) => [nextItem, ...prev]);
    }

    resetForm();
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    if (editingId === id) {
      resetForm();
      setShowForm(false);
    }
  };

  const handleStatusChange = (id: string, nextStatus: SpyStatus) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
    );
  };

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const stats = useMemo(() => {
    const uniqueAdvertisers = new Set(
      items.map((item) => item.advertiserName.trim().toLowerCase()).filter(Boolean)
    ).size;
    return {
      total: items.length,
      advertisers: uniqueAdvertisers,
      toModel: items.filter((i) => i.status === 'modelar').length,
      analyzing: items.filter((i) => i.status === 'analisar').length,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== 'todos' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.advertiserName.toLowerCase().includes(q) ||
        item.adUrl.toLowerCase().includes(q) ||
        item.advertiserPageUrl.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q) ||
        item.channel.toLowerCase().includes(q)
      );
    });
  }, [items, searchTerm, statusFilter]);

  const isFormVisible = showForm || items.length === 0;

  return (
    <div className="space-y-6 max-w-[760px] mx-auto pb-12">
      {/* Hero Banner */}
      <div className="rounded-2xl zampri-hero-banner text-white p-6 border border-white/15 shadow-[0_16px_38px_rgba(0,1,20,0.3)] space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F59B0A]">
              <Eye className="w-3.5 h-3.5" />
              Inteligência competitiva · Radar de mercado
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
              Spy de anúncios e anunciantes
            </h1>
            <p className="text-xs sm:text-sm text-[#D4D4D8] mt-1">
              Centralize links de anúncios e páginas de anunciantes do mercado para analisar
              ganchos, ofertas, criativos e funis em um só lugar.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/10 border border-white/15 text-[11px] font-semibold text-[#E4E4E7]">
              <Cloud className="w-3.5 h-3.5 text-[#F59B0A]" />
              {saving ? 'Salvando...' : syncedCloud ? 'Salvo na nuvem' : 'Salvo local'}
            </span>
            <button
              type="button"
              onClick={openNewForm}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F5400A] hover:bg-[#D63606] text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Novo Spy
            </button>
          </div>
        </div>

        {/* Summary KPIs inside Hero */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-white/10">
          <div className="rounded-xl bg-white/8 border border-white/10 px-3 py-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#A4A4A4]">
              Anúncios salvos
            </p>
            <p className="text-xl font-extrabold text-white mt-0.5">{stats.total}</p>
          </div>
          <div className="rounded-xl bg-white/8 border border-white/10 px-3 py-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#A4A4A4]">
              Anunciantes
            </p>
            <p className="text-xl font-extrabold text-white mt-0.5">{stats.advertisers}</p>
          </div>
          <div className="rounded-xl bg-white/8 border border-white/10 px-3 py-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#A4A4A4]">
              Para analisar
            </p>
            <p className="text-xl font-extrabold text-[#F59B0A] mt-0.5">{stats.analyzing}</p>
          </div>
          <div className="rounded-xl bg-white/8 border border-white/10 px-3 py-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#A4A4A4]">
              Para modelar
            </p>
            <p className="text-xl font-extrabold text-[#F5400A] mt-0.5">{stats.toModel}</p>
          </div>
        </div>
      </div>

      {/* Add / Edit Form */}
      {isFormVisible && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#FFF4E8] text-[#F5400A] flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-[#000114]">
                  {editingId ? 'Editar registro de Spy' : 'Adicionar anúncio para Spy'}
                </h2>
                <p className="text-[11px] text-[#646464]">
                  Cole o link do anúncio e o link da página do anunciante (Biblioteca de Anúncios,
                  Instagram ou página de vendas).
                </p>
              </div>
            </div>
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setShowForm(false);
                }}
                className="p-1.5 rounded-lg text-[#646464] hover:bg-[#F4F4F5] hover:text-[#000114] cursor-pointer"
                aria-label="Fechar formulário"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label
                htmlFor="spy-ad-url"
                className="block text-[11px] font-bold uppercase tracking-wider text-[#646464] mb-1"
              >
                Link do anúncio
              </label>
              <div className="relative">
                <Link2 className="w-4 h-4 text-[#F5400A] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="spy-ad-url"
                  type="text"
                  value={adUrl}
                  onChange={(e) => {
                    setAdUrl(e.target.value);
                    setFormError(null);
                  }}
                  placeholder="https://www.facebook.com/ads/library/?id=..."
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border border-[#E4E4E7] text-xs sm:text-sm text-[#000114] placeholder:text-[#A4A4A4] focus:outline-none focus:ring-2 focus:ring-[#F5400A]/20 focus:border-[#F5400A]"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="spy-page-url"
                className="block text-[11px] font-bold uppercase tracking-wider text-[#646464] mb-1"
              >
                Link da página do anunciante
              </label>
              <div className="relative">
                <Globe className="w-4 h-4 text-[#F59B0A] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="spy-page-url"
                  type="text"
                  value={advertiserPageUrl}
                  onChange={(e) => {
                    setAdvertiserPageUrl(e.target.value);
                    setFormError(null);
                  }}
                  placeholder="https://www.facebook.com/ads/library/?view_all_page_id=... ou site / perfil"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-white border border-[#E4E4E7] text-xs sm:text-sm text-[#000114] placeholder:text-[#A4A4A4] focus:outline-none focus:ring-2 focus:ring-[#F5400A]/20 focus:border-[#F5400A]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="spy-advertiser"
                className="block text-[11px] font-bold uppercase tracking-wider text-[#646464] mb-1"
              >
                Anunciante / Perfil (opcional)
              </label>
              <input
                id="spy-advertiser"
                type="text"
                value={advertiserName}
                onChange={(e) => setAdvertiserName(e.target.value)}
                placeholder="Ex.: @perfil ou Nome da marca"
                className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E4E4E7] text-xs sm:text-sm text-[#000114] placeholder:text-[#A4A4A4] focus:outline-none focus:ring-2 focus:ring-[#F5400A]/20 focus:border-[#F5400A]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label
                  htmlFor="spy-channel"
                  className="block text-[11px] font-bold uppercase tracking-wider text-[#646464] mb-1"
                >
                  Canal
                </label>
                <select
                  id="spy-channel"
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as SpyChannel)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E4E4E7] text-xs sm:text-sm text-[#000114] focus:outline-none focus:border-[#F5400A] cursor-pointer"
                >
                  {CHANNELS.map((ch) => (
                    <option key={ch} value={ch}>
                      {ch}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="spy-status"
                  className="block text-[11px] font-bold uppercase tracking-wider text-[#646464] mb-1"
                >
                  Status
                </label>
                <select
                  id="spy-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as SpyStatus)}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#E4E4E7] text-xs sm:text-sm text-[#000114] focus:outline-none focus:border-[#F5400A] cursor-pointer"
                >
                  {(Object.keys(STATUS_META) as SpyStatus[]).map((st) => (
                    <option key={st} value={st}>
                      {STATUS_META[st].label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="spy-notes"
                className="block text-[11px] font-bold uppercase tracking-wider text-[#646464] mb-1"
              >
                Observações (gancho, oferta, formato, o que testar)
              </label>
              <textarea
                id="spy-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex.: Gancho forte nos 3 primeiros segundos sobre dor na pega; leva para página curta com oferta de R$ 47."
                className="w-full px-3.5 py-2 rounded-xl bg-white border border-[#E4E4E7] text-xs sm:text-sm text-[#000114] placeholder:text-[#A4A4A4] focus:outline-none focus:ring-2 focus:ring-[#F5400A]/20 focus:border-[#F5400A] resize-y"
              />
            </div>
          </div>

          {formError && (
            <div className="p-3 rounded-xl bg-[#FFF4E8] border border-[#F59B0A] text-xs text-[#7C2D12]">
              {formError}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  resetForm();
                  setShowForm(false);
                }}
                className="px-3.5 py-2 rounded-xl border border-[#E4E4E7] text-xs font-semibold text-[#646464] hover:bg-[#F4F4F5] cursor-pointer"
              >
                Cancelar
              </button>
            )}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F5400A] hover:bg-[#D63606] text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              {editingId ? 'Salvar alterações' : 'Salvar no Spy'}
            </button>
          </div>
        </form>
      )}

      {/* Search & Filter Bar */}
      {items.length > 0 && (
        <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#A4A4A4] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por anunciante, link ou anotação..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F9F9FA] border border-[#E4E4E7] text-xs text-[#000114] placeholder:text-[#A4A4A4] focus:outline-none focus:border-[#F5400A]"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setStatusFilter('todos')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                statusFilter === 'todos'
                  ? 'bg-[#000114] text-white'
                  : 'bg-[#F4F4F5] text-[#646464] hover:text-[#000114]'
              }`}
            >
              Todos ({items.length})
            </button>
            {(Object.keys(STATUS_META) as SpyStatus[]).map((st) => {
              const count = items.filter((i) => i.status === st).length;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    statusFilter === st
                      ? STATUS_META[st].activePillClass
                      : 'bg-[#F4F4F5] text-[#646464] hover:text-[#000114]'
                  }`}
                >
                  {STATUS_META[st].label} ({count})
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* List of Saved Spy Cards */}
      {items.length > 0 && filteredItems.length === 0 && (
        <div className="rounded-2xl bg-white/96 border border-white/80 p-8 text-center space-y-2">
          <p className="text-sm font-bold text-[#000114]">Nenhum anúncio encontrado com esse filtro</p>
          <p className="text-xs text-[#646464]">
            Limpe a busca ou altere o filtro de status para ver os registros salvos.
          </p>
        </div>
      )}

      <div className="space-y-3.5">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-3.5"
          >
            {/* Card Header */}
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-extrabold text-[#000114] truncate">
                    {item.advertiserName}
                  </h3>
                  <span className="px-2 py-0.5 rounded-md bg-[#000114] text-[#F59B0A] text-[10px] font-bold uppercase tracking-wider">
                    {item.channel}
                  </span>
                </div>
                <p className="text-[11px] text-[#646464] mt-0.5">
                  Adicionado por <strong>{item.addedBy}</strong>
                  {item.createdAt ? ` · ${formatDatePtBr(item.createdAt)}` : ''}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <select
                  aria-label="Status do anúncio"
                  value={item.status}
                  onChange={(e) => handleStatusChange(item.id, e.target.value as SpyStatus)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer focus:outline-none ${STATUS_META[item.status].badgeClass}`}
                >
                  {(Object.keys(STATUS_META) as SpyStatus[]).map((st) => (
                    <option key={st} value={st} className="bg-white text-[#000114]">
                      {STATUS_META[st].label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => openEditForm(item)}
                  className="p-1.5 rounded-lg text-[#646464] hover:bg-[#F4F4F5] hover:text-[#000114] cursor-pointer"
                  title="Editar"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="p-1.5 rounded-lg text-[#646464] hover:bg-[#FFF4E8] hover:text-[#F5400A] cursor-pointer"
                  title="Excluir"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Links Grid */}
            <div className="grid sm:grid-cols-2 gap-2.5">
              {/* Ad Link */}
              <div className="rounded-xl bg-[#F9F9FA] border border-[#E4E4E7] p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#F5400A]">
                    <Link2 className="w-3 h-3" />
                    Link do anúncio
                  </span>
                  {item.adUrl ? (
                    <a
                      href={item.adUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-xs font-semibold text-[#000114] hover:text-[#F5400A] truncate mt-0.5"
                      title={item.adUrl}
                    >
                      {getDisplayHost(item.adUrl)}
                    </a>
                  ) : (
                    <span className="block text-xs text-[#A4A4A4] mt-0.5">Não informado</span>
                  )}
                </div>
                {item.adUrl && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleCopy(`${item.id}-ad`, item.adUrl)}
                      className="p-1.5 rounded-lg bg-white border border-[#E4E4E7] text-[#646464] hover:text-[#000114] cursor-pointer"
                      title="Copiar link do anúncio"
                    >
                      {copiedKey === `${item.id}-ad` ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <a
                      href={item.adUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F5400A] hover:bg-[#D63606] text-white text-[11px] font-bold"
                    >
                      Abrir
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>

              {/* Advertiser Page Link */}
              <div className="rounded-xl bg-[#F9F9FA] border border-[#E4E4E7] p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                    <Globe className="w-3 h-3" />
                    Página do anunciante
                  </span>
                  {item.advertiserPageUrl ? (
                    <a
                      href={item.advertiserPageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-xs font-semibold text-[#000114] hover:text-[#F5400A] truncate mt-0.5"
                      title={item.advertiserPageUrl}
                    >
                      {getDisplayHost(item.advertiserPageUrl)}
                    </a>
                  ) : (
                    <span className="block text-xs text-[#A4A4A4] mt-0.5">Não informada</span>
                  )}
                </div>
                {item.advertiserPageUrl && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleCopy(`${item.id}-page`, item.advertiserPageUrl)}
                      className="p-1.5 rounded-lg bg-white border border-[#E4E4E7] text-[#646464] hover:text-[#000114] cursor-pointer"
                      title="Copiar link da página do anunciante"
                    >
                      {copiedKey === `${item.id}-page` ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <a
                      href={item.advertiserPageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#000114] hover:bg-[#1E2038] text-white text-[11px] font-bold"
                    >
                      Abrir
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
            </div>

            {item.notes && (
              <div className="rounded-xl bg-[#FFFDF8] border border-[#F59B0A]/25 px-3.5 py-2.5 text-xs text-[#323232] leading-relaxed whitespace-pre-wrap">
                {item.notes}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
