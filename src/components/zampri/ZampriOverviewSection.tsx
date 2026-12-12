import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Lock,
  Plus,
  ShieldAlert,
  Target,
  TrendingUp,
  ArrowRight,
  Calendar,
  Sparkles,
  Wallet,
  Compass,
  MessageSquare,
} from 'lucide-react';
import type { Client, NavSection } from '../../types';
import { ZampriMark } from '../BrandMarks';
import {
  INITIAL_ACTION_STEPS,
  INITIAL_BLINDSPOTS,
  type ActionStepItem,
  type BlindspotItem,
} from './fernandaData';
import { useZampriStore } from './useZampriStore';

interface ZampriOverviewSectionProps {
  client: Client;
  isAdmin: boolean;
  onSelectSection: (sec: NavSection) => void;
}

export const ZampriOverviewSection: React.FC<ZampriOverviewSectionProps> = ({
  client,
  isAdmin,
  onSelectSection,
}) => {
  const [steps, setSteps, { syncedCloud }] = useZampriStore<ActionStepItem[]>(
    client.id,
    'action_steps_v1',
    INITIAL_ACTION_STEPS
  );
  const [blindspots, setBlindspots] = useZampriStore<BlindspotItem[]>(
    client.id,
    'blindspots_v1',
    INITIAL_BLINDSPOTS
  );

  const [ownerFilter, setOwnerFilter] = useState<string>('Todos');
  const [showAddStep, setShowAddStep] = useState(false);
  const [newStep, setNewStep] = useState({
    phase: 'Imediato (esta semana)',
    title: '',
    owner: 'Lorena' as ActionStepItem['owner'],
    dueDate: '',
    kpi: '',
  });

  const doneCount = steps.filter((s) => s.done).length;
  const pctDone = steps.length > 0 ? Math.round((doneCount / steps.length) * 100) : 0;

  const filteredSteps =
    ownerFilter === 'Todos' ? steps : steps.filter((s) => s.owner.includes(ownerFilter));

  const toggleStep = (id: string) => {
    setSteps((prev) => prev.map((s) => (s.id === id ? { ...s, done: !s.done } : s)));
  };

  const handleAddStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStep.title.trim()) return;
    setSteps((prev) => [
      {
        id: `act-${Date.now()}`,
        phase: newStep.phase,
        title: newStep.title.trim(),
        owner: newStep.owner,
        dueDate: newStep.dueDate.trim() || 'A definir',
        kpi: newStep.kpi.trim() || 'Concluído',
        done: false,
      },
      ...prev,
    ]);
    setNewStep({
      phase: 'Imediato (esta semana)',
      title: '',
      owner: 'Lorena',
      dueDate: '',
      kpi: '',
    });
    setShowAddStep(false);
  };

  const toggleBlindspot = (id: string) => {
    setBlindspots((prev) => prev.map((b) => (b.id === id ? { ...b, resolved: !b.resolved } : b)));
  };

  const openBlindspots = blindspots.filter((b) => !b.resolved).length;

  return (
    <div className="space-y-6 max-w-[760px] mx-auto pb-12">
      {/* Zampri Executive Hero with official dark wave texture */}
      <div className="rounded-2xl zampri-hero-banner text-[#F9F9F9] p-6 sm:p-7 relative overflow-hidden border border-white/15 shadow-[0_18px_42px_rgba(0,1,20,0.34)]">
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-lg">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold tracking-wide text-[#F59B0A]">
              <ZampriMark className="w-4 h-4" />
              <span className="lowercase font-bold text-white">zampri</span>
              <span>· Operação 2027</span>
              {syncedCloud && (
                <span className="ml-1 px-1.5 py-0.5 rounded bg-[#F59B0A]/20 text-[#F59B0A] text-[10px]">
                  Salvo na nuvem
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-white leading-tight">
              Planejamento e metas: {client.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#E4E4E7] leading-relaxed">
              Central da operação de posicionamento, Workshop 16/01/2027, comercial no Direct,
              anúncios, VSL e financeiro.
            </p>
          </div>

          <div className="rounded-xl bg-black/35 border border-white/15 px-4 py-3 min-w-[175px]">
            <p className="text-[10px] uppercase tracking-wider text-[#D4D4D8] font-semibold">
              Progresso do plano
            </p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-extrabold text-white">{pctDone}%</span>
              <span className="text-xs text-[#F59B0A] font-semibold">
                {doneCount}/{steps.length} passos
              </span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${pctDone}%`,
                  background: 'linear-gradient(90deg, #F5400A 0%, #F59B0A 100%)',
                }}
              />
            </div>
          </div>
        </div>

        {/* Clean 2x3 KPI Grid (breathable, zero cramped AI strip) */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 gap-3 mt-5 pt-5 border-t border-white/12">
          <div className="rounded-xl bg-black/30 border border-white/12 p-3">
            <p className="text-[10px] uppercase tracking-wider text-[#D4D4D8] font-semibold">
              Marco contrato
            </p>
            <p className="text-base font-extrabold text-white mt-0.5">4 / 10 vendas</p>
            <p className="text-[11px] text-[#F59B0A]">Faltam 6 p/ sociedade</p>
          </div>
          <div className="rounded-xl bg-black/30 border border-white/12 p-3">
            <p className="text-[10px] uppercase tracking-wider text-[#D4D4D8] font-semibold">
              Workshop pago
            </p>
            <p className="text-base font-extrabold text-white mt-0.5">16/01/2027</p>
            <p className="text-[11px] text-[#E4E4E7]">Meta: 160+ gestantes</p>
          </div>
          <div className="rounded-xl bg-black/30 border border-white/12 p-3">
            <p className="text-[10px] uppercase tracking-wider text-[#D4D4D8] font-semibold">
              Comercial
            </p>
            <p className="text-base font-extrabold text-white mt-0.5">20 DMs / dia</p>
            <p className="text-[11px] text-[#E4E4E7]">Curso · Consulta · Grupo</p>
          </div>
          <div className="rounded-xl bg-black/30 border border-white/12 p-3">
            <p className="text-[10px] uppercase tracking-wider text-[#D4D4D8] font-semibold">
              Meta VSL VTurb
            </p>
            <p className="text-base font-extrabold text-white mt-0.5">&gt;70% no 1º min</p>
            <p className="text-[11px] text-[#F59B0A]">Cortar queda do min 18</p>
          </div>
          <div className="col-span-2 rounded-xl bg-black/30 border border-[#F59B0A]/35 p-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-[#D4D4D8] font-semibold">
                Repasses Hubla
              </p>
              <p className="text-base font-extrabold text-[#F59B0A] mt-0.5">
                4 vendas pendentes de envio
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectSection('zampri_finance')}
              className="px-3 py-1.5 rounded-lg bg-[#F5400A] hover:bg-[#F59B0A] hover:text-[#000114] text-white text-xs font-bold cursor-pointer transition-colors"
            >
              Ver financeiro
            </button>
          </div>
        </div>
      </div>

      {/* Quick Action Cards (clean 2x2 editorial grid) */}
      <div className="grid sm:grid-cols-2 gap-3.5">
        {[
          {
            sec: 'zampri_positioning' as NavSection,
            icon: <Compass className="w-4 h-4 text-[#F5400A]" />,
            title: 'Posicionamento 2027',
            desc: 'Mapa de 4 quadrantes com 15 perfis, votação de nomes e manifesto.',
          },
          {
            sec: 'zampri_launch' as NavSection,
            icon: <Calendar className="w-4 h-4 text-[#F5400A]" />,
            title: 'Workshop 16/01/2027',
            desc: 'Cronograma de 4 semanas, orçamento, VSL e sequência de 12 stories.',
          },
          {
            sec: 'zampri_sales' as NavSection,
            icon: <MessageSquare className="w-4 h-4 text-[#F5400A]" />,
            title: 'Comercial',
            desc: 'Atendimento no Direct, planilha CRM, conversão e matrícula.',
          },
          {
            sec: 'zampri_finance' as NavSection,
            icon: <Wallet className="w-4 h-4 text-[#F5400A]" />,
            title: 'Financeiro',
            desc: '4 vendas Hubla pendentes, divisão de lucros e comprovantes.',
          },
        ].map((card) => (
          <button
            key={card.sec}
            type="button"
            onClick={() => onSelectSection(card.sec)}
            className="text-left rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] hover:border-[#F5400A] p-4 shadow-xs transition-all group cursor-pointer flex flex-col justify-between gap-2.5"
          >
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-[#FFF3EE] flex items-center justify-center">
                {card.icon}
              </div>
              <ArrowRight className="w-4 h-4 text-[#A4A4A4] group-hover:text-[#F5400A] group-hover:translate-x-0.5 transition-all" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#000114]">{card.title}</h3>
              <p className="text-xs text-[#646464] mt-1 leading-relaxed">{card.desc}</p>
            </div>
          </button>
        ))}
      </div>

      {/* Actionable Plan & KPIs */}
      <div className="rounded-2xl bg-white/96 border border-white/80 shadow-[0_10px_28px_rgba(0,1,20,0.12)] p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#F5400A]">
              Execução até janeiro de 2027
            </span>
            <h2 className="text-xl font-extrabold text-[#000114] tracking-tight">
              Passos acionáveis, responsáveis e KPIs
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {['Todos', 'Lorena', 'Matheus', 'Fernanda', 'Comercial'].map((owner) => (
              <button
                key={owner}
                type="button"
                onClick={() => setOwnerFilter(owner)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  ownerFilter === owner
                    ? 'bg-[#000114] text-white'
                    : 'bg-[#F4F4F6] text-[#323232] hover:bg-[#E8E8EC]'
                }`}
              >
                {owner}
              </button>
            ))}
            {isAdmin && (
              <button
                type="button"
                onClick={() => setShowAddStep((v) => !v)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F5400A] hover:bg-[#D63606] text-white text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Novo passo
              </button>
            )}
          </div>
        </div>

        {showAddStep && isAdmin && (
          <form
            onSubmit={handleAddStep}
            className="rounded-xl bg-[#F9F9F9] border border-[#E4E4E7] p-4 grid sm:grid-cols-12 gap-3"
          >
            <input
              type="text"
              required
              placeholder="Descrição do passo acionável..."
              value={newStep.title}
              onChange={(e) => setNewStep({ ...newStep, title: e.target.value })}
              className="sm:col-span-6 px-3 py-2 rounded-lg bg-white border border-[#D4D4D8] text-xs"
            />
            <select
              value={newStep.owner}
              onChange={(e) =>
                setNewStep({ ...newStep, owner: e.target.value as ActionStepItem['owner'] })
              }
              className="sm:col-span-2 px-2.5 py-2 rounded-lg bg-white border border-[#D4D4D8] text-xs"
            >
              <option value="Lorena">Lorena</option>
              <option value="Matheus">Matheus</option>
              <option value="Fernanda">Fernanda</option>
              <option value="Comercial">Comercial</option>
              <option value="Lorena + Matheus">Lorena + Matheus</option>
            </select>
            <input
              type="text"
              placeholder="Prazo (ex: 20/12)"
              value={newStep.dueDate}
              onChange={(e) => setNewStep({ ...newStep, dueDate: e.target.value })}
              className="sm:col-span-2 px-3 py-2 rounded-lg bg-white border border-[#D4D4D8] text-xs"
            />
            <input
              type="text"
              placeholder="KPI alvo"
              value={newStep.kpi}
              onChange={(e) => setNewStep({ ...newStep, kpi: e.target.value })}
              className="sm:col-span-2 px-3 py-2 rounded-lg bg-white border border-[#D4D4D8] text-xs"
            />
            <div className="sm:col-span-12 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddStep(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-[#646464] hover:bg-[#E4E4E7] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-[#000114] text-white text-xs font-semibold cursor-pointer"
              >
                Salvar passo
              </button>
            </div>
          </form>
        )}

        <div className="space-y-2">
          {filteredSteps.map((step) => (
            <div
              key={step.id}
              onClick={() => toggleStep(step.id)}
              className={`rounded-xl border p-3.5 flex items-start gap-3 transition-all cursor-pointer ${
                step.done
                  ? 'bg-[#F9F9F9] border-[#E4E4E7] opacity-70'
                  : 'bg-white border-[#E4E4E7] hover:border-[#F5400A]/50'
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {step.done ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ) : (
                  <Circle className="w-5 h-5 text-[#A4A4A4]" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded-md bg-[#000114] text-[#F59B0A] text-[10px] font-bold">
                    {step.phase}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[#FFF3EE] text-[#D64505] text-[10px] font-bold">
                    {step.owner}
                  </span>
                  <span className="text-[11px] text-[#646464] font-medium">
                    Prazo: {step.dueDate}
                  </span>
                </div>
                <p
                  className={`text-sm font-semibold ${
                    step.done ? 'line-through text-[#646464]' : 'text-[#000114]'
                  }`}
                >
                  {step.title}
                </p>
                <p className="text-xs text-[#646464] mt-1 flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-[#F5400A] shrink-0" />
                  <span>KPI: {step.kpi}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Private Admin Panel: Blindspots & Fears from the Last 5 Meetings */}
      {isAdmin && (
        <div className="rounded-2xl bg-[#000114] text-[#F9F9F9] border border-[#F5400A]/35 p-5 sm:p-6 space-y-4 shadow-lg">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F5400A]/25 border border-[#F5400A]/40 text-[10.5px] font-bold uppercase tracking-wider text-[#F59B0A] mb-2">
                <Lock className="w-3 h-3" />
                Só Lorena e Matheus veem · Auditoria das últimas 5 reuniões
              </div>
              <h2 className="text-xl font-extrabold text-white tracking-tight">
                O que não podemos deixar passar: medos e travas da Fernanda
              </h2>
              <p className="text-xs text-[#D4D4D8] mt-1">
                Cruzamento das reuniões de 31/10, 02/11, 07/11, 13/11, 14/11 e 07/12/2026 com a
                trava exata de proteção em cada ponto.
              </p>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-white/10 text-xs font-bold text-[#F59B0A] inline-flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              {openBlindspots} pontos ativos de atenção
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-3">
            {blindspots.map((item) => (
              <div
                key={item.id}
                className={`rounded-xl border p-4 space-y-2 transition-all ${
                  item.resolved
                    ? 'bg-white/4 border-white/10 opacity-60'
                    : item.severity === 'critico'
                      ? 'bg-[#F5400A]/15 border-[#F5400A]/50'
                      : 'bg-white/6 border-white/15'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        item.severity === 'critico'
                          ? 'bg-[#F5400A] text-white'
                          : item.severity === 'alto'
                            ? 'bg-[#F59B0A] text-[#000114]'
                            : 'bg-white/15 text-white'
                      }`}
                    >
                      {item.severity}
                    </span>
                    <span className="text-[11px] text-[#A4A4A4] font-medium">
                      {item.meetingDate}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleBlindspot(item.id)}
                    className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
                  >
                    {item.resolved ? 'Reabrir' : 'Blindado ✓'}
                  </button>
                </div>

                <h3 className="text-sm font-bold text-white leading-snug">{item.fearTitle}</h3>
                <p className="text-xs text-[#D4D4D8] leading-relaxed">{item.evidence}</p>
                <div className="rounded-lg bg-black/35 border border-white/10 p-2.5 text-xs text-[#FDE68A] leading-relaxed flex items-start gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#F59B0A] shrink-0 mt-0.5" />
                  <span>
                    <strong>Trava na plataforma:</strong> {item.protectionAction}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-white/5 border border-white/10 p-3.5 text-xs text-[#D4D4D8] flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#F59B0A]" />
              <strong>Lembrete de ouro da reunião de 07/12:</strong> Fernanda prioriza esforço e
              clareza semanal acima de metas financeiras rígidas que geram culpa.
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
