import React, { useState } from 'react';
import {
  ArrowRight,
  ClipboardList,
  Compass,
  FileText,
  Bookmark,
  Cloud,
  Pencil,
  Check,
  X,
  KeyRound,
  Copy,
} from 'lucide-react';
import type { Client, NavSection } from '../types';
import { EditorialAsterisk } from './BrandMarks';
import { RichPrompt } from './RichPrompt';
import { supabase } from '../lib/supabase';

interface OverviewSectionProps {
  client: Client;
  isAdmin: boolean;
  onSelectSection: (section: NavSection) => void;
  counts: {
    answeredKickoff: number;
    totalKickoff: number;
    curations: number;
    scripts: number;
    references: number;
  };
  onClientUpdated: (updated: Client) => void;
}

export const OverviewSection: React.FC<OverviewSectionProps> = ({
  client,
  isAdmin,
  onSelectSection,
  counts,
  onClientUpdated,
}) => {
  const [editingNote, setEditingNote] = useState(false);
  const [noteDraft, setNoteDraft] = useState(client.welcome_note || '');
  const [savingNote, setSavingNote] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const pct =
    counts.totalKickoff > 0
      ? Math.round((counts.answeredKickoff / counts.totalKickoff) * 100)
      : 0;

  const handleSaveNote = async () => {
    setSavingNote(true);
    const { data, error } = await supabase
      .from('clients')
      .update({ welcome_note: noteDraft })
      .eq('id', client.id)
      .select()
      .single();

    setSavingNote(false);
    if (!error && data) {
      onClientUpdated(data as Client);
      setEditingNote(false);
    }
  };

  const copyInvite = () => {
    if (!client.invite_code) return;
    navigator.clipboard.writeText(
      `Acesso ao Olhar do Criador:\nLink: ${window.location.origin}${window.location.pathname}\nE-mail: ${client.client_email}\nCódigo de convite (aba Primeiro acesso): ${client.invite_code}`
    );
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2500);
  };

  return (
    <div className="space-y-8">
      {/* Editorial Hero Banner */}
      <section className="rounded-3xl bg-forest-grid text-white p-7 sm:p-10 shadow-lg relative overflow-hidden">
        <div className="flex flex-wrap items-center gap-2.5 mb-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C5F04A] text-[#1A2C12] text-[11px] font-poppins font-semibold uppercase tracking-wider">
            <EditorialAsterisk className="w-3 h-3" />
            Projeto Ativo
          </span>
          {client.subtitle && (
            <span className="text-xs text-[#DDE4D2] bg-white/10 px-3 py-1 rounded-full">
              {client.subtitle}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 text-xs text-[#C5F04A] ml-auto">
            <Cloud className="w-4 h-4" />
            Sincronizado na nuvem
          </span>
        </div>

        <h1 className="font-editorial text-3xl sm:text-5xl font-medium tracking-tight text-white">
          {client.project_name}
        </h1>
        <p className="text-sm sm:text-base text-[#D4DEC8] mt-2">
          {client.name} {client.handle && <span className="text-[#A4B05B]">· {client.handle}</span>}
        </p>

        {/* Kickoff Progress bar inside hero */}
        <div className="mt-7 pt-6 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1 max-w-md">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-[#DDE4D2] font-medium">Progresso do Kickoff</span>
              <span className="font-poppins font-semibold text-[#C5F04A]">
                {counts.answeredKickoff} de {counts.totalKickoff} ({pct}%)
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#C5F04A] transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectSection('kickoff')}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#C5F04A] hover:bg-[#D4F86A] text-[#1A2C12] font-semibold text-sm transition-all cursor-pointer shrink-0 shadow-sm"
          >
            {counts.answeredKickoff === 0
              ? 'Começar o Kickoff'
              : counts.answeredKickoff < counts.totalKickoff
                ? 'Continuar Kickoff'
                : 'Revisar Kickoff'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Pending invite banner for Admin when onboarding a new client */}
      {isAdmin && client.invite_code && !client.user_id && (
        <div className="rounded-2xl bg-[#FFFDF0] border border-[#E5CF5B] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <KeyRound className="w-5 h-5 text-[#7A6500] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#3C3300]">
                Convite pendente para {client.name} ({client.client_email})
              </p>
              <p className="text-xs text-[#6B5B0B] mt-0.5">
                Código de primeiro acesso:{' '}
                <strong className="font-mono bg-[#F3DA4D]/40 px-2 py-0.5 rounded">
                  {client.invite_code}
                </strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={copyInvite}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#263D1A] text-white text-xs font-medium hover:bg-[#1A2C12] cursor-pointer shrink-0"
          >
            {copiedInvite ? <Check className="w-3.5 h-3.5 text-[#C5F04A]" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedInvite ? 'Instruções copiadas!' : 'Copiar convite pro WhatsApp'}
          </button>
        </div>
      )}

      {/* Quick navigation cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            id: 'kickoff' as NavSection,
            title: 'Kickoff',
            value: `${counts.answeredKickoff}/${counts.totalKickoff}`,
            desc: 'Bíblia do conteúdo e detalhes do projeto',
            icon: <ClipboardList className="w-5 h-5 text-[#4A6D38]" />,
          },
          {
            id: 'curations' as NavSection,
            title: 'Curadoria',
            value: String(counts.curations),
            desc: 'Histórias, pesquisas e teses levantadas',
            icon: <Compass className="w-5 h-5 text-[#4A6D38]" />,
          },
          {
            id: 'scripts' as NavSection,
            title: 'Roteiros',
            value: String(counts.scripts),
            desc: 'Textos, hooks e links no Google Docs',
            icon: <FileText className="w-5 h-5 text-[#4A6D38]" />,
          },
          {
            id: 'references' as NavSection,
            title: 'Referências',
            value: String(counts.references),
            desc: 'Modelos visuais, formatos e inspirações',
            icon: <Bookmark className="w-5 h-5 text-[#4A6D38]" />,
          },
        ].map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => onSelectSection(card.id)}
            className="text-left p-5 rounded-2xl bg-white border border-[#D4D9C8] hover:border-[#799349] hover:shadow-md transition-all group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-2.5 rounded-xl bg-[#EAECE2] group-hover:bg-[#DCE3CB] transition-colors">
                {card.icon}
              </div>
              <span className="font-editorial text-2xl font-medium text-[#263D1A]">
                {card.value}
              </span>
            </div>
            <h3 className="font-semibold text-sm text-[#141A10] flex items-center justify-between">
              {card.title}
              <ArrowRight className="w-3.5 h-3.5 text-[#799349] opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
            </h3>
            <p className="text-xs text-[#505B49] mt-1 leading-relaxed">{card.desc}</p>
          </button>
        ))}
      </section>

      {/* Welcome Note / Timeline card */}
      <section className="rounded-2xl bg-white border border-[#D4D9C8] p-6 sm:p-8 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="font-hand text-xl text-[#4A6D38]">notas da direção criativa</span>
            <h2 className="font-editorial text-2xl text-[#141A10] -mt-1">
              Alinhamento & Próximos Passos
            </h2>
          </div>
          {isAdmin && !editingNote && (
            <button
              type="button"
              onClick={() => {
                setNoteDraft(client.welcome_note || '');
                setEditingNote(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#4A6D38] hover:bg-[#EAECE2] cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              Editar
            </button>
          )}
        </div>

        {editingNote ? (
          <div className="space-y-3">
            <textarea
              rows={7}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              className="w-full p-4 rounded-xl bg-[#FAF9F5] border border-[#D4D9C8] text-sm leading-relaxed focus:outline-none focus:border-[#4A6D38]"
              placeholder="Escreva o alinhamento, marcos e orientações deste projeto..."
            />
            <div className="flex items-center gap-2 justify-end">
              <button
                type="button"
                onClick={() => setEditingNote(false)}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-xs text-[#505B49] hover:bg-[#EAECE2] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Cancelar
              </button>
              <button
                type="button"
                disabled={savingNote}
                onClick={handleSaveNote}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#263D1A] text-white hover:bg-[#1A2C12] cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 text-[#C5F04A]" />
                {savingNote ? 'Salvando...' : 'Salvar nota'}
              </button>
            </div>
          </div>
        ) : (
          <div className="text-sm text-[#313B2B] leading-relaxed whitespace-pre-line">
            {client.welcome_note ? (
              <RichPrompt text={client.welcome_note} />
            ) : (
              <span className="text-[#7A8473] italic">
                Nenhuma nota adicionada ainda para este projeto.
              </span>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
