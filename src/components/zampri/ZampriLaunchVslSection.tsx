import React, { useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  ExternalLink,
  Flame,
  Play,
  Plus,
  Smartphone,
  Sparkles,
  TrendingDown,
} from 'lucide-react';
import type { Client } from '../../types';
import {
  FERNANDA_VSL_LINKS,
  FERNANDA_VTURB_SNAPSHOT,
  INITIAL_WORKSHOP_PLAN,
  STORIES_GESTANTES_SEQUENCE,
  VSL_REWRITE_BLUEPRINT,
  WORKSHOP_STAGES,
  type WorkshopCategory,
  type WorkshopOwner,
  type WorkshopStage,
  type WorkshopTask,
} from './fernandaData';
import { useZampriStore } from './useZampriStore';

interface ZampriLaunchVslSectionProps {
  client: Client;
  isAdmin: boolean;
}

type LaunchTab = 'workshop' | 'vsl' | 'stories';

export const ZampriLaunchVslSection: React.FC<ZampriLaunchVslSectionProps> = ({
  client,
  isAdmin,
}) => {
  const [tab, setTab] = useState<LaunchTab>('workshop');
  const [plan, setPlan] = useZampriStore(client.id, 'workshop_30jan_v2', INITIAL_WORKSHOP_PLAN);
  const [vslNotes, setVslNotes] = useZampriStore<string>(
    client.id,
    'vsl_rewrite_notes_v1',
    'Foco da nova versão: cortar 15 minutos de gordura para o pitch acontecer entre os minutos 10 e 12 (muito antes da queda do minuto 18 no VTurb) e rodar teste paralelo com página escrita curta.'
  );
  const [storiesStatus, setStoriesStatus] = useZampriStore<'pendente' | 'aprovado' | 'ajustar'>(
    client.id,
    'stories_gestantes_status_v1',
    'pendente'
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [ownerFilter, setOwnerFilter] = useState<'Todos' | WorkshopOwner>('Todos');
  const [newTask, setNewTask] = useState({
    week: WORKSHOP_STAGES[0] as WorkshopStage,
    category: 'Estratégia' as WorkshopCategory,
    title: '',
    owner: 'Matheus' as WorkshopOwner,
    dueDate: '',
  });
  const [showAddTask, setShowAddTask] = useState(false);

  const ticketRevenue = plan.targetLeads * plan.ticketPrice;
  const groupRevenue = plan.targetGroupSales * plan.groupOfferPrice;
  const totalRevenue = ticketRevenue + groupRevenue;
  const cplTarget = plan.targetLeads > 0 ? Math.round(plan.adBudget / plan.targetLeads) : 0;
  const roasProjected = plan.adBudget > 0 ? (totalRevenue / plan.adBudget).toFixed(1) : '0';

  const owners: WorkshopOwner[] = ['Matheus', 'Lorena', 'Fernanda', 'Luiz'];
  const categories: WorkshopCategory[] = [
    'Estratégia',
    'Copy',
    'Infraestrutura',
    'Design',
    'Edição',
    'Gravação',
    'Conteúdo',
    'Comercial',
    'Evento ao vivo',
  ];

  const totalTasks = plan.tasks.length;
  const doneTasks = plan.tasks.filter((t) => t.done).length;
  const completionPct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  const toggleTask = (id: string) => {
    setPlan((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    }));
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    setPlan((prev) => ({
      ...prev,
      tasks: [
        ...prev.tasks,
        {
          id: `mz-${Date.now()}`,
          week: newTask.week,
          category: newTask.category,
          title: newTask.title.trim(),
          owner: newTask.owner,
          dueDate: newTask.dueDate.trim() || 'A definir',
          done: false,
        },
      ],
    }));
    setNewTask({
      week: WORKSHOP_STAGES[0],
      category: 'Estratégia',
      title: '',
      owner: 'Matheus',
      dueDate: '',
    });
    setShowAddTask(false);
  };

  const copyText = (id: string, text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6 max-w-[760px] mx-auto pb-12">
      {/* Header */}
      <div className="rounded-2xl zampri-hero-banner text-white p-6 border border-white/15 shadow-[0_16px_38px_rgba(0,1,20,0.3)] space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#F59B0A]">
              Aquisição, lançamento e conversão
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
              Workshop pago 30/01, reescrita da VSL e stories
            </h1>
            <p className="text-xs sm:text-sm text-[#D4D4D8] mt-1">
              Checklist completo do lançamento pago para gestantes (sábado 30/01/2027, carrinho até
              06/02 e repescagem até 10/02), engenharia da nova VSL e sequência de stories.
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <div className="px-3.5 py-2 rounded-xl bg-[#F5400A] text-white text-xs font-extrabold">
              Dia D · Sábado, 30/01/2027
            </div>
            <span className="text-[11px] font-semibold text-[#F59B0A]">
              Carrinho até 06/02 · Repescagem 10/02
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
          {(
            [
              { id: 'workshop', label: 'Workshop pago 30/01', icon: <Calendar className="w-3.5 h-3.5" /> },
              { id: 'vsl', label: 'Reescrita VSL (VTurb min 18)', icon: <Play className="w-3.5 h-3.5" /> },
              { id: 'stories', label: 'Sequência de stories (12 frames)', icon: <Smartphone className="w-3.5 h-3.5" /> },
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

      {/* TAB 1: WORKSHOP 16/01 */}
      {tab === 'workshop' && (
        <div className="space-y-5">
          {/* Editable Strategy & Budget Parameters */}
          <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#F5400A]">
                  Definições centrais do lançamento
                </span>
                <h2 className="text-lg font-extrabold text-[#000114]">
                  Tema, orçamento, ingresso e projeção do Grupo de gestantes
                </h2>
              </div>
              <span className="text-xs font-bold text-[#646464]">
                Dia D 30/01 · Carrinho até 06/02 · Repescagem 10/02
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[#646464] mb-1">
                  Tema oficial da aula fechada
                </label>
                <input
                  type="text"
                  value={plan.theme}
                  onChange={(e) => setPlan((p) => ({ ...p, theme: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl bg-[#F9F9F9] border border-[#D4D4D8] text-xs font-semibold text-[#000114]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#646464] mb-1">
                  Data, horário e formato
                </label>
                <input
                  type="text"
                  value={plan.eventTime}
                  onChange={(e) => setPlan((p) => ({ ...p, eventTime: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl bg-[#F9F9F9] border border-[#D4D4D8] text-xs font-semibold text-[#000114]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-3">
                <label className="block text-[10px] font-bold uppercase text-[#646464]">
                  Orçamento tráfego (R$)
                </label>
                <input
                  type="number"
                  value={plan.adBudget}
                  onChange={(e) => setPlan((p) => ({ ...p, adBudget: Number(e.target.value) || 0 }))}
                  className="w-full mt-1 bg-white border border-[#D4D4D8] rounded-lg px-2 py-1 text-sm font-extrabold text-[#000114]"
                />
              </div>
              <div className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-3">
                <label className="block text-[10px] font-bold uppercase text-[#646464]">
                  Ingresso aula (R$)
                </label>
                <input
                  type="number"
                  value={plan.ticketPrice}
                  onChange={(e) =>
                    setPlan((p) => ({ ...p, ticketPrice: Number(e.target.value) || 0 }))
                  }
                  className="w-full mt-1 bg-white border border-[#D4D4D8] rounded-lg px-2 py-1 text-sm font-extrabold text-[#000114]"
                />
              </div>
              <div className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-3">
                <label className="block text-[10px] font-bold uppercase text-[#646464]">
                  Meta inscritas
                </label>
                <input
                  type="number"
                  value={plan.targetLeads}
                  onChange={(e) =>
                    setPlan((p) => ({ ...p, targetLeads: Number(e.target.value) || 0 }))
                  }
                  className="w-full mt-1 bg-white border border-[#D4D4D8] rounded-lg px-2 py-1 text-sm font-extrabold text-[#000114]"
                />
              </div>
              <div className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-3">
                <label className="block text-[10px] font-bold uppercase text-[#646464]">
                  Ticket Grupo trimestral (R$)
                </label>
                <input
                  type="number"
                  value={plan.groupOfferPrice}
                  onChange={(e) =>
                    setPlan((p) => ({ ...p, groupOfferPrice: Number(e.target.value) || 0 }))
                  }
                  className="w-full mt-1 bg-white border border-[#D4D4D8] rounded-lg px-2 py-1 text-sm font-extrabold text-[#000114]"
                />
              </div>
              <div className="col-span-2 sm:col-span-1 rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-3">
                <label className="block text-[10px] font-bold uppercase text-[#646464]">
                  Meta vendas Grupo
                </label>
                <input
                  type="number"
                  value={plan.targetGroupSales}
                  onChange={(e) =>
                    setPlan((p) => ({ ...p, targetGroupSales: Number(e.target.value) || 0 }))
                  }
                  className="w-full mt-1 bg-white border border-[#D4D4D8] rounded-lg px-2 py-1 text-sm font-extrabold text-[#000114]"
                />
              </div>
            </div>

            {/* Live Financial Projection Bar */}
            <div className="grid sm:grid-cols-4 gap-3 pt-2">
              <div className="rounded-xl bg-[#000114] text-white p-3.5">
                <p className="text-[10px] uppercase text-[#A4A4A4] font-semibold">CPA alvo inscrita</p>
                <p className="text-xl font-extrabold text-[#F59B0A] mt-0.5">R$ {cplTarget}</p>
                <p className="text-[11px] text-[#D4D4D8]">Ingresso de R$ {plan.ticketPrice} se paga</p>
              </div>
              <div className="rounded-xl bg-[#FFF3EE] border border-[#F5400A]/30 p-3.5">
                <p className="text-[10px] uppercase text-[#9A2506] font-semibold">Receita ingressos</p>
                <p className="text-xl font-extrabold text-[#D64505] mt-0.5">
                  R$ {ticketRevenue.toLocaleString('pt-BR')}
                </p>
                <p className="text-[11px] text-[#7C2D12]">Ajuda a zerar o tráfego</p>
              </div>
              <div className="rounded-xl bg-[#FFF3EE] border border-[#F5400A]/30 p-3.5">
                <p className="text-[10px] uppercase text-[#9A2506] font-semibold">Receita Grupo trimestral</p>
                <p className="text-xl font-extrabold text-[#000114] mt-0.5">
                  R$ {groupRevenue.toLocaleString('pt-BR')}
                </p>
                <p className="text-[11px] text-[#646464]">{plan.targetGroupSales} famílias na turma</p>
              </div>
              <div className="rounded-xl bg-emerald-950 text-white p-3.5">
                <p className="text-[10px] uppercase text-emerald-300 font-semibold">
                  Projeção total · ROAS
                </p>
                <p className="text-xl font-extrabold text-white mt-0.5">
                  R$ {totalRevenue.toLocaleString('pt-BR')}
                </p>
                <p className="text-[11px] text-emerald-300 font-bold">{roasProjected}x sobre tráfego</p>
              </div>
            </div>
          </div>

          {/* 5-Stage Magic Zoom Adapted Checklist */}
          <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#F5400A]">
                  Checklist Magic Zoom adaptado · 5 etapas
                </span>
                <h3 className="text-lg font-extrabold text-[#000114]">
                  Plano de execução de 20/12/2026 até 17/02/2027
                </h3>
              </div>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setShowAddTask((v) => !v)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#000114] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#F59B0A]" />
                  Adicionar tarefa
                </button>
              )}
            </div>

            {/* Progress Bar + Owner Filter Pills */}
            <div className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-3.5 space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-[#000114]">
                <span>
                  Progresso geral: {doneTasks} de {totalTasks} tarefas concluídas
                </span>
                <span className="text-[#F5400A]">{completionPct}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#E4E4E7] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#F5400A] transition-all duration-300"
                  style={{ width: `${completionPct}%` }}
                />
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {(['Todos', ...owners] as const).map((owner) => {
                  const count =
                    owner === 'Todos'
                      ? plan.tasks.filter((t) => !t.done).length
                      : plan.tasks.filter((t) => t.owner === owner && !t.done).length;
                  return (
                    <button
                      key={owner}
                      type="button"
                      onClick={() => setOwnerFilter(owner)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        ownerFilter === owner
                          ? 'bg-[#000114] text-white'
                          : 'bg-white border border-[#D4D4D8] text-[#323232] hover:border-[#F5400A]'
                      }`}
                    >
                      {owner} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {showAddTask && isAdmin && (
              <form
                onSubmit={handleAddTask}
                className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-3.5 grid sm:grid-cols-12 gap-2.5"
              >
                <select
                  value={newTask.week}
                  onChange={(e) =>
                    setNewTask({ ...newTask, week: e.target.value as WorkshopStage })
                  }
                  className="sm:col-span-5 px-2.5 py-2 rounded-lg bg-white border border-[#D4D4D8] text-xs"
                >
                  {WORKSHOP_STAGES.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
                <select
                  value={newTask.category}
                  onChange={(e) =>
                    setNewTask({ ...newTask, category: e.target.value as WorkshopCategory })
                  }
                  className="sm:col-span-3 px-2.5 py-2 rounded-lg bg-white border border-[#D4D4D8] text-xs"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={newTask.owner}
                  onChange={(e) =>
                    setNewTask({ ...newTask, owner: e.target.value as WorkshopOwner })
                  }
                  className="sm:col-span-2 px-2 py-2 rounded-lg bg-white border border-[#D4D4D8] text-xs"
                >
                  {owners.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="Data"
                  value={newTask.dueDate}
                  onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                  className="sm:col-span-2 px-2 py-2 rounded-lg bg-white border border-[#D4D4D8] text-xs"
                />
                <input
                  type="text"
                  required
                  placeholder="Descrição da tarefa do lançamento..."
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  className="sm:col-span-12 px-3 py-2 rounded-lg bg-white border border-[#D4D4D8] text-xs"
                />
                <div className="sm:col-span-12 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddTask(false)}
                    className="px-3 py-1 text-xs text-[#646464] cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded-lg bg-[#F5400A] text-white text-xs font-semibold cursor-pointer"
                  >
                    Salvar
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-4">
              {WORKSHOP_STAGES.map((stage) => {
                const allStageTasks = plan.tasks.filter((t) => t.week === stage);
                const stageTasks =
                  ownerFilter === 'Todos'
                    ? allStageTasks
                    : allStageTasks.filter((t) => t.owner === ownerFilter);
                const stageDone = allStageTasks.filter((t) => t.done).length;

                if (ownerFilter !== 'Todos' && stageTasks.length === 0) return null;

                return (
                  <div
                    key={stage}
                    className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E4E7] pb-2">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#000114]">
                        {stage}
                      </h4>
                      <span className="text-[11px] font-bold text-[#646464]">
                        {stageDone}/{allStageTasks.length} concluídas
                      </span>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {stageTasks.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => toggleTask(t.id)}
                          className={`w-full text-left rounded-lg bg-white border p-2.5 flex items-start gap-2.5 cursor-pointer transition-all ${
                            t.done
                              ? 'border-[#E4E4E7] opacity-60'
                              : 'border-[#E4E4E7] hover:border-[#F5400A]'
                          }`}
                        >
                          {t.done ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          ) : (
                            <Circle className="w-4 h-4 text-[#A4A4A4] shrink-0 mt-0.5" />
                          )}
                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-xs font-semibold leading-snug ${
                                t.done ? 'line-through text-[#646464]' : 'text-[#000114]'
                              }`}
                            >
                              {t.title}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-[10.5px]">
                              <span className="px-1.5 py-0.5 rounded bg-[#FFF3EE] text-[#D64505] font-bold">
                                {t.owner}
                              </span>
                              {t.category && (
                                <span className="px-1.5 py-0.5 rounded bg-[#F4F4F6] text-[#323232] font-semibold">
                                  {t.category}
                                </span>
                              )}
                              <span className="text-[#646464] font-semibold">{t.dueDate}</span>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: VSL REWRITE (DERICK CARNEIRO + 16-WORD SALES LETTER + VTURB MIN 18) */}
      {tab === 'vsl' && (
        <div className="space-y-5">
          {/* Official VSL Links & Live VTurb Snapshot */}
          <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#F5400A]">
                  Materiais oficiais · Drive, Docs, VTurb e Mamaoca
                </span>
                <h2 className="text-lg font-extrabold text-[#000114]">
                  Links da VSL atual, 4 microleads e dados do VTurb
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#FFF5EB] text-[#D64505] text-[11px] font-bold">
                {FERNANDA_VTURB_SNAPSHOT.folder}
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-2.5">
              {FERNANDA_VSL_LINKS.map((lk) => (
                <a
                  key={lk.url}
                  href={lk.url}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl bg-[#F9F9F9] hover:bg-[#FFF5EB] border border-[#E4E4E7] hover:border-[#F5400A]/50 p-3 flex items-center justify-between gap-2 transition-colors"
                >
                  <div>
                    <p className="text-xs font-extrabold text-[#000114]">{lk.label}</p>
                    <p className="text-[11px] text-[#646464]">{lk.note}</p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[#F5400A] shrink-0" />
                </a>
              ))}
            </div>

            <div className="rounded-xl bg-[#000114] text-white p-4 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-[#F59B0A]">
                  Dados coletados no VTurb e Hubla ({FERNANDA_VTURB_SNAPSHOT.hublaAccount})
                </span>
                <span className="text-[11px] text-[#D4D4D8]">
                  Plays registrados: {FERNANDA_VTURB_SNAPSHOT.playsVideoOct21} (21/10) ·{' '}
                  {FERNANDA_VTURB_SNAPSHOT.playsVideoOct17} (17/10)
                </span>
              </div>
              <p className="text-[#E4E4E7] leading-relaxed">{FERNANDA_VTURB_SNAPSHOT.diagnosis}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {FERNANDA_VTURB_SNAPSHOT.ticketTests.map((t) => (
                  <span
                    key={t}
                    className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-[11px] font-semibold text-[#F59B0A]"
                  >
                    Teste ticket: {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* VTurb Drop-Off Diagnosis SVG */}
          <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#D64505] inline-flex items-center gap-1">
                  <TrendingDown className="w-3.5 h-3.5" />
                  Diagnóstico VTurb · Gargalo do minuto 18
                </span>
                <h2 className="text-lg font-extrabold text-[#000114]">
                  Por que a VSL atual perde mães exaustas e como a reescrita resolve
                </h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#FFF3EE] text-[#D64505] text-xs font-bold">
                Conversão no pitch atual: 45% (oferta validada!)
              </span>
            </div>

            {/* Clean Visual Retention Comparison Curve */}
            <div className="rounded-xl bg-[#000114] p-4 text-white">
              <svg viewBox="0 0 720 210" className="w-full h-auto">
                <line x1="50" y1="170" x2="680" y2="170" stroke="#3F3F46" strokeWidth="1" />
                <line x1="50" y1="30" x2="50" y2="170" stroke="#3F3F46" strokeWidth="1" />
                {/* Grid labels */}
                <text x="42" y="38" textAnchor="end" fill="#A4A4A4" fontSize="9">100%</text>
                <text x="42" y="102" textAnchor="end" fill="#A4A4A4" fontSize="9">50%</text>
                <text x="42" y="170" textAnchor="end" fill="#A4A4A4" fontSize="9">0%</text>
                <text x="55" y="188" fill="#A4A4A4" fontSize="9">0 min</text>
                <text x="230" y="188" fill="#F59B0A" fontSize="9.5" fontWeight="700">10 a 12 min (Novo pitch)</text>
                <text x="395" y="188" fill="#F5400A" fontSize="9.5" fontWeight="700">18 min (Queda atual)</text>
                <text x="640" y="188" fill="#A4A4A4" fontSize="9">35 min</text>

                {/* Vertical marker at min 18 */}
                <line x1="415" y1="28" x2="415" y2="170" stroke="#A4A4A4" strokeWidth="1.5" strokeDasharray="4,4" />
                {/* Vertical marker at min 11 (new pitch) */}
                <line x1="255" y1="28" x2="255" y2="170" stroke="#F59B0A" strokeWidth="1.5" strokeDasharray="4,4" />

                {/* Current VSL curve (drops hard at min 18) */}
                <path
                  d="M 50 40 C 110 95, 190 112, 340 124 C 390 128, 412 135, 425 162 L 660 167"
                  fill="none"
                  stroke="#A4A4A4"
                  strokeWidth="2.8"
                />
                <circle cx="415" cy="144" r="5" fill="#F59B0A" stroke="#FFF" strokeWidth="1.5" />
                <text x="426" y="136" fill="#F59B0A" fontSize="9.5" fontWeight="700">
                  Mães saem no min 18 (VSL longa de 30 a 38 min)
                </text>

                {/* New VSL target curve (Derick + 16 words, 12 a 16 min) */}
                <path
                  d="M 50 38 C 100 62, 170 74, 255 86 C 300 92, 330 100, 355 110"
                  fill="none"
                  stroke="#F59B0A"
                  strokeWidth="3.2"
                />
                <circle cx="255" cy="86" r="5.5" fill="#F59B0A" stroke="#000114" strokeWidth="1.5" />
                <text x="264" y="76" fill="#FDE68A" fontSize="9.5" fontWeight="800">
                  Nova VSL 12 a 16 min · Pitch antes da queda!
                </text>
              </svg>
            </div>

            <div className="rounded-xl bg-[#FFF3EE] border border-[#F5400A]/30 p-4 space-y-1">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#D64505]">
                Uma única crença (Evaldo Albuquerque: Carta de vendas de 16 palavras)
              </p>
              <p className="text-sm font-bold text-[#000114] leading-relaxed">
                “{VSL_REWRITE_BLUEPRINT.oneBelief16Words}”
              </p>
            </div>
          </div>

          {/* Derick Carneiro Framework */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#F5400A]">
                Derick Carneiro · Tríade do mecanismo
              </span>
              <h3 className="text-base font-extrabold text-[#000114]">
                Os 3 elos lógicos da nova tese
              </h3>
              <div className="space-y-2.5">
                {VSL_REWRITE_BLUEPRINT.derickTriad.map((item) => (
                  <div
                    key={item.step}
                    className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-3.5 space-y-1"
                  >
                    <p className="text-[10.5px] font-bold uppercase text-[#F5400A]">{item.step}</p>
                    <p className="text-xs font-extrabold text-[#000114]">{item.title}</p>
                    <p className="text-xs text-[#646464] leading-relaxed">{item.copyDirection}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#F5400A]">
                Derick Carneiro · As 3 vendas em 14 minutos
              </span>
              <h3 className="text-base font-extrabold text-[#000114]">
                Arquitetura enxuta de retenção até o pitch
              </h3>
              <div className="space-y-2.5">
                {VSL_REWRITE_BLUEPRINT.threeSalesStructure.map((item) => (
                  <div
                    key={item.sale}
                    className="rounded-xl bg-[#000114] text-white p-3.5 space-y-1"
                  >
                    <p className="text-[10.5px] font-bold uppercase text-[#F59B0A]">{item.sale}</p>
                    <p className="text-xs font-bold text-white">{item.goal}</p>
                    <p className="text-xs text-[#D4D4D8] leading-relaxed">{item.elements}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 10 Questions from 16-Word Sales Letter */}
          <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 space-y-3">
            <h3 className="text-base font-extrabold text-[#000114]">
              As 10 perguntas da Carta de vendas de 16 palavras respondidas para a Fernanda
            </h3>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {VSL_REWRITE_BLUEPRINT.tenQuestions16Words.map((q) => (
                <div
                  key={q}
                  className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-3 text-xs text-[#323232] leading-relaxed"
                >
                  {q}
                </div>
              ))}
            </div>
            <div className="pt-2">
              <label className="block text-xs font-bold text-[#000114] mb-1">
                Notas da reescrita / link do roteiro novo e métricas VTurb:
              </label>
              <textarea
                rows={3}
                value={vslNotes}
                onChange={(e) => setVslNotes(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#F9F9F9] border border-[#D4D4D8] text-xs"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: STORIES SEQUENCE (STORIESTELLING ZAMPRI) */}
      {tab === 'stories' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#F5400A] inline-flex items-center gap-1">
                <Flame className="w-3.5 h-3.5" />
                Manual Storiestelling Zampri · Trilha indireta orgânica (12 frames)
              </span>
              <h2 className="text-lg font-extrabold text-[#000114]">
                Sequência pronta para vender o Grupo de gestantes e acionar o comercial 1:1
              </h2>
              <p className="text-xs text-[#646464] mt-0.5">
                Abre com bastidor orgânico e print (como a Fernanda validou em 13/11), zero tom de
                panfleto e zero hashtags.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {(['pendente', 'aprovado', 'ajustar'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStoriesStatus(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer ${
                    storiesStatus === st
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

          <div className="grid md:grid-cols-2 gap-3.5">
            {STORIES_GESTANTES_SEQUENCE.map((st) => (
              <div
                key={st.frame}
                className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-4 space-y-2.5 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-[#000114] text-[#F59B0A] text-[10.5px] font-extrabold">
                      Story {String(st.frame).padStart(2, '0')} · {st.stage}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyText(`st-${st.frame}`, st.copy)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#646464] hover:text-[#F5400A] cursor-pointer"
                    >
                      {copiedId === `st-${st.frame}` ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          Copiado
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copiar
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] font-semibold text-[#F5400A]">{st.format}</p>
                  <p className="text-xs text-[#646464] italic">{st.visualNote}</p>
                  <div className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-3 text-xs font-medium text-[#000114] leading-relaxed">
                    “{st.copy}”
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-[#000114] text-white p-4 text-xs flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-[#F59B0A] shrink-0" />
            <span>
              <strong>Conexão com o Comercial 1:1:</strong> toda pessoa que responder{' '}
              <strong>GESTANTE</strong> no Story 12 entra imediatamente na planilha da aba{' '}
              <strong>Comercial 1:1 e Direct</strong> usando o Fluxo #3!
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
