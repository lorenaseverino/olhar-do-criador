import React, { useState } from 'react';
import {
  Plus,
  ExternalLink,
  FileText,
  Pencil,
  Trash2,
  X,
  Check,
  Cloud,
  MessageSquare,
} from 'lucide-react';
import type { Client, ScriptItem, ScriptStatus } from '../types';
import { supabase } from '../lib/supabase';
import { EditorialAsterisk } from './BrandMarks';

interface ScriptsSectionProps {
  client: Client;
  isAdmin: boolean;
  scripts: ScriptItem[];
  onRefresh: () => void;
}

const STATUS_META: Record<ScriptStatus, { label: string; badge: string }> = {
  ideia: { label: 'Ideia', badge: 'bg-[#EAECE2] text-[#4A6D38]' },
  em_producao: { label: 'Em produção', badge: 'bg-amber-100 text-amber-900' },
  aprovacao: { label: 'Para aprovação', badge: 'bg-[#F3DA4D]/45 text-[#4A3B00]' },
  aprovado: { label: 'Aprovado', badge: 'bg-[#C5F04A]/45 text-[#1A2C12]' },
  gravado: { label: 'Gravado', badge: 'bg-sky-100 text-sky-900' },
  postado: { label: 'Postado', badge: 'bg-[#263D1A] text-[#C5F04A]' },
};

const CATEGORIES = [
  'Furar Bolha (FCN)',
  'Olhar Rara & Cara',
  'Storytelling & A Cúpula',
  'Presente de Natal',
  'Carrossel',
  'Stories',
  'Outro',
];

