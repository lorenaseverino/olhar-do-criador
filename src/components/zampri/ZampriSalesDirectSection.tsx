import React, { useMemo, useState } from 'react';
import {
  Check,
  ClipboardList,
  Copy,
  MessageSquare,
  Plus,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import type { Client } from '../../types';
import {
  INITIAL_DIRECT_FLOWS,
  INITIAL_DIRECT_LEADS,
  MATRICULA_QUESTIONS,
  type DirectFlowTemplate,
  type DirectLead,
} from './fernandaData';
import { useZampriStore } from './useZampriStore';

interface ZampriSalesDirectSectionProps {
  client: Client;
  isAdmin: boolean;
}

type SalesTab = 'crm' | 'flows' | 'matricula';

export const ZampriSalesDirectSection: React.FC<ZampriSalesDirectSectionProps> = ({
  client,
}) => {
  const [tab, setTab] = useState<SalesTab>('crm');
  const [leads, setLeads] = useZampriStore<DirectLead[]>(
    client.id,
    'direct_crm_leads_v1',
    INITIAL_DIRECT_LEADS
  );
  const [dailyGoal, setDailyGoal] = useZampriStore<number>(client.id, 'direct_daily_goal_v1', 20);
  const [conversionActionPlan, setConversionActionPlan] = useZampriStore<string>(
    client.id,
    'direct_conversion_plan_v1',
    '1. Testar áudio curto de 15s da Fernanda após a 1ª resposta da gestante.\n2. Priorizar quem comentou em Reels de amamentação e quem respondeu "GESTANTE" nos stories.\n3. Revisar a 1ª frase toda sexta-feira se a taxa de resposta ficar abaixo de 30%.'
  );
  const [flows, setFlows] = useZampriStore<DirectFlowTemplate[]>(
    client.id,
    'direct_flows_v1',
    INITIAL_DIRECT_FLOWS
  );

  const [productFilter, setProductFilter] = useState<string>('Todos');
  const [showAddLead, setShowAddLead] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [newLead, setNewLead] = useState({
    name: '',
    handle: '',
    origin: 'Comentário orgânico' as DirectLead['origin'],
    targetProduct: 'Curso amamentação (R$ 188)' as DirectLead['targetProduct'],
    value: 0,
    notes: '',
  });

  const stats = useMemo(() => {
    const contacted = leads.filter((l) => l.contacted).length;
    const replied = leads.filter((l) => l.replied).length;
    const converted = leads.filter((l) => l.converted).length;
    const revenue = leads.reduce((sum, l) => sum + (l.converted ? l.value : 0), 0);
    const replyRate = contacted > 0 ? Math.round((replied / contacted) * 100) : 0;
    const convFromContacted = contacted > 0 ? Math.round((converted / contacted) * 100) : 0;
    const convFromReplied = replied > 0 ? Math.round((converted / replied) * 100) : 0;

    const todayStr = new Date().toISOString().slice(0, 10);
    const todayCount = leads.filter((l) => l.date === todayStr && l.contacted).length;

    const byProduct = [
      'Curso amamentação (R$ 188)',
      'Consulta online / Express (R$ 800)',
      'Grupo de gestantes (0 a 3 anos)',
      'Workshop 30/01',
    ].map((prod) => {
      const subset = leads.filter((l) => l.targetProduct === prod);
      const c = subset.filter((l) => l.contacted).length;
      const r = subset.filter((l) => l.replied).length;
      const v = subset.filter((l) => l.converted).length;
      return {
        label: prod.split(' (')[0],
        contacted: c,
        replied: r,
        converted: v,
        rate: c > 0 ? Math.round((v / c) * 100) : 0,
      };
    });

    return {
      contacted,
      replied,
      converted,
      revenue,
      replyRate,
      convFromContacted,
      convFromReplied,
      todayCount,
      byProduct,
    };
  }, [leads]);

  const autoRecommendations = useMemo(() => {
    const recs: string[] = [];
    if (stats.contacted < 10) {
      recs.push(
        `Aumentar volume de amostra: manter ritmo firme de ${dailyGoal} abordagens qualificadas por dia para estabilizar a taxa estatística.`
      );
    }
    if (stats.replyRate < 35) {
      recs.push(
        'Taxa de resposta baixa (<35%): trocar a 1ª mensagem para uma pergunta curta e pessoal sobre a semana da gestação, sem mencionar produto nem link.'
      );
    } else {
      recs.push(
        `Boa taxa de resposta (${stats.replyRate}%): a abertura está gerando conversa orgânica. Manter o tom humano sem cara de robô.`
      );
    }
    if (stats.replied > 0 && stats.convFromReplied < 25) {
      recs.push(
        'Gargalo no fechamento após resposta: introduzir áudio curto de acolhimento + convite para o Workshop 30/01 (degrau de baixo atrito antes do Grupo trimestral).'
      );
    } else if (stats.converted > 0) {
      recs.push(
        `Conversão sobre respostas em ${stats.convFromReplied}%: replicar as objeções quebradas dessas vendas no carrossel de anúncio (escrito por humanos).`
      );
    }
    return recs;
  }, [stats, dailyGoal]);

  const filteredLeads =
    productFilter === 'Todos'
      ? leads
      : leads.filter((l) => l.targetProduct === productFilter);

  const handleAddLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLead.name.trim()) return;
    setLeads((prev) => [
      {
        id: `dl-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        name: newLead.name.trim(),
        handle: newLead.handle.trim() || '@perfil',
        origin: newLead.origin,
        targetProduct: newLead.targetProduct,
        contacted: true,
        replied: false,
        converted: false,
        value: Number(newLead.value) || 0,
        notes: newLead.notes.trim(),
      },
      ...prev,
    ]);
    setNewLead({
      name: '',
      handle: '',
      origin: 'Comentário orgânico',
      targetProduct: 'Curso amamentação (R$ 188)',
      value: 0,
      notes: '',
    });
    setShowAddLead(false);
  };

  const toggleLeadField = (id: string, field: 'contacted' | 'replied' | 'converted') => {
    setLeads((prev) =>
      prev.map((l) => {
        if (l.id !== id) return l;
        const nextVal = !l[field];
        const next = { ...l, [field]: nextVal };
        if (field === 'converted' && nextVal && next.value === 0) {
          if (next.targetProduct.includes('188')) next.value = 188;
          else if (next.targetProduct.includes('800')) next.value = 800;
          else if (next.targetProduct.includes('Workshop')) next.value = 37;
          else next.value = 1497;
        }
        return next;
      })
    );
  };

  const deleteLead = (id: string) => {
    setLeads((prev) => prev.filter((l) => l.id !== id));
  };

  const copyText = (id: string, text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const allMatriculaText = MATRICULA_QUESTIONS.map(
    (q) => `${q.order}. [${q.block}] ${q.question}`
  ).join('\n');

  return (
    <div className="space-y-6 max-w-[760px] mx-auto pb-12">
      {/* Header */}
      <div className="rounded-2xl zampri-hero-banner text-white p-6 border border-white/15 shadow-[0_16px_38px_rgba(0,1,20,0.3)] space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#F59B0A]">
              Comercial 1:1 · Vendas no Direct e qualificação
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
              Operação Direct 1:1, funil de conversão e formulário de matrícula
            </h1>
            <p className="text-xs sm:text-sm text-[#D4D4D8] mt-1">
              Planilha ativa de abordagens (curso de amamentação, consultas online e Grupo de
              gestantes), gráfico automático de conversão, fluxos para aprovação da Fernanda e
              qualificação de alunas.
            </p>
          </div>
          <div className="rounded-xl bg-white/8 border border-white/15 px-4 py-2.5">
            <label className="block text-[10px] uppercase tracking-wider text-[#A4A4A4] font-semibold">
              Meta diária do comercial
            </label>
            <div className="flex items-center gap-2 mt-1">
              <input
                type="number"
                min={1}
                value={dailyGoal}
                onChange={(e) => setDailyGoal(Math.max(1, Number(e.target.value) || 1))}
                className="w-16 px-2 py-0.5 rounded bg-white/15 text-white font-extrabold text-base text-center border border-white/20"
              />
              <span className="text-xs font-semibold text-[#F59B0A]">pessoas / dia</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
          {(
            [
              { id: 'crm', label: 'Planilha CRM e gráfico de conversão', icon: <TrendingUp className="w-3.5 h-3.5" /> },
              { id: 'flows', label: 'Fluxos de mensagens (aprovação)', icon: <MessageSquare className="w-3.5 h-3.5" /> },
              { id: 'matricula', label: 'Formulário de matrícula (10 perguntas)', icon: <ClipboardList className="w-3.5 h-3.5" /> },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                tab === t.id
                  ? 'bg-[#F5400A] text-white'
                  : 'bg-white/8 text-[#D4D4D8] hover:bg-white/15'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: CRM SPREADSHEET + CONVERSION CHART + ACTIONABLE PLANS */}
      {tab === 'crm' && (
        <div className="space-y-5">
          {/* Top KPI Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-4">
              <p className="text-[10.5px] font-bold uppercase text-[#646464]">Chamados no Direct</p>
              <p className="text-2xl font-extrabold text-[#000114] mt-1">{stats.contacted}</p>
              <p className="text-[11px] text-[#646464] mt-0.5">
                Hoje: {stats.todayCount} / meta {dailyGoal}
              </p>
            </div>
            <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-4">
              <p className="text-[10.5px] font-bold uppercase text-[#646464]">Responderam</p>
              <p className="text-2xl font-extrabold text-[#F59B0A] mt-1">
                {stats.replied}{' '}
                <span className="text-sm font-bold text-[#646464]">({stats.replyRate}%)</span>
              </p>
              <p className="text-[11px] text-[#646464] mt-0.5">Meta saudável: ≥ 35%</p>
            </div>
            <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-4">
              <p className="text-[10.5px] font-bold uppercase text-[#646464]">Converteram</p>
              <p className="text-2xl font-extrabold text-[#F5400A] mt-1">
                {stats.converted}{' '}
                <span className="text-sm font-bold text-[#646464]">({stats.convFromContacted}%)</span>
              </p>
              <p className="text-[11px] text-[#646464] mt-0.5">
                Sobre respostas: {stats.convFromReplied}%
              </p>
            </div>
            <div className="rounded-2xl bg-[#000114] text-white p-4">
              <p className="text-[10.5px] font-bold uppercase text-[#A4A4A4]">Receita via Direct</p>
              <p className="text-2xl font-extrabold text-[#F59B0A] mt-1">
                R$ {stats.revenue.toLocaleString('pt-BR')}
              </p>
              <p className="text-[11px] text-[#D4D4D8] mt-0.5">Somado automaticamente</p>
            </div>
          </div>

          {/* Conversion Chart + Actionable Plan */}
          <div className="grid lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#F5400A]">
                  Gráfico automático de taxa de conversão
                </span>
                <h2 className="text-lg font-extrabold text-[#000114]">
                  Funil do comercial 1:1 (chamados → respostas → vendas)
                </h2>
              </div>

              {/* Funnel Horizontal Bars */}
              <div className="space-y-3">
                {[
                  {
                    label: '1. Pessoas chamadas no Direct',
                    count: stats.contacted,
                    pct: 100,
                    color: '#000114',
                  },
                  {
                    label: '2. Pessoas que responderam',
                    count: stats.replied,
                    pct: stats.replyRate,
                    color: '#F59B0A',
                  },
                  {
                    label: '3. Pessoas que converteram',
                    count: stats.converted,
                    pct: stats.convFromContacted,
                    color: '#F5400A',
                  },
                ].map((bar) => (
                  <div key={bar.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-[#323232]">{bar.label}</span>
                      <span className="text-[#000114] font-extrabold">
                        {bar.count} ({bar.pct}%)
                      </span>
                    </div>
                    <div className="h-3.5 rounded-full bg-[#F4F4F6] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.max(4, bar.pct)}%`, background: bar.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Breakdown by Product */}
              <div className="pt-3 border-t border-[#E4E4E7]">
                <p className="text-[11px] font-bold uppercase text-[#646464] mb-2.5">
                  Conversão por produto da esteira
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {stats.byProduct.map((bp) => (
                    <div
                      key={bp.label}
                      className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-3 text-center"
                    >
                      <p className="text-[11px] font-bold text-[#000114] truncate">{bp.label}</p>
                      <p className="text-xl font-extrabold text-[#F5400A] mt-1">{bp.rate}%</p>
                      <p className="text-[10.5px] text-[#646464]">
                        {bp.converted} venda(s) / {bp.contacted} DM(s)
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Actionable Plans to Raise Conversion */}
            <div className="lg:col-span-5 rounded-2xl bg-[#000114] text-white p-5 space-y-3.5">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-[#F59B0A]" />
                <h3 className="text-base font-extrabold">
                  Planos acionáveis para subir conversão
                </h3>
              </div>
              <div className="space-y-2">
                {autoRecommendations.map((rec, i) => (
                  <div
                    key={i}
                    className="rounded-xl bg-white/8 border border-white/12 p-3 text-xs text-[#E4E4E7] leading-relaxed flex items-start gap-2"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#F59B0A] shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </div>
                ))}
              </div>
              <div>
                <label className="block text-[10.5px] uppercase font-bold tracking-wider text-[#F59B0A] mb-1">
                  Ajustes da semana (editável)
                </label>
                <textarea
                  rows={4}
                  value={conversionActionPlan}
                  onChange={(e) => setConversionActionPlan(e.target.value)}
                  className="w-full p-3 rounded-xl bg-white/10 border border-white/15 text-xs text-white focus:outline-none focus:border-[#F59B0A]"
                />
              </div>
            </div>
          </div>

          {/* Interactive CRM Spreadsheet */}
          <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold text-[#000114]">
                  Planilha de controle 1:1 (quem chamou, respondeu e converteu)
                </h3>
                <p className="text-xs text-[#646464]">
                  Marque os checkboxes diretamente na linha para atualizar o gráfico na hora.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={productFilter}
                  onChange={(e) => setProductFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-[#F4F4F6] border border-[#D4D4D8] text-xs font-semibold text-[#323232]"
                >
                  <option value="Todos">Todos os produtos</option>
                  <option value="Curso amamentação (R$ 188)">Curso amamentação</option>
                  <option value="Consulta online / Express (R$ 800)">Consulta online</option>
                  <option value="Grupo de gestantes (0 a 3 anos)">Grupo de gestantes</option>
                  <option value="Workshop 30/01">Workshop 30/01</option>
                </select>
                <button
                  type="button"
                  onClick={() => setShowAddLead((v) => !v)}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[#F5400A] hover:bg-[#D63606] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Registrar abordagem
                </button>
              </div>
            </div>

            {showAddLead && (
              <form
                onSubmit={handleAddLead}
                className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-4 grid sm:grid-cols-12 gap-2.5"
              >
                <input
                  type="text"
                  required
                  placeholder="Nome da mãe/gestante"
                  value={newLead.name}
                  onChange={(e) => setNewLead({ ...newLead, name: e.target.value })}
                  className="sm:col-span-3 px-3 py-2 rounded-lg bg-white border border-[#D4D4D8] text-xs"
                />
                <input
                  type="text"
                  placeholder="@instagram"
                  value={newLead.handle}
                  onChange={(e) => setNewLead({ ...newLead, handle: e.target.value })}
                  className="sm:col-span-2 px-3 py-2 rounded-lg bg-white border border-[#D4D4D8] text-xs"
                />
                <select
                  value={newLead.origin}
                  onChange={(e) =>
                    setNewLead({ ...newLead, origin: e.target.value as DirectLead['origin'] })
                  }
                  className="sm:col-span-3 px-2.5 py-2 rounded-lg bg-white border border-[#D4D4D8] text-xs"
                >
                  <option value="Comentário orgânico">Comentário orgânico</option>
                  <option value="Respondeu story">Respondeu story</option>
                  <option value="Novo seguidor">Novo seguidor</option>
                  <option value="Compradora curso">Compradora curso</option>
                  <option value="Lead Workshop">Lead Workshop</option>
                </select>
                <select
                  value={newLead.targetProduct}
                  onChange={(e) =>
                    setNewLead({
                      ...newLead,
                      targetProduct: e.target.value as DirectLead['targetProduct'],
                    })
                  }
                  className="sm:col-span-4 px-2.5 py-2 rounded-lg bg-white border border-[#D4D4D8] text-xs"
                >
                  <option value="Curso amamentação (R$ 188)">Curso amamentação (R$ 188)</option>
                  <option value="Consulta online / Express (R$ 800)">Consulta online / Express (R$ 800)</option>
                  <option value="Grupo de gestantes (0 a 3 anos)">Grupo de gestantes (0 a 3 anos)</option>
                  <option value="Workshop 30/01">Workshop 30/01</option>
                </select>
                <input
                  type="text"
                  placeholder="Objeção ou observação..."
                  value={newLead.notes}
                  onChange={(e) => setNewLead({ ...newLead, notes: e.target.value })}
                  className="sm:col-span-9 px-3 py-2 rounded-lg bg-white border border-[#D4D4D8] text-xs"
                />
                <div className="sm:col-span-3 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddLead(false)}
                    className="px-3 py-2 text-xs text-[#646464] cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#000114] text-white text-xs font-semibold cursor-pointer"
                  >
                    Adicionar
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E4E4E7] text-[10.5px] uppercase tracking-wider text-[#646464]">
                    <th className="py-2.5 pr-3">Lead / @</th>
                    <th className="py-2.5 px-2">Origem</th>
                    <th className="py-2.5 px-2">Oferta alvo</th>
                    <th className="py-2.5 px-2 text-center">Chamou</th>
                    <th className="py-2.5 px-2 text-center">Respondeu</th>
                    <th className="py-2.5 px-2 text-center">Converteu</th>
                    <th className="py-2.5 px-2 text-right">Valor</th>
                    <th className="py-2.5 pl-2"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F1F4]">
                  {filteredLeads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-[#FAFAFC]">
                      <td className="py-3 pr-3">
                        <p className="font-bold text-[#000114]">{lead.name}</p>
                        <p className="text-[11px] text-[#646464]">
                          {lead.handle} · {lead.date}
                        </p>
                        {lead.notes && (
                          <p className="text-[10.5px] text-[#646464] mt-0.5 max-w-[260px]">
                            {lead.notes}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-2">
                        <span className="px-2 py-0.5 rounded bg-[#F4F4F6] text-[#323232] text-[10.5px] font-semibold">
                          {lead.origin}
                        </span>
                      </td>
                      <td className="py-3 px-2 font-medium text-[#323232]">
                        {lead.targetProduct.split(' (')[0]}
                      </td>
                      <td className="py-3 px-2 text-center">
                        <input
                          type="checkbox"
                          checked={lead.contacted}
                          onChange={() => toggleLeadField(lead.id, 'contacted')}
                          className="w-4 h-4 accent-[#000114] cursor-pointer"
                        />
                      </td>
                      <td className="py-3 px-2 text-center">
                        <input
                          type="checkbox"
                          checked={lead.replied}
                          onChange={() => toggleLeadField(lead.id, 'replied')}
                          className="w-4 h-4 accent-[#F59B0A] cursor-pointer"
                        />
                      </td>
                      <td className="py-3 px-2 text-center">
                        <input
                          type="checkbox"
                          checked={lead.converted}
                          onChange={() => toggleLeadField(lead.id, 'converted')}
                          className="w-4 h-4 accent-[#F5400A] cursor-pointer"
                        />
                      </td>
                      <td className="py-3 px-2 text-right font-bold text-[#000114]">
                        {lead.converted ? `R$ ${lead.value}` : ', '}
                      </td>
                      <td className="py-3 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() => deleteLead(lead.id)}
                          className="p-1 text-[#A4A4A4] hover:text-[#F5400A] cursor-pointer"
                          title="Remover linha"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DIRECT FLOWS FOR FERNANDA'S APPROVAL */}
      {tab === 'flows' && (
        <div className="space-y-4">
          {flows.map((flow) => (
            <div
              key={flow.id}
              className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-4 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#F5400A]">
                    Gatilho: {flow.trigger}
                  </span>
                  <h3 className="text-base font-extrabold text-[#000114] mt-0.5">
                    {flow.productLabel}
                  </h3>
                </div>
                <div className="flex items-center gap-1.5">
                  {(['pendente', 'aprovado', 'ajustar'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() =>
                        setFlows((prev) =>
                          prev.map((f) => (f.id === flow.id ? { ...f, approvalStatus: st } : f))
                        )
                      }
                      className={`px-3 py-1 rounded-lg text-xs font-bold capitalize cursor-pointer ${
                        flow.approvalStatus === st
                          ? st === 'aprovado'
                            ? 'bg-emerald-600 text-white'
                            : st === 'ajustar'
                              ? 'bg-[#F59B0A] text-[#000114]'
                              : 'bg-[#000114] text-white'
                          : 'bg-[#F4F4F6] text-[#646464]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-3">
                {flow.steps.map((s, idx) => (
                  <div
                    key={s.stepName}
                    className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#000114]">{s.stepName}</span>
                      <button
                        type="button"
                        onClick={() => copyText(`${flow.id}-${idx}`, s.message)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#F5400A] hover:underline cursor-pointer"
                      >
                        {copiedId === `${flow.id}-${idx}` ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            Copiado
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            Copiar
                          </>
                        )}
                      </button>
                    </div>
                    <p className="text-xs text-[#323232] leading-relaxed">“{s.message}”</p>
                  </div>
                ))}
              </div>

              <div>
                <input
                  type="text"
                  value={flow.fernandaNote}
                  onChange={(e) =>
                    setFlows((prev) =>
                      prev.map((f) => (f.id === flow.id ? { ...f, fernandaNote: e.target.value } : f))
                    )
                  }
                  placeholder="Ajuste ou comentário da Fernanda sobre esse fluxo..."
                  className="w-full px-3 py-2 rounded-xl bg-[#F9F9F9] border border-[#D4D4D8] text-xs"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: QUALIFICATION FORM FOR BUYERS */}
      {tab === 'matricula' && (
        <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#F5400A]">
                Alinhado em 07/12/2026 · Coleta de dores, VoC e qualificação de upsell
              </span>
              <h2 className="text-lg font-extrabold text-[#000114]">
                Perguntas de qualificação do formulário de matrícula das compradoras
              </h2>
            </div>
            <button
              type="button"
              onClick={() => copyText('all-matricula', allMatriculaText)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#000114] text-white text-xs font-semibold cursor-pointer"
            >
              {copiedId === 'all-matricula' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#F59B0A]" />
                  Todas copiadas
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#F59B0A]" />
                  Copiar 10 perguntas
                </>
              )}
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-3">
            {MATRICULA_QUESTIONS.map((q) => (
              <div
                key={q.order}
                className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-4 space-y-1.5"
              >
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#000114] text-[#F59B0A] text-xs font-extrabold inline-flex items-center justify-center shrink-0">
                    {q.order}
                  </span>
                  <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#F5400A]">
                    {q.block}
                  </span>
                </div>
                <p className="text-xs font-bold text-[#000114] leading-relaxed">{q.question}</p>
                <p className="text-[11px] text-[#646464] leading-relaxed">
                  <strong>Por que perguntar:</strong> {q.why}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
