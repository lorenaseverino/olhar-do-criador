import React, { useState } from 'react';
import {
  Plus,
  ExternalLink,
  Pencil,
  Trash2,
  X,
  Check,
  Sparkles,
  Cloud,
  MessageSquare,
} from 'lucide-react';
import type { Client, CurationItem, CurationStatus } from '../types';
import { supabase } from '../lib/supabase';
import { LaceCard } from './StationeryUI';

interface CurationsSectionProps {
  client: Client;
  isAdmin: boolean;
  curations: CurationItem[];
  onRefresh: () => void;
}

const CURATION_STATUS: Record<CurationStatus, { label: string; style: string }> = {
  pesquisa: { label: 'Em pesquisa', style: 'bg-[#E6EAD2] text-[#39532A]' },
  proposta: { label: 'Proposta', style: 'bg-[#F3E298] text-[#4A3B00]' },
  aprovada: { label: 'Aprovada', style: 'bg-[#C8DF8A] text-[#1D3014]' },
  virou_roteiro: { label: 'Virou roteiro', style: 'bg-[#263D1A] text-[#FAF6EC]' },
  arquivada: { label: 'Arquivada', style: 'bg-stone-200 text-stone-700' },
};

export const CurationsSection: React.FC<CurationsSectionProps> = ({
  client,
  isAdmin,
  curations,
  onRefresh,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [reactionDrafts, setReactionDrafts] = useState<Record<number, string>>({});
  const [reactionSaved, setReactionSaved] = useState<Record<number, boolean>>({});

  const [form, setForm] = useState({
    title: '',
    tag: '',
    summary: '',
    thesis: '',
    source_url: '',
    status: 'proposta' as CurationStatus,
  });

  const openNew = () => {
    setEditingId(null);
    setForm({
      title: '',
      tag: '',
      summary: '',
      thesis: '',
      source_url: '',
      status: 'proposta',
    });
    setShowForm(true);
  };

  const openEdit = (item: CurationItem) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      tag: item.tag,
      summary: item.summary,
      thesis: item.thesis,
      source_url: item.source_url,
      status: item.status,
    });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);

    if (editingId) {
      await supabase
        .from('curations')
        .update({
          title: form.title.trim(),
          tag: form.tag.trim(),
          summary: form.summary,
          thesis: form.thesis,
          source_url: form.source_url.trim(),
          status: form.status,
        })
        .eq('id', editingId);
    } else {
      await supabase.from('curations').insert({
        client_id: client.id,
        title: form.title.trim(),
        tag: form.tag.trim(),
        summary: form.summary,
        thesis: form.thesis,
        source_url: form.source_url.trim(),
        status: form.status,
        sort_order: curations.length + 1,
      });
    }

    setSaving(false);
    setShowForm(false);
    setEditingId(null);
    onRefresh();
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Remover este item de curadoria?')) return;
    await supabase.from('curations').delete().eq('id', id);
    onRefresh();
  };

  const handleSaveReaction = async (item: CurationItem) => {
    const val = reactionDrafts[item.id] ?? item.client_reaction;
    const { error } = await supabase
      .from('curations')
      .update({ client_reaction: val })
      .eq('id', item.id);
    if (!error) {
      setReactionSaved((p) => ({ ...p, [item.id]: true }));
      setTimeout(() => setReactionSaved((p) => ({ ...p, [item.id]: false })), 2500);
      onRefresh();
    }
  };

  return (
    <div className="space-y-6 max-w-[840px] mx-auto">
      <LaceCard compact className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-hand text-xl text-[#4A6D38] leading-none">
            Garimpo histórico & cultural
          </span>
          <h1 className="font-editorial text-3xl text-[#1E2817] leading-tight">
            Curadoria & pesquisa
          </h1>
          <p className="text-xs text-[#55614A] mt-0.5">
            Histórias e teses garimpadas para {client.project_name}.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#C5F04A]" />
            Nova curadoria
          </button>
        )}
      </LaceCard>

      {isAdmin && showForm && (
        <LaceCard accent="clip" className="p-5 sm:p-6">
          <form onSubmit={handleSave} className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl text-[#263D1A]">
                {editingId ? 'Editar curadoria' : 'Adicionar achado de curadoria'}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="p-1.5 rounded-lg text-[#55614A] hover:bg-[#ECE5D4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Lugar / Tag</label>
                <input
                  type="text"
                  value={form.tag}
                  onChange={(e) => setForm({ ...form, tag: e.target.value })}
                  placeholder="Jaipur · 1876"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as CurationStatus })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                >
                  {Object.entries(CURATION_STATUS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Link fonte</label>
                <input
                  type="url"
                  value={form.source_url}
                  onChange={(e) => setForm({ ...form, source_url: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55614A] mb-1">Título *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55614A] mb-1">Pesquisa / História</label>
              <textarea
                rows={4}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className="w-full p-3 rounded-xl bg-white border border-[#D4CBB6] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55614A] mb-1">Tese / Efeito Eureka</label>
              <textarea
                rows={3}
                value={form.thesis}
                onChange={(e) => setForm({ ...form, thesis: e.target.value })}
                className="w-full p-3 rounded-xl bg-white border border-[#D4CBB6] text-sm"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-3.5 py-2 rounded-xl text-xs text-[#55614A] hover:bg-[#ECE5D4] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#263D1A] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 text-[#C5F04A]" />
                {saving ? 'Salvando...' : 'Salvar curadoria'}
              </button>
            </div>
          </form>
        </LaceCard>
      )}

      {curations.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
          {[1, 2].map((slot) => (
            <LaceCard
              key={slot}
              compact
              className="p-4 sm:p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#E6EAD2] text-[#263D1A] font-typewriter text-[10.5px] font-bold">
                    História {String(slot).padStart(2, '0')}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#ECE7D8] text-[#5C6752]">
                    Em breve
                  </span>
                </div>

                <div className="h-8 rounded-lg border border-dashed border-[#D8CEB9] bg-[#F7F3E9]/70 flex items-center px-3">
                  <span className="text-xs text-[#8C9683]">Título da história</span>
                </div>

                <div className="min-h-[88px] rounded-xl border border-dashed border-[#D8CEB9] bg-[#F7F3E9]/55 p-3">
                  <span className="text-xs text-[#8C9683]">Pesquisa e história</span>
                </div>

                <div className="p-3.5 rounded-xl bg-[#263D1A] text-[#FAF6EC]">
                  <p className="font-typewriter text-[10px] uppercase tracking-wider text-[#C5F04A] mb-1.5 inline-flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    Ângulo & tese
                  </p>
                  <div className="min-h-[44px] rounded-lg border border-dashed border-white/20 bg-white/5 px-3 py-2 flex items-center">
                    <span className="text-xs text-[#C7D4B6]/70">Espaço reservado</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-dashed border-[#D8CEB9]">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-semibold text-[#55614A] inline-flex items-center gap-1">
                    <MessageSquare className="w-3 h-3 text-[#799349]" />
                    Nota de {client.name}
                  </span>
                </div>
                <div className="px-2.5 py-2 rounded-lg bg-[#F7F3E9]/80 border border-dashed border-[#D4CBB6] text-xs text-[#9AA391]">
                  Espaço reservado para comentários
                </div>
              </div>
            </LaceCard>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
          {curations.map((item, idx) => {
            const st = CURATION_STATUS[item.status] || CURATION_STATUS.proposta;
            const currentReaction = reactionDrafts[item.id] ?? item.client_reaction ?? '';
            const isOddLast = curations.length % 2 === 1 && idx === curations.length - 1;

            return (
              <LaceCard
                key={item.id}
                compact
                className={`p-4 sm:p-5 flex flex-col justify-between gap-4 ${
                  isOddLast ? 'md:col-span-2 md:w-[calc(50%-0.625rem)] md:mx-auto w-full' : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {item.tag && (
                        <span className="px-2 py-0.5 rounded bg-[#E6EAD2] text-[#263D1A] font-typewriter text-[10.5px] font-bold">
                          {item.tag}
                        </span>
                      )}
                      <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${st.style}`}>
                        {st.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {item.source_url && (
                        <a
                          href={item.source_url}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 rounded-lg text-[#4A6D38] hover:bg-[#ECE5D4]"
                          title="Abrir fonte"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {isAdmin && (
                        <>
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            className="p-1.5 rounded-lg text-[#4A6D38] hover:bg-[#ECE5D4] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            className="p-1.5 rounded-lg text-[#6B7664] hover:text-red-700 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  <h3 className="font-editorial text-xl text-[#1E2817] leading-snug">
                    {item.title}
                  </h3>

                  <p className="text-[13px] text-[#35402E] leading-relaxed whitespace-pre-wrap">
                    {item.summary}
                  </p>

                  {item.thesis && (
                    <div className="p-3.5 rounded-xl bg-[#263D1A] text-[#FAF6EC]">
                      <p className="font-typewriter text-[10px] uppercase tracking-wider text-[#C5F04A] mb-1 inline-flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        Ângulo & tese
                      </p>
                      <p className="text-xs text-[#E7ECD8] leading-relaxed whitespace-pre-wrap">
                        {item.thesis}
                      </p>
                    </div>
                  )}
                </div>

                {/* Client comment box */}
                <div className="pt-3 border-t border-dashed border-[#D8CEB9]">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[11px] font-semibold text-[#55614A] inline-flex items-center gap-1">
                      <MessageSquare className="w-3 h-3 text-[#799349]" />
                      Nota de {client.name}
                    </label>
                    {reactionSaved[item.id] && (
                      <span className="text-[10.5px] text-[#4A6D38] inline-flex items-center gap-1 font-typewriter">
                        <Cloud className="w-3 h-3" />
                        Salvo
                      </span>
                    )}
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={currentReaction}
                      onChange={(e) =>
                        setReactionDrafts((p) => ({ ...p, [item.id]: e.target.value }))
                      }
                      onBlur={() => {
                        if (
                          reactionDrafts[item.id] !== undefined &&
                          reactionDrafts[item.id] !== item.client_reaction
                        ) {
                          void handleSaveReaction(item);
                        }
                      }}
                      placeholder="Amei! / ajustar..."
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-white border border-[#D4CBB6] text-xs text-[#1E2817] focus:outline-none focus:border-[#4A6D38]"
                    />
                    <button
                      type="button"
                      onClick={() => void handleSaveReaction(item)}
                      className="px-3 py-1.5 rounded-lg bg-[#E6EAD2] hover:bg-[#D8DFBC] text-[#263D1A] text-xs font-semibold cursor-pointer shrink-0"
                    >
                      Salvar
                    </button>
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
