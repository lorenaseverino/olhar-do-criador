import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Circle,
  Copy,
  KeyRound,
  Lock,
  Plus,
  ShieldAlert,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Client, NavSection } from '../../types';
import { ZampriMark } from '../BrandMarks';
import zampriCyborgHead from '../../assets/zampri/zampri-cyborg-profile.jpg';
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
  onClientUpdated?: (updated: Client) => void;
}

export const ZampriOverviewSection: React.FC<ZampriOverviewSectionProps> = ({
  client,
  isAdmin,
  onSelectSection,
  onClientUpdated,
}) => {
  const [steps, setSteps, { syncedCloud }] = useZampriStore<ActionStepItem[]>(
    client.id,
    'action_steps_v2',
    INITIAL_ACTION_STEPS
  );
  const [blindspots, setBlindspots] = useZampriStore<BlindspotItem[]>(
    client.id,
    'blindspots_v2',
    INITIAL_BLINDSPOTS
  );

  const [ownerFilter, setOwnerFilter] = useState<string>('Todos');
  const [inviteDraft, setInviteDraft] = useState<string>(client.invite_code ?? '');
  const [savingInvite, setSavingInvite] = useState(false);
  const [inviteFeedback, setInviteFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [copiedInviteLink, setCopiedInviteLink] = useState(false);

  useEffect(() => {
    setInviteDraft(client.invite_code ?? '');
  }, [client.invite_code, client.id]);

  const handleSaveInviteCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inviteDraft.trim().toUpperCase();
    if (!cleaned) {
      setInviteFeedback({ type: 'err', text: 'Digite um código de convite antes de salvar.' });
      return;
    }
    setSavingInvite(true);
    setInviteFeedback(null);
    try {
      const { data, error } = await supabase
        .from('clients')
        .update({ invite_code: cleaned })
        .eq('id', client.id)
        .select('*')
        .single();
      if (error) throw error;
      if (data) {
        onClientUpdated?.(data as Client);
      }
      setInviteDraft(cleaned);
      setInviteFeedback({
        type: 'ok',
        text: `Código atualizado no banco para ${cleaned}.`,
      });
    } catch (err) {
      setInviteFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Erro ao atualizar código de convite.',
      });
    } finally {
      setSavingInvite(false);
    }
  };

  const handleCopyInviteLink = async () => {
    const activeCode = (client.invite_code || inviteDraft).trim().toUpperCase();
    if (!activeCode) return;
    const base = `${window.location.origin}${window.location.pathname}`;
    const url = `${base}?brand=zampri&client=${encodeURIComponent(client.slug)}&invite=${encodeURIComponent(activeCode)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedInviteLink(true);
      window.setTimeout(() => setCopiedInviteLink(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };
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
      {/* Zampri Evolution Hero featuring the Cyborg Head */}
      <div className="rounded-2xl zampri-hero-banner text-[#F9F9F9] p-6 sm:p-7 relative overflow-hidden border border-white/15 shadow-[0_18px_42px_rgba(0,1,20,0.34)]">
        <img
          src={zampriCyborgHead}
          alt=""
          aria-hidden="true"
          className="hidden sm:block pointer-events-none select-none absolute right-0 top-0 h-full w-[240px] object-cover object-left opacity-60 mix-blend-lighten"
          style={{
            maskImage: 'linear-gradient(to left, rgba(0,0,0,0.95) 45%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to left, rgba(0,0,0,0.95) 45%, transparent 100%)',
          }}
        />

        <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-md">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-semibold tracking-wide text-[#F59B0A]">
              <ZampriMark className="w-4 h-4" />
              <span className="lowercase font-bold text-white">zampri</span>
              <span>· {client.name}</span>
              {syncedCloud && (
                <span className="ml-1 px-1.5 py-0.5 rounded bg-[#F59B0A]/20 text-[#F59B0A] text-[10px]">
                  Nuvem ativa
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-white leading-tight">
              Evolução e próximos passos
            </h1>
            <p className="text-xs sm:text-sm text-[#E4E4E7] leading-relaxed">
              Área única com a evolução da operação e o que cada pessoa precisa fazer agora,
              sincronizada com as reuniões (segunda 09h e sábado 08h BRT) e com o grupo Funil.
            </p>
          </div>

          <div className="rounded-xl bg-black/55 backdrop-blur-xs border border-white/20 px-4 py-3 min-w-[168px]">
            <p className="text-[10px] uppercase tracking-wider text-[#D4D4D8] font-semibold">
              Evolução atual
            </p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-extrabold text-white">{pctDone}%</span>
              <span className="text-xs text-[#F59B0A] font-semibold">
                {doneCount}/{steps.length} feitas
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

        {/* Clean 2x2 Operational Snapshot */}
        <div className="relative z-10 grid grid-cols-2 gap-3 mt-5 pt-5 border-t border-white/15">
          <div className="rounded-xl bg-black/45 border border-white/12 p-3">
            <p className="text-[10px] uppercase tracking-wider text-[#D4D4D8] font-semibold">
              Vendas e contrato
            </p>
            <p className="text-base font-extrabold text-white mt-0.5">4 / 10 vendas Hubla</p>
            <p className="text-[11px] text-[#F59B0A]">4 repasses pendentes · faltam 6</p>
          </div>
          <div className="rounded-xl bg-black/45 border border-white/12 p-3">
            <p className="text-[10px] uppercase tracking-wider text-[#D4D4D8] font-semibold">
              Tráfego e VTurb
            </p>
            <p className="text-base font-extrabold text-white mt-0.5">3 de 11 anúncios venderam</p>
            <p className="text-[11px] text-[#E4E4E7]">245 plays · CPM médio R$ 43,22</p>
          </div>
          <div className="rounded-xl bg-black/45 border border-white/12 p-3">
            <p className="text-[10px] uppercase tracking-wider text-[#D4D4D8] font-semibold">
              Próximo lançamento
            </p>
            <p className="text-base font-extrabold text-white mt-0.5">Workshop 30/01/2027</p>
            <p className="text-[11px] text-[#E4E4E7]">Gestantes → Grupo trimestral · R$ 997</p>
          </div>
          <div className="rounded-xl bg-black/45 border border-[#F59B0A]/40 p-3 flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] uppercase tracking-wider text-[#D4D4D8] font-semibold">
                Agenda fixa (BRT)
              </p>
              <p className="text-sm font-extrabold text-[#F59B0A] mt-0.5">Seg 09h · Sáb 08h</p>
              <p className="text-[11px] text-[#E4E4E7]">Grupo Funil sincronizado</p>
            </div>
            <button
              type="button"
              onClick={() => onSelectSection('zampri_finance')}
              className="px-2.5 py-1.5 rounded-lg bg-[#F5400A] hover:bg-[#F59B0A] hover:text-[#000114] text-white text-[11px] font-bold cursor-pointer transition-colors shrink-0"
            >
              Repasses
            </button>
          </div>
        </div>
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
            {['Todos', 'Matheus', 'Lorena', 'Fernanda', 'Editores', 'Comercial'].map((owner) => (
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
              <option value="Editores">Editores</option>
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

      {/* Private Admin Panel: Client First-Access Invite Code */}
      {isAdmin && (
        <div className="rounded-2xl bg-[#000114] text-[#F9F9F9] border border-[#F59B0A]/35 p-4 sm:p-5 space-y-3 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#F5400A]/25 border border-[#F5400A]/40 text-[10px] font-bold uppercase tracking-wider text-[#F59B0A]">
                <Lock className="w-3 h-3" />
                Só Admin vê · Acesso da cliente
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                  client.user_id
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/35'
                    : 'bg-[#F59B0A]/20 text-[#F59B0A] border border-[#F59B0A]/35'
                }`}
              >
                {client.user_id ? 'Conta ativada pela cliente' : 'Aguardando primeiro acesso'}
              </span>
            </div>
            <span className="text-[11px] text-[#D4D4D8] font-mono">{client.client_email}</span>
          </div>

          {!client.user_id ? (
            <form
              onSubmit={handleSaveInviteCode}
              className="flex flex-wrap items-center gap-2.5 pt-1"
            >
              <div className="flex items-center gap-2 text-xs text-[#D4D4D8]">
                <KeyRound className="w-4 h-4 text-[#F59B0A] shrink-0" />
                <span>Código no banco:</span>
                <strong className="font-mono text-white px-2 py-0.5 rounded bg-white/10">
                  {client.invite_code || 'Sem código'}
                </strong>
              </div>

              <div className="flex flex-wrap items-center gap-2 ml-auto">
                <input
                  type="text"
                  value={inviteDraft}
                  onChange={(e) => {
                    setInviteDraft(e.target.value.toUpperCase());
                    setInviteFeedback(null);
                  }}
                  placeholder="FERPROSPERA27"
                  aria-label="Editar código de convite"
                  className="w-40 px-3 py-1.5 rounded-lg bg-white/10 border border-white/20 text-xs font-mono uppercase text-white placeholder:text-white/40 focus:outline-none focus:border-[#F59B0A]"
                />
                <button
                  type="submit"
                  disabled={savingInvite}
                  className="px-3 py-1.5 rounded-lg bg-[#F5400A] hover:bg-[#D63606] disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                >
                  {savingInvite ? 'Salvando...' : 'Salvar código'}
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyInviteLink()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer"
                >
                  {copiedInviteLink ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-300" />
                      Link copiado
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#F59B0A]" />
                      Copiar link
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <p className="text-xs text-[#D4D4D8]">
              A cliente já ativou a conta e faz login normalmente com e-mail e senha na aba Já tenho
              acesso.
            </p>
          )}

          {inviteFeedback && (
            <div
              className={`px-3 py-2 rounded-lg text-xs font-medium ${
                inviteFeedback.type === 'ok'
                  ? 'bg-emerald-500/15 border border-emerald-500/35 text-emerald-200'
                  : 'bg-[#F5400A]/20 border border-[#F5400A]/45 text-[#FDE68A]'
              }`}
            >
              {inviteFeedback.text}
            </div>
          )}
        </div>
      )}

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