export const ScriptsSection: React.FC<ScriptsSectionProps> = ({
  client,
  isAdmin,
  scripts,
  onRefresh,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [filterCat, setFilterCat] = useState('all');

  const [form, setForm] = useState({
    code: '',
    title: '',
    category: 'Furar Bolha (FCN)',
    body_text: '',
    docs_url: '',
    status: 'em_producao' as ScriptStatus,
  });

  // Client feedback notes draft & saved badge per script
  const [noteDrafts, setNoteDrafts] = useState<Record<number, string>>({});
  const [noteSaved, setNoteSaved] = useState<Record<number, boolean>>({});

  const openNew = () => {
    setEditingId(null);
    setForm({
      code: `R${String(scripts.length + 1).padStart(2, '0')}`,
      title: '',
      category: 'Furar Bolha (FCN)',
      body_text: '',
      docs_url: '',
      status: 'em_producao',
    });
    setShowForm(true);
  };

  const openEdit = (item: ScriptItem) => {
    setEditingId(item.id);
    setForm({
      code: item.code,
      title: item.title,
      category: item.category,
      body_text: item.body_text,
      docs_url: item.docs_url,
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
        .from('scripts')
        .update({
          code: form.code.trim(),
          title: form.title.trim(),
          category: form.category,
          body_text: form.body_text,
          docs_url: form.docs_url.trim(),
          status: form.status,
        })
        .eq('id', editingId);
    } else {
      await supabase.from('scripts').insert({
        client_id: client.id,
        code: form.code.trim(),
        title: form.title.trim(),
        category: form.category,
        body_text: form.body_text,
        docs_url: form.docs_url.trim(),
        status: form.status,
        sort_order: scripts.length + 1,
      });
    }

    setSaving(false);
    setShowForm(false);
    setEditingId(null);
    onRefresh();
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Excluir este roteiro?')) return;
    await supabase.from('scripts').delete().eq('id', id);
    onRefresh();
  };

  const handleSaveClientNote = async (item: ScriptItem) => {
    const text = noteDrafts[item.id] ?? item.client_notes;
    const { error } = await supabase
      .from('scripts')
      .update({ client_notes: text })
      .eq('id', item.id);
    if (!error) {
      setNoteSaved((p) => ({ ...p, [item.id]: true }));
      setTimeout(() => setNoteSaved((p) => ({ ...p, [item.id]: false })), 2500);
      onRefresh();
    }
  };

  const filtered = scripts.filter(
    (s) => filterCat === 'all' || s.category === filterCat
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-hand text-xl text-[#4A6D38]">copy bruta, hooks & decupagem</span>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[#141A10] -mt-1">
            Roteiros
          </h1>
          <p className="text-sm text-[#505B49] mt-1">
            Todos os roteiros de {client.project_name} com texto, resumo e link direto para o Google Docs.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#263D1A] hover:bg-[#1A2C12] text-white text-sm font-medium shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#C5F04A]" />
            Novo Roteiro
          </button>
        )}
      </div>

      {/* Category Filter */}
      {scripts.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFilterCat('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
              filterCat === 'all'
                ? 'bg-[#263D1A] text-[#C5F04A]'
                : 'bg-white border border-[#D4D9C8] text-[#505B49]'
            }`}
          >
            Todos ({scripts.length})
          </button>
          {Array.from(new Set(scripts.map((s) => s.category))).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
                filterCat === cat
                  ? 'bg-[#263D1A] text-[#C5F04A]'
                  : 'bg-white border border-[#D4D9C8] text-[#505B49]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Admin Editor Modal / Form */}
      {isAdmin && showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-3xl bg-white border-2 border-[#4A6D38] p-6 sm:p-8 space-y-4 shadow-lg"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-editorial text-2xl text-[#263D1A]">
              {editingId ? 'Editar roteiro' : 'Adicionar novo roteiro'}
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
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#505B49] mb-1">Código</label>
              <input
                type="text"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="R01"
                className="w-full px-3 py-2.5 rounded-xl border border-[#D4D9C8] text-sm font-mono"
              />
            </div>
            <div className="sm:col-span-10">
              <label className="block text-xs font-semibold text-[#505B49] mb-1">
                Título do roteiro *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Ex: Você negociando os sapatos do seu cunhado (Joota Chupai)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4D9C8] text-sm"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#505B49] mb-1">Pilar / Categoria</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4D9C8] text-sm bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#505B49] mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as ScriptStatus })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4D9C8] text-sm bg-white"
              >
                {Object.entries(STATUS_META).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#505B49] mb-1">
              Link do roteiro no Google Docs
            </label>
            <input
              type="url"
              value={form.docs_url}
              onChange={(e) => setForm({ ...form, docs_url: e.target.value })}
              placeholder="https://docs.google.com/document/d/..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4D9C8] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#505B49] mb-1">
              Texto / Hooks / Direcionamento / Legenda
            </label>
            <textarea
              rows={7}
              value={form.body_text}
              onChange={(e) => setForm({ ...form, body_text: e.target.value })}
              placeholder="Cole aqui o roteiro completo, os 3 hooks pro Reels Teste, notas de gravação ou a legenda..."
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
              {saving ? 'Salvando...' : 'Salvar roteiro na nuvem'}
            </button>
          </div>
        </form>
      )}

      {/* Scripts List */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-white border border-dashed border-[#BFC7B0] p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#EAECE2] flex items-center justify-center mx-auto">
            <FileText className="w-6 h-6 text-[#4A6D38]" />
          </div>
          <h3 className="font-editorial text-2xl text-[#263D1A]">
            Os roteiros vão aparecer aqui
          </h3>
          <p className="text-sm text-[#505B49] max-w-md mx-auto">
            Assim que fecharmos o Kickoff e validarmos a curadoria, cada roteiro entra aqui com
            título, texto, 3 hooks, legenda e o link direto pro Google Docs.
          </p>
          {isAdmin && (
            <button
              type="button"
              onClick={openNew}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#263D1A] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#C5F04A]" />
              Criar primeiro roteiro
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.map((item) => {
            const st = STATUS_META[item.status] || STATUS_META.em_producao;
            const currentNote = noteDrafts[item.id] ?? item.client_notes ?? '';

            return (
              <article
                key={item.id}
                className="rounded-3xl bg-white border border-[#D4D9C8] p-6 sm:p-7 shadow-xs space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {item.code && (
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#263D1A] text-[#C5F04A] font-mono text-xs font-semibold">
                          {item.code}
                        </span>
                      )}
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${st.badge}`}>
                        {st.label}
                      </span>
                      <span className="text-xs text-[#6B7664] inline-flex items-center gap-1">
                        <EditorialAsterisk className="w-3 h-3 text-[#A4B05B]" />
                        {item.category}
                      </span>
                    </div>
                    <h3 className="font-editorial text-2xl text-[#141A10] leading-snug">
                      {item.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    {item.docs_url && (
                      <a
                        href={item.docs_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#263D1A] hover:bg-[#1A2C12] text-[#C5F04A] text-xs font-semibold transition-colors"
                      >
                        Abrir no Google Docs
                        <ExternalLink className="w-3.5 h-3.5" />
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

                {item.body_text && (
                  <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF9F5] border border-[#E3E7DA] text-sm leading-relaxed text-[#252E20] whitespace-pre-wrap">
                    {item.body_text}
                  </div>
                )}

                {/* Client Notes / Feedback box */}
                <div className="pt-3 border-t border-[#ECEFE5]">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-[#505B49] inline-flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-[#799349]" />
                      Comentários / aprovação de {client.name}
                    </label>
                    {noteSaved[item.id] && (
                      <span className="text-[11px] text-[#4A6D38] inline-flex items-center gap-1 font-medium">
                        <Cloud className="w-3.5 h-3.5" />
                        Salvo na nuvem
                      </span>
                    )}
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={currentNote}
                      onChange={(e) =>
                        setNoteDrafts((p) => ({ ...p, [item.id]: e.target.value }))
                      }
                      onBlur={() => {
                        if (noteDrafts[item.id] !== undefined && noteDrafts[item.id] !== item.client_notes) {
                          void handleSaveClientNote(item);
                        }
                      }}
                      placeholder="Deixe um comentário, ajuste ou 'Aprovado!'..."
                      className="flex-1 px-3.5 py-2 rounded-xl bg-[#FAF9F5] border border-[#D4D9C8] text-xs text-[#141A10] focus:outline-none focus:bg-white focus:border-[#4A6D38]"
                    />
                    <button
                      type="button"
                      onClick={() => void handleSaveClientNote(item)}
                      className="px-4 py-2 rounded-xl bg-[#EAECE2] hover:bg-[#DCE2CE] text-[#263D1A] text-xs font-semibold cursor-pointer shrink-0"
                    >
                      Salvar comentário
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
