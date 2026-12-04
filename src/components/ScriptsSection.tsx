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
import { LaceCard } from './StationeryUI';

interface ScriptsSectionProps {
  client: Client;
  isAdmin: boolean;
  scripts: ScriptItem[];
  onRefresh: () => void;
}

const STATUS_META: Record<ScriptStatus, { label: string; badge: string }> = {
  ideia: { label: 'Ideia', badge: 'bg-[#E6EAD2] text-[#39532A]' },
  em_producao: { label: 'Em produção', badge: 'bg-amber-100 text-amber-900' },
  aprovacao: { label: 'Para aprovação', badge: 'bg-[#F3E298] text-[#4A3B00]' },
  aprovado: { label: 'Aprovado', badge: 'bg-[#C8DF8A] text-[#1D3014]' },
  gravado: { label: 'Gravado', badge: 'bg-sky-100 text-sky-900' },
  postado: { label: 'Postado', badge: 'bg-[#263D1A] text-[#FAF6EC]' },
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
    <div className="space-y-6 max-w-[840px] mx-auto">
      <LaceCard compact className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-hand text-xl text-[#4A6D38] leading-none">
            Copy bruta, hooks & decupagem
          </span>
          <h1 className="font-editorial text-3xl text-[#1E2817] leading-tight">
            Roteiros
          </h1>
          <p className="text-xs text-[#55614A] mt-0.5">
            Título, texto, hooks e link direto do Google Docs para {client.project_name}.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#C5F04A]" />
            Novo roteiro
          </button>
        )}
      </LaceCard>

      {scripts.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setFilterCat('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer shadow-xs ${
              filterCat === 'all'
                ? 'bg-[#263D1A] text-[#FAF6EC]'
                : 'bg-[#FAF6EC]/90 border border-[#D5CBB5] text-[#394531]'
            }`}
          >
            Todos ({scripts.length})
          </button>
          {Array.from(new Set(scripts.map((s) => s.category))).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer shadow-xs ${
                filterCat === cat
                  ? 'bg-[#263D1A] text-[#FAF6EC]'
                  : 'bg-[#FAF6EC]/90 border border-[#D5CBB5] text-[#394531]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {isAdmin && showForm && (
        <LaceCard accent="clip" className="p-5 sm:p-6">
          <form onSubmit={handleSave} className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl text-[#263D1A]">
                {editingId ? 'Editar roteiro' : 'Novo roteiro'}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="p-1.5 rounded-lg text-[#55614A] hover:bg-[#ECE5D4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid sm:grid-cols-12 gap-3">
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Código</label>
                <input
                  type="text"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  placeholder="R01"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm font-mono"
                />
              </div>
              <div className="sm:col-span-9">
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Título *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Título do roteiro"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Pilar / Categoria</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as ScriptStatus })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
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
              <label className="block text-xs font-semibold text-[#55614A] mb-1">
                Link do roteiro no Google Docs
              </label>
              <input
                type="url"
                value={form.docs_url}
                onChange={(e) => setForm({ ...form, docs_url: e.target.value })}
                placeholder="https://docs.google.com/document/d/..."
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55614A] mb-1">
                Texto / Hooks / Notas / Legenda
              </label>
              <textarea
                rows={6}
                value={form.body_text}
                onChange={(e) => setForm({ ...form, body_text: e.target.value })}
                placeholder="Cole o texto, os 3 hooks pro Reels Teste ou a legenda..."
                className="w-full p-3 rounded-xl bg-white border border-[#D4CBB6] text-sm leading-relaxed"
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
                {saving ? 'Salvando...' : 'Salvar roteiro'}
              </button>
            </div>
          </form>
        </LaceCard>
      )}

      {filtered.length === 0 ? (
        <LaceCard compact className="p-10 text-center space-y-2.5 max-w-lg mx-auto">
          <div className="w-11 h-11 rounded-2xl bg-[#E6EAD2] flex items-center justify-center mx-auto">
            <FileText className="w-5 h-5 text-[#4A6D38]" />
          </div>
          <h3 className="font-editorial text-2xl text-[#263D1A]">
            Os roteiros vão aparecer aqui
          </h3>
          <p className="text-xs text-[#55614A] leading-relaxed">
            Assim que fecharmos o kickoff e validarmos a curadoria, cada roteiro entra aqui com
            título, espaço de texto e o link direto pro Google Docs.
          </p>
          {isAdmin && (
            <button
              type="button"
              onClick={openNew}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#263D1A] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#C5F04A]" />
              Criar primeiro roteiro
            </button>
          )}
        </LaceCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
          {filtered.map((item, idx) => {
            const st = STATUS_META[item.status] || STATUS_META.em_producao;
            const currentNote = noteDrafts[item.id] ?? item.client_notes ?? '';
            const isOddLast = filtered.length % 2 === 1 && idx === filtered.length - 1;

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
                      {item.code && (
                        <span className="px-2 py-0.5 rounded bg-[#263D1A] text-[#FAF6EC] font-typewriter text-[11px] font-bold">
                          {item.code}
                        </span>
                      )}
                      <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${st.badge}`}>
                        {st.label}
                      </span>
                    </div>

                    {isAdmin && (
                      <div className="flex items-center gap-1 shrink-0">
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
                      </div>
                    )}
                  </div>

                  <div>
                    <p className="font-typewriter text-[10.5px] text-[#69745E] uppercase">
                      {item.category}
                    </p>
                    <h3 className="font-editorial text-xl text-[#1E2817] leading-snug mt-0.5">
                      {item.title}
                    </h3>
                  </div>

                  {item.body_text && (
                    <div className="p-3.5 rounded-xl bg-white/80 border border-[#DED5C2] text-[13px] leading-relaxed text-[#2D3826] whitespace-pre-wrap max-h-60 overflow-y-auto">
                      {item.body_text}
                    </div>
                  )}

                  {item.docs_url && (
                    <a
                      href={item.docs_url}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold transition-colors"
                    >
                      Abrir roteiro no Google Docs
                      <ExternalLink className="w-3.5 h-3.5 text-[#C5F04A]" />
                    </a>
                  )}
                </div>

                {/* Client Notes */}
                <div className="pt-3 border-t border-dashed border-[#D8CEB9]">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[11px] font-semibold text-[#55614A] inline-flex items-center gap-1">
                      <MessageSquare className="w-3 h-3 text-[#799349]" />
                      Comentários de {client.name}
                    </label>
                    {noteSaved[item.id] && (
                      <span className="text-[10.5px] text-[#4A6D38] inline-flex items-center gap-1 font-typewriter">
                        <Cloud className="w-3 h-3" />
                        Salvo
                      </span>
                    )}
                  </div>
                  <div className="flex gap-1.5">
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
                      placeholder="Aprovado! / ajuste..."
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-white border border-[#D4CBB6] text-xs text-[#1E2817] focus:outline-none focus:border-[#4A6D38]"
                    />
                    <button
                      type="button"
                      onClick={() => void handleSaveClientNote(item)}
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
