import React, { useState } from 'react';
import {
  Plus,
  Bookmark,
  ExternalLink,
  Pencil,
  Trash2,
  X,
  Check,
} from 'lucide-react';
import type { Client, ReferenceItem } from '../types';
import { supabase } from '../lib/supabase';

interface ReferencesSectionProps {
  client: Client;
  isAdmin: boolean;
  references: ReferenceItem[];
  onRefresh: () => void;
}

const REF_CATEGORIES = [
  'Storytelling',
  'Formato',
  'Estética',
  'Hook',
  'Edição',
  'Concorrência',
  'Outro',
];

export const ReferencesSection: React.FC<ReferencesSectionProps> = ({
  client,
  isAdmin,
  references,
  onRefresh,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: 'Storytelling',
    url: '',
    notes: '',
  });

  const openNew = () => {
    setEditingId(null);
    setForm({ title: '', category: 'Storytelling', url: '', notes: '' });
    setShowForm(true);
  };

  const openEdit = (item: ReferenceItem) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      category: item.category,
      url: item.url,
      notes: item.notes,
    });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);

    if (editingId) {
      await supabase
        .from('references_items')
        .update({
          title: form.title.trim(),
          category: form.category,
          url: form.url.trim(),
          notes: form.notes,
        })
        .eq('id', editingId);
    } else {
      await supabase.from('references_items').insert({
        client_id: client.id,
        title: form.title.trim(),
        category: form.category,
        url: form.url.trim(),
        notes: form.notes,
        sort_order: references.length + 1,
      });
    }

    setSaving(false);
    setShowForm(false);
    setEditingId(null);
    onRefresh();
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Remover esta referência?')) return;
    await supabase.from('references_items').delete().eq('id', id);
    onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-hand text-xl text-[#4A6D38]">acervo visual & narrativo</span>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[#141A10] -mt-1">
            Referências
          </h1>
          <p className="text-sm text-[#505B49] mt-1">
            Perfis, vídeos, formatos e inspirações selecionadas para nortear {client.project_name}.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#263D1A] hover:bg-[#1A2C12] text-white text-sm font-medium shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#C5F04A]" />
            Nova Referência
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
              {editingId ? 'Editar referência' : 'Adicionar referência'}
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
            <div className="sm:col-span-8">
              <label className="block text-xs font-semibold text-[#505B49] mb-1">Título *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Ex: Reel de contraste cultural — Marina Guaragna"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4D9C8] text-sm"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-xs font-semibold text-[#505B49] mb-1">Categoria</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4D9C8] text-sm bg-white"
              >
                {REF_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#505B49] mb-1">Link</label>
            <input
              type="url"
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              placeholder="https://instagram.com/reel/..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D4D9C8] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#505B49] mb-1">
              O que observar nessa referência
            </label>
            <textarea
              rows={4}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Ritmo de corte, tipo de enquadramento, gancho inicial, tom de voz..."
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
              {saving ? 'Salvando...' : 'Salvar referência'}
            </button>
          </div>
        </form>
      )}

      {references.length === 0 ? (
        <div className="rounded-3xl bg-white border border-dashed border-[#BFC7B0] p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#EAECE2] flex items-center justify-center mx-auto">
            <Bookmark className="w-6 h-6 text-[#4A6D38]" />
          </div>
          <h3 className="font-editorial text-2xl text-[#263D1A]">
            Nenhuma referência adicionada ainda
          </h3>
          <p className="text-sm text-[#505B49] max-w-md mx-auto">
            Reúna aqui links de Reels, vídeos de storytelling e referências estéticas para o projeto.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {references.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl bg-white border border-[#D4D9C8] p-6 shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#EAECE2] text-[#263D1A] font-poppins text-[11px] font-semibold">
                    {item.category}
                  </span>
                  {isAdmin && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(item)}
                        className="p-1.5 rounded-lg text-[#4A6D38] hover:bg-[#EAECE2] cursor-pointer"
                        title="Editar"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 rounded-lg text-[#6B7664] hover:text-red-700 hover:bg-red-50 cursor-pointer"
                        title="Excluir"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                <h3 className="font-editorial text-xl text-[#141A10] leading-snug">
                  {item.title}
                </h3>

                {item.notes && (
                  <p className="text-sm text-[#495443] leading-relaxed whitespace-pre-wrap">
                    {item.notes}
                  </p>
                )}
              </div>

              {item.url && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#D4D9C8] hover:border-[#263D1A] hover:bg-[#263D1A] hover:text-[#C5F04A] text-xs font-semibold text-[#263D1A] transition-colors"
                >
                  Abrir referência
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
