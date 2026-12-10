import React, { useState } from 'react';
import {
  Plus,
  FolderOpen,
  ExternalLink,
  Pencil,
  Trash2,
  X,
  Check,
  FileSignature,
  Presentation,
  FileText,
} from 'lucide-react';
import type { Client, ReferenceItem } from '../types';
import { supabase } from '../lib/supabase';
import { LaceCard } from './StationeryUI';

interface ProjectDocsSectionProps {
  client: Client;
  isAdmin: boolean;
  docs: ReferenceItem[];
  onRefresh: () => void;
}

const DOC_CATEGORIES = ['Apresentação', 'Contrato', 'Documento'];

const getDocIcon = (category: string) => {
  if (category === 'Contrato') return <FileSignature className="w-4 h-4 text-[#4A6D38]" />;
  if (category === 'Apresentação') return <Presentation className="w-4 h-4 text-[#4A6D38]" />;
  return <FileText className="w-4 h-4 text-[#4A6D38]" />;
};

const getButtonLabel = (category: string) => {
  if (category === 'Contrato') return 'Abrir contrato';
  if (category === 'Apresentação') return 'Abrir apresentação';
  return 'Abrir documento';
};

export const ProjectDocsSection: React.FC<ProjectDocsSectionProps> = ({
  client,
  isAdmin,
  docs,
  onRefresh,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: 'Documento',
    url: '',
    notes: '',
  });

  const openNew = () => {
    setEditingId(null);
    setForm({ title: '', category: 'Documento', url: '', notes: '' });
    setShowForm(true);
  };

  const openEdit = (item: ReferenceItem) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      category: DOC_CATEGORIES.includes(item.category) ? item.category : 'Documento',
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
        sort_order: docs.length + 1,
      });
    }

    setSaving(false);
    setShowForm(false);
    setEditingId(null);
    onRefresh();
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Remover este documento do projeto?')) return;
    await supabase.from('references_items').delete().eq('id', id);
    onRefresh();
  };

  const isDiandra = client.slug === 'diandra-santos';
  const isAndreine = client.slug === 'andreine-busnello';

  return (
    <div className="space-y-6 max-w-[840px] mx-auto">
      <LaceCard compact className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-hand text-xl text-[#4A6D38] leading-none">
            {isDiandra
              ? 'Docs, pastas & acessos rápidos'
              : isAndreine
                ? 'Kit Orgânico, Stories & acessos'
                : 'Documentos & acordos'}
          </span>
          <h1 className="font-editorial text-3xl text-[#1E2817] leading-tight">
            {isDiandra ? 'Nossos Links' : isAndreine ? 'Kit & Documentos' : 'Projeto'}
          </h1>
          <p className="text-xs text-[#55614A] mt-0.5">
            {isDiandra
              ? 'Todos os documentos oficiais, Docs de roteiros, anúncios e acessos de Diandra Santos em um só lugar.'
              : isAndreine
                ? 'Kit Orgânico, Stories prontos, roteiro do curso Descomplicando com Post-its e ClickUp reunidos por gavetas.'
                : `Apresentação, contrato e documentos oficiais de ${client.project_name}.`}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#C5F04A]" />
            Novo documento
          </button>
        )}
      </LaceCard>

      {isAdmin && showForm && (
        <LaceCard accent="clip" className="p-5 sm:p-6">
          <form onSubmit={handleSave} className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl text-[#263D1A]">
                {editingId ? 'Editar documento' : 'Adicionar documento'}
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
              <div className="sm:col-span-8">
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Título *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="block text-xs font-semibold text-[#55614A] mb-1">Tipo</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
                >
                  {DOC_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55614A] mb-1">Link</label>
              <input
                type="url"
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-xl bg-white border border-[#D4CBB6] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55614A] mb-1">
                Observação (opcional)
              </label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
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
                {saving ? 'Salvando...' : 'Salvar documento'}
              </button>
            </div>
          </form>
        </LaceCard>
      )}

      {docs.length === 0 ? (
        <LaceCard compact className="p-10 text-center space-y-2.5 max-w-lg mx-auto">
          <FolderOpen className="w-6 h-6 text-[#4A6D38] mx-auto" />
          <h3 className="font-editorial text-2xl text-[#263D1A]">Nenhum documento ainda</h3>
          <p className="text-xs text-[#55614A]">
            Adicione aqui a apresentação, o contrato e links importantes do projeto.
          </p>
        </LaceCard>
      ) : (
        <div className="grid sm:grid-cols-2 gap-5 items-stretch">
          {docs.map((item, idx) => {
            const isOddLast = docs.length % 2 === 1 && idx === docs.length - 1;
            return (
              <LaceCard
                key={item.id}
                compact
                className={`p-4 sm:p-5 flex flex-col justify-between gap-4 ${
                  isOddLast ? 'sm:col-span-2 sm:w-[calc(50%-0.625rem)] sm:mx-auto w-full' : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="inline-flex items-center gap-2">
                      <span className="p-1.5 rounded-lg bg-[#E6EAD2]">
                        {getDocIcon(item.category)}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#E6EAD2] text-[#263D1A] font-typewriter text-[10.5px] font-bold">
                        {item.category}
                      </span>
                    </div>
                    {isAdmin && (
                      <div className="flex items-center gap-1">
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

                  <h3 className="font-editorial text-xl text-[#1E2817] leading-snug">
                    {item.title}
                  </h3>

                  {item.notes && (
                    <p className="text-[13px] text-[#3F4B37] leading-relaxed whitespace-pre-wrap">
                      {item.notes}
                    </p>
                  )}
                </div>

                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] text-[#FAF6EC] text-xs font-semibold transition-colors"
                  >
                    {getButtonLabel(item.category)}
                    <ExternalLink className="w-3.5 h-3.5 text-[#C5F04A]" />
                  </a>
                )}
              </LaceCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
