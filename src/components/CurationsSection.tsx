import React, { useState } from 'react';
import {
  Plus,
  Compass,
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

interface CurationsSectionProps {
  client: Client;
  isAdmin: boolean;
  curations: CurationItem[];
  onRefresh: () => void;
}

const CURATION_STATUS: Record<CurationStatus, { label: string; style: string }> = {
  pesquisa: { label: 'Em pesquisa', style: 'bg-[#EAECE2] text-[#4A6D38]' },
  proposta: { label: 'Proposta para validar', style: 'bg-[#F3DA4D]/45 text-[#4A3B00]' },
  aprovada: { label: 'Aprovada', style: 'bg-[#C5F04A]/50 text-[#1A2C12]' },
  virou_roteiro: { label: 'Virou roteiro', style: 'bg-[#263D1A] text-[#C5F04A]' },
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-hand text-xl text-[#4A6D38]">garimpo histórico & cultural</span>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[#141A10] -mt-1">
            Curadoria & Pesquisa
          </h1>
          <p className="text-sm text-[#505B49] mt-1">
            Histórias, achados da rota e teses estratégicas garimpadas para {client.project_name}.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#263D1A] hover:bg-[#1A2C12] text-white text-sm font-medium shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#C5F04A]" />
            Nova Curadoria
          </button>
        )}
      </div>

      {isAdmin && showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-3xl bg-white border-2 border-[#4A6D38] p-6 sm:p-8 space-y-4 shadow-lg"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-2xl text-[#263D1A]">
              {editingId ? 'Editar curadoria' : 'Adicionar achado de curadoria'}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="p-1.5 rounded-lg text-[#505B49] hover:bg-[#EAECE2] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid sm:grid-cols-12 gap-3">
            <div className="sm:col-span-5">
              <label className="block text-xs font-semibold text-[#505B49] mb-1">
                Lugar / Data / Tag
              </label>
              <input
                type="text"
                value={form.tag}
                onChange={(e) => setForm({ ...form, tag: e.target.value })}
                placeholder="Ex: Jaipur · 1876 ou Doha · Museu"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4D9C8] text-sm"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-[#505B49] mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as CurationStatus })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4D9C8] text-sm bg-white"
              >
                {Object.entries(CURATION_STATUS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-[#505B49] mb-1">Link fonte</label>
              <input
                type="url"
                value={form.source_url}
                onChange={(e) => setForm({ ...form, source_url: e.target.value })}
                placeholder="https://..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4D9C8] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#505B49] mb-1">
              Título da história / achado *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Ex: Os seis Rolls-Royces que foram recolher lixo"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4D9C8] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#505B49] mb-1">
              Pesquisa / História / Contexto
            </label>
            <textarea
              rows={4}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              placeholder="Descreva a história, curiosidade ou fato levantado na pesquisa..."
              className="w-full p-3.5 rounded-xl border border-[#D4D9C8] text-sm leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#505B49] mb-1">
              Tese estratégica / Efeito Eureka / Ligação com a marca
            </label>
            <textarea
              rows={3}
              value={form.thesis}
              onChange={(e) => setForm({ ...form, thesis: e.target.value })}
              placeholder="Como essa história conecta com o posicionamento e a oferta do cliente..."
              className="w-full p-3.5 rounded-xl border border-[#D4D9C8] text-sm leading-relaxed"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-xl text-xs text-[#505B49] hover:bg-[#EAECE2] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#263D1A] text-white text-xs font-semibold hover:bg-[#1A2C12] cursor-pointer"
            >
              <Check className="w-4 h-4 text-[#C5F04A]" />
              {saving ? 'Salvando...' : 'Salvar curadoria'}
            </button>
          </div>
        </form>
      )}

      {curations.length === 0 ? (
        <div className="rounded-3xl bg-white border border-dashed border-[#BFC7B0] p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#EAECE2] flex items-center justify-center mx-auto">
            <Compass className="w-6 h-6 text-[#4A6D38]" />
          </div>
          <h3 className="font-editorial text-2xl text-[#263D1A]">
            Nenhuma curadoria cadastrada ainda
          </h3>
          <p className="text-sm text-[#505B49] max-w-md mx-auto">
            Use este espaço para centralizar todas as histórias, fontes e teses que você encontrar na pesquisa.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5">
          {curations.map((item) => {
            const st = CURATION_STATUS[item.status] || CURATION_STATUS.proposta;
            const currentReaction = reactionDrafts[item.id] ?? item.client_reaction ?? '';

            return (
              <article
                key={item.id}
                className="rounded-3xl bg-white border border-[#D4D9C8] p-6 sm:p-7 shadow-xs space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      {item.tag && (
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#EAECE2] text-[#263D1A] font-poppins text-[11px] font-semibold">
                          {item.tag}
                        </span>
                      )}
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${st.style}`}>
                        {st.label}
                      </span>
                    </div>
                    <h3 className="font-editorial text-2xl text-[#141A10]">{item.title}</h3>
                  </div>

                  <div className="flex items-center gap-2">
                    {item.source_url && (
                      <a
                        href={item.source_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FAF9F5] border border-[#D4D9C8] hover:border-[#4A6D38] text-xs font-medium text-[#263D1A]"
                      >
                        Fonte
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="p-2 rounded-xl border border-[#D4D9C8] text-[#4A6D38] hover:bg-[#EAECE2] cursor-pointer"
                          title="Editar"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="p-2 rounded-xl border border-[#D4D9C8] text-[#6B7664] hover:text-red-700 hover:bg-red-50 cursor-pointer"
                          title="Excluir"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="grid md:grid-cols-12 gap-4">
                  <div className="md:col-span-7 p-4 rounded-2xl bg-[#FAF9F5] border border-[#E6E9DE]">
                    <p className="font-poppins text-[10px] uppercase tracking-[0.16em] text-[#799349] font-semibold mb-1.5">
                      História & Pesquisa
                    </p>
                    <p className="text-sm text-[#283123] leading-relaxed whitespace-pre-wrap">
                      {item.summary}
                    </p>
                  </div>

                  <div className="md:col-span-5 p-4 rounded-2xl bg-[#263D1A] text-[#F4F3EE]">
                    <p className="font-poppins text-[10px] uppercase tracking-[0.16em] text-[#C5F04A] font-semibold mb-1.5 inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      Ângulo & Tese
                    </p>
                    <p className="text-sm text-[#E3E9DA] leading-relaxed whitespace-pre-wrap">
                      {item.thesis || 'Tese em desenvolvimento.'}
                    </p>
                  </div>
                </div>

                {/* Client feedback on this curated story */}
                <div className="pt-3 border-t border-[#ECEFE5]">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-[#505B49] inline-flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-[#799349]" />
                      O que {client.name} achou dessa pauta?
                    </label>
                    {reactionSaved[item.id] && (
                      <span className="text-[11px] text-[#4A6D38] inline-flex items-center gap-1 font-medium">
                        <Cloud className="w-3.5 h-3.5" />
                        Salvo na nuvem
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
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
                      placeholder="Ex: Amei! Quero muito gravar essa / prefiro ajustar..."
                      className="flex-1 px-3.5 py-2 rounded-xl bg-[#FAF9F5] border border-[#D4D9C8] text-xs text-[#141A10] focus:outline-none focus:bg-white focus:border-[#4A6D38]"
                    />
                    <button
                      type="button"
                      onClick={() => void handleSaveReaction(item)}
                      className="px-4 py-2 rounded-xl bg-[#EAECE2] hover:bg-[#DCE2CE] text-[#263D1A] text-xs font-semibold cursor-pointer shrink-0"
                    >
                      Salvar nota
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
