import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  Menu,
  Loader2,
  Sparkles,
  KeyRound,
  RefreshCw,
  Bell,
  FileText,
  Layers,
  Youtube,
  Megaphone,
} from 'lucide-react';
import { supabase } from './lib/supabase';
import type {
  ChecklistItem,
  Client,
  ClientCollaborator,
  CommercialGoalItem,
  ContentMetricItem,
  CurationItem,
  EditorialCalendarPost,
  FeedbackItem,
  IdeaBoxItem,
  KickoffAnswer,
  KickoffQuestion,
  NavSection,
  NotificationItem,
  ReferenceItem,
  ScriptItem,
} from './types';
import { PROJECT_DOC_CATEGORIES } from './types';
import { AuthScreen } from './components/AuthScreen';
import { Sidebar } from './components/Sidebar';
import { OverviewSection } from './components/OverviewSection';
import { EditorialEmbroideryHome } from './components/EditorialEmbroideryHome';
import { NotificationsSection } from './components/NotificationsSection';
import { MetricsCommercialSection } from './components/MetricsCommercialSection';
import { ChecklistSection } from './components/ChecklistSection';
import { ProjectDocsSection } from './components/ProjectDocsSection';
import { KickoffSection } from './components/KickoffSection';
import { CurationsSection } from './components/CurationsSection';
import { ScriptsSection, type ScriptsViewTab } from './components/ScriptsSection';
import { FeedbacksSection } from './components/FeedbacksSection';
import { IdeaBoxSection } from './components/IdeaBoxSection';
import { ReferencesSection } from './components/ReferencesSection';
import { LorenaBrandHubSection } from './components/LorenaBrandHubSection';
import { ChangePasswordModal, NewClientModal } from './components/Modals';
import { MonsteraPenIcon } from './components/BrandMarks';

export const App: React.FC = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [isAdmin, setIsAdmin] = useState(false);
  const [collaborators, setCollaborators] = useState<ClientCollaborator[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [loadingWorkspace, setLoadingWorkspace] = useState(false);
  const [loadingClientData, setLoadingClientData] = useState(false);
  const activeLoadSeqRef = useRef(0);
  const [inlineInviteCode, setInlineInviteCode] = useState('');
  const [claimingInline, setClaimingInline] = useState(false);
  const [inlineClaimError, setInlineClaimError] = useState<string | null>(null);

  const [activeSection, setActiveSection] = useState<NavSection>('overview');
  const [scriptsInitialTab, setScriptsInitialTab] = useState<ScriptsViewTab | undefined>(undefined);
  const [focusScriptId, setFocusScriptId] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNewClientModal, setShowNewClientModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  const [questions, setQuestions] = useState<KickoffQuestion[]>([]);
  const [answersMap, setAnswersMap] = useState<Record<number, KickoffAnswer>>({});
  const [curations, setCurations] = useState<CurationItem[]>([]);
  const [scripts, setScripts] = useState<ScriptItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([]);
  const [references, setReferences] = useState<ReferenceItem[]>([]);
  const [contentMetrics, setContentMetrics] = useState<ContentMetricItem[]>([]);
  const [commercialGoals, setCommercialGoals] = useState<CommercialGoalItem[]>([]);
  const [calendarPosts, setCalendarPosts] = useState<EditorialCalendarPost[]>([]);
  const [ideaBoxItems, setIdeaBoxItems] = useState<IdeaBoxItem[]>([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthReady(true);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const loadClientsAndRole = useCallback(async (userId: string) => {
    setLoadingWorkspace(true);

    const pendingCode = window.sessionStorage.getItem('olhar_pending_invite_code');
    if (pendingCode) {
      window.sessionStorage.removeItem('olhar_pending_invite_code');
      await supabase.rpc('claim_client_invite', { p_invite_code: pendingCode });
    }

    const [{ data: adminRow }, { data: clientRows }, { data: collabRows }] = await Promise.all([
      supabase.from('admin_users').select('user_id').eq('user_id', userId).maybeSingle(),
      supabase.from('clients').select('*').order('created_at', { ascending: true }),
      supabase.from('client_collaborators').select('*').eq('user_id', userId),
    ]);

    const adminFlag = Boolean(adminRow);
    setIsAdmin(adminFlag);
    setCollaborators((collabRows as ClientCollaborator[] | null) ?? []);

    const list = (clientRows as Client[] | null) ?? [];
    setClients(list);
    const params = new URLSearchParams(window.location.search);
    const urlSlug = params.get('client')?.trim();
    const storedSlug = window.localStorage.getItem('olhar_last_client_slug')?.trim();
    const preferredClient =
      (urlSlug ? list.find((c) => c.slug === urlSlug) : undefined) ??
      (storedSlug ? list.find((c) => c.slug === storedSlug) : undefined) ??
      list[0] ??
      null;
    setSelectedClient((prev) => {
      if (prev && list.some((c) => c.id === prev.id)) {
        return list.find((c) => c.id === prev.id) ?? preferredClient;
      }
      return preferredClient;
    });
    if (preferredClient?.slug === 'diandra-santos') {
      setActiveSection(adminFlag ? 'checklist' : 'overview');
    }
    setLoadingWorkspace(false);
  }, []);

  useEffect(() => {
    if (session?.user?.id) {
      void loadClientsAndRole(session.user.id);
    } else {
      setIsAdmin(false);
      setCollaborators([]);
      setClients([]);
      setSelectedClient(null);
    }
  }, [session?.user?.id, loadClientsAndRole]);

  const activeCollaborator = useMemo(() => {
    if (isAdmin || !selectedClient) return null;
    if (selectedClient.user_id && selectedClient.user_id === session?.user?.id) return null;
    return collaborators.find((c) => c.client_id === selectedClient.id) ?? null;
  }, [isAdmin, selectedClient, session?.user?.id, collaborators]);

  const isCollaborator = Boolean(activeCollaborator);

  useEffect(() => {
    if (
      isCollaborator &&
      (activeSection === 'kickoff' ||
        activeSection === 'feedbacks' ||
        activeSection === 'checklist')
    ) {
      setActiveSection('overview');
    } else if (selectedClient?.slug === 'diandra-santos' && activeSection === 'checklist' && !isAdmin) {
      setActiveSection('overview');
    }
  }, [isCollaborator, isAdmin, activeSection, selectedClient?.slug]);

  const loadClientData = useCallback(
    async (
      clientId: number,
      restrictSensitive = false,
      clearFirst = false,
      skipChecklist = false
    ) => {
      const seq = ++activeLoadSeqRef.current;
      if (clearFirst) {
        setLoadingClientData(true);
        setQuestions([]);
        setAnswersMap({});
        setCurations([]);
        setScripts([]);
        setNotifications([]);
        setReferences([]);
        setFeedbacks([]);
        setChecklistItems([]);
        setContentMetrics([]);
        setCommercialGoals([]);
        setCalendarPosts([]);
        setIdeaBoxItems([]);
      }
      const [cRes, sRes, nRes, rRes, qRes, aRes, fRes, chRes, mRes, gRes, calRes, ideaRes] = await Promise.all([
        supabase
          .from('curations')
          .select('*')
          .eq('client_id', clientId)
          .order('sort_order', { ascending: true })
          .order('id', { ascending: true }),
        supabase
          .from('scripts')
          .select('*')
          .eq('client_id', clientId)
          .order('sort_order', { ascending: true })
          .order('id', { ascending: true }),
        supabase
          .from('notifications')
          .select('*')
          .eq('client_id', clientId)
          .order('created_at', { ascending: false })
          .limit(120),
        supabase
          .from('references_items')
          .select('*')
          .eq('client_id', clientId)
          .order('sort_order', { ascending: true })
          .order('id', { ascending: true }),
        restrictSensitive
          ? Promise.resolve({ data: [] })
          : supabase
              .from('kickoff_questions')
              .select('*')
              .eq('client_id', clientId)
              .order('question_order', { ascending: true }),
        restrictSensitive
          ? Promise.resolve({ data: [] })
          : supabase.from('kickoff_answers').select('*').eq('client_id', clientId),
        restrictSensitive
          ? Promise.resolve({ data: [] })
          : supabase
              .from('feedback_items')
              .select('*')
              .eq('client_id', clientId)
              .order('sort_order', { ascending: true })
              .order('created_at', { ascending: false }),
        restrictSensitive || skipChecklist
          ? Promise.resolve({ data: [] })
          : supabase
              .from('checklist_items')
              .select('*')
              .eq('client_id', clientId)
              .order('sort_order', { ascending: true })
              .order('id', { ascending: true }),
        supabase
          .from('content_metrics')
          .select('*')
          .eq('client_id', clientId)
          .order('sort_order', { ascending: true })
          .order('id', { ascending: true }),
        supabase
          .from('commercial_goals')
          .select('*')
          .eq('client_id', clientId)
          .order('sort_order', { ascending: true })
          .order('id', { ascending: true }),
        supabase
          .from('editorial_calendar_posts')
          .select('*')
          .eq('client_id', clientId)
          .order('post_date', { ascending: true })
          .order('sort_order', { ascending: true })
          .order('id', { ascending: true }),
        supabase
          .from('idea_box_items')
          .select('*')
          .eq('client_id', clientId)
          .order('created_at', { ascending: false }),
      ]);

      if (seq !== activeLoadSeqRef.current) {
        return;
      }

      setQuestions((qRes.data as KickoffQuestion[] | null) ?? []);

      const map: Record<number, KickoffAnswer> = {};
      for (const ans of (aRes.data as KickoffAnswer[] | null) ?? []) {
        map[ans.question_id] = ans;
      }
      setAnswersMap(map);

      setCurations((cRes.data as CurationItem[] | null) ?? []);
      setScripts((sRes.data as ScriptItem[] | null) ?? []);
      setNotifications((nRes.data as NotificationItem[] | null) ?? []);
      setReferences((rRes.data as ReferenceItem[] | null) ?? []);
      setFeedbacks((fRes.data as FeedbackItem[] | null) ?? []);
      setChecklistItems((chRes.data as ChecklistItem[] | null) ?? []);
      setContentMetrics((mRes.data as ContentMetricItem[] | null) ?? []);
      setCommercialGoals((gRes.data as CommercialGoalItem[] | null) ?? []);
      setCalendarPosts((calRes.data as EditorialCalendarPost[] | null) ?? []);
      setIdeaBoxItems((ideaRes.data as IdeaBoxItem[] | null) ?? []);
      setLoadingClientData(false);
    },
    []
  );

  useEffect(() => {
    if (selectedClient?.id) {
      void loadClientData(
        selectedClient.id,
        isCollaborator,
        true,
        selectedClient.slug === 'diandra-santos' && !isAdmin
      );
    }
  }, [selectedClient?.id, selectedClient?.slug, isCollaborator, isAdmin, loadClientData]);

  const selectedClientId = selectedClient?.id ?? null;

  const safeQuestions = useMemo(
    () => (selectedClientId ? questions.filter((q) => q.client_id === selectedClientId) : []),
    [questions, selectedClientId]
  );
  const safeCurations = useMemo(
    () => (selectedClientId ? curations.filter((c) => c.client_id === selectedClientId) : []),
    [curations, selectedClientId]
  );
  const safeScripts = useMemo(
    () => (selectedClientId ? scripts.filter((s) => s.client_id === selectedClientId) : []),
    [scripts, selectedClientId]
  );
  const safeNotifications = useMemo(
    () => (selectedClientId ? notifications.filter((n) => n.client_id === selectedClientId) : []),
    [notifications, selectedClientId]
  );
  const safeFeedbacks = useMemo(
    () => (selectedClientId ? feedbacks.filter((f) => f.client_id === selectedClientId) : []),
    [feedbacks, selectedClientId]
  );
  const safeChecklistItems = useMemo(
    () => (selectedClientId ? checklistItems.filter((i) => i.client_id === selectedClientId) : []),
    [checklistItems, selectedClientId]
  );
  const safeReferences = useMemo(
    () => (selectedClientId ? references.filter((r) => r.client_id === selectedClientId) : []),
    [references, selectedClientId]
  );
  const safeContentMetrics = useMemo(
    () => (selectedClientId ? contentMetrics.filter((m) => m.client_id === selectedClientId) : []),
    [contentMetrics, selectedClientId]
  );
  const safeCommercialGoals = useMemo(
    () => (selectedClientId ? commercialGoals.filter((g) => g.client_id === selectedClientId) : []),
    [commercialGoals, selectedClientId]
  );
  const safeCalendarPosts = useMemo(
    () => (selectedClientId ? calendarPosts.filter((p) => p.client_id === selectedClientId) : []),
    [calendarPosts, selectedClientId]
  );
  const safeIdeaBoxItems = useMemo(
    () => (selectedClientId ? ideaBoxItems.filter((i) => i.client_id === selectedClientId) : []),
    [ideaBoxItems, selectedClientId]
  );

  const projectDocs = useMemo(
    () =>
      safeReferences.filter(
        (r) =>
          (PROJECT_DOC_CATEGORIES as readonly string[]).includes(r.category) &&
          (!isCollaborator || r.category !== 'Contrato')
      ),
    [safeReferences, isCollaborator]
  );

  const creativeReferences = useMemo(
    () =>
      safeReferences.filter(
        (r) => !(PROJECT_DOC_CATEGORIES as readonly string[]).includes(r.category)
      ),
    [safeReferences]
  );

  const isDiandraClient = selectedClient?.slug === 'diandra-santos';
  const skipChecklistForClient = isDiandraClient && !isAdmin;

  const adScripts = useMemo(
    () => safeScripts.filter((s) => s.category === 'Anúncio'),
    [safeScripts]
  );

  const carouselScripts = useMemo(
    () => safeScripts.filter((s) => s.category === 'Carrossel'),
    [safeScripts]
  );

  const youtubeScripts = useMemo(
    () => safeScripts.filter((s) => s.category === 'YouTube'),
    [safeScripts]
  );

  const organicScripts = useMemo(
    () =>
      safeScripts.filter((s) =>
        isDiandraClient
          ? s.category !== 'Anúncio' && s.category !== 'Carrossel' && s.category !== 'YouTube'
          : s.category !== 'Anúncio'
      ),
    [safeScripts, isDiandraClient]
  );

  const counts = useMemo(() => {
    const answeredKickoff = safeQuestions.filter(
      (q) => (answersMap[q.id]?.answer_text ?? '').trim().length > 0
    ).length;
    const scriptsToApprove = organicScripts.filter((s) => s.status === 'aprovacao').length;
    const scriptsToRecord = organicScripts.filter((s) => s.status === 'aprovado').length;
    const carouselsToApprove = carouselScripts.filter((s) => s.status === 'aprovacao').length;
    const youtubeToApprove = youtubeScripts.filter((s) => s.status === 'aprovacao').length;
    const unreadNotifications = safeNotifications.filter((n) => !n.is_read).length;
    return {
      unreadNotifications,
      projectDocs: projectDocs.length,
      answeredKickoff,
      totalKickoff: safeQuestions.length,
      curations: safeCurations.length,
      scripts: organicScripts.length,
      scriptsToApprove,
      scriptsToRecord,
      carousels: carouselScripts.length,
      carouselsToApprove,
      youtube: youtubeScripts.length,
      youtubeToApprove,
      ads: adScripts.length,
      feedbacks: safeFeedbacks.length,
      ideasNew: safeIdeaBoxItems.filter((i) => i.status === 'nova').length,
      checklistOpen: safeChecklistItems.filter((i) => !i.is_done).length,
      references: creativeReferences.length,
    };
  }, [
    safeNotifications,
    projectDocs.length,
    safeQuestions,
    answersMap,
    safeCurations.length,
    organicScripts,
    carouselScripts,
    youtubeScripts,
    adScripts.length,
    safeFeedbacks.length,
    safeIdeaBoxItems,
    safeChecklistItems,
    creativeReferences.length,
  ]);

  const currentAuthorName = useMemo(() => {
    if (isAdmin) return 'Lorena Severino';
    if (activeCollaborator?.display_name) return activeCollaborator.display_name;
    if (selectedClient?.name) return selectedClient.name;
    return session?.user?.email || 'Equipe';
  }, [isAdmin, activeCollaborator, selectedClient, session?.user?.email]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [activeSection, selectedClient?.id]);

  const handleSignOut = async () => {
    window.sessionStorage.removeItem('olhar_pending_invite_code');
    await supabase.auth.signOut();
    setActiveSection('overview');
  };

  const handleInlineClaimInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inlineInviteCode.trim();
    if (!cleaned || !session?.user?.id) return;
    setClaimingInline(true);
    setInlineClaimError(null);

    const { error } = await supabase.rpc('claim_client_invite', {
      p_invite_code: cleaned,
    });

    if (error) {
      setInlineClaimError(error.message);
      setClaimingInline(false);
      return;
    }

    setInlineInviteCode('');
    setClaimingInline(false);
    await loadClientsAndRole(session.user.id);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-7 h-7 animate-spin text-[#4A6D38]" />
      </div>
    );
  }

  if (!session) {
    return (
      <AuthScreen
        onAuthenticated={() => {
          void supabase.auth.getSession().then(({ data }) => {
            setSession(data.session);
            if (data.session?.user?.id) {
              void loadClientsAndRole(data.session.user.id);
            }
          });
        }}
      />
    );
  }

  return (
    <div className="min-h-screen w-full flex">
      <Sidebar
        isAdmin={isAdmin}
        isCollaborator={isCollaborator}
        collaboratorName={activeCollaborator?.display_name}
        userEmail={session.user.email || ''}
        clients={clients}
        selectedClient={selectedClient}
        onSelectClient={(c) => {
          window.localStorage.setItem('olhar_last_client_slug', c.slug);
          const nextUrl = new URL(window.location.href);
          nextUrl.searchParams.set('client', c.slug);
          window.history.replaceState({}, '', nextUrl.toString());
          if (c.id !== selectedClient?.id) {
            activeLoadSeqRef.current += 1;
            setLoadingClientData(true);
            setQuestions([]);
            setAnswersMap({});
            setCurations([]);
            setScripts([]);
            setNotifications([]);
            setReferences([]);
            setFeedbacks([]);
            setChecklistItems([]);
            setContentMetrics([]);
            setCommercialGoals([]);
            setCalendarPosts([]);
            setIdeaBoxItems([]);
          }
          setSelectedClient(c);
          setFocusScriptId(null);
          setScriptsInitialTab(undefined);
          setActiveSection(
            c.slug === 'diandra-santos' ? (isAdmin ? 'checklist' : 'overview') : 'overview'
          );
        }}
        onOpenNewClientModal={() => setShowNewClientModal(true)}
        activeSection={activeSection}
        onSelectSection={(sec) => {
          setFocusScriptId(null);
          setScriptsInitialTab(undefined);
          setActiveSection(sec);
        }}
        counts={counts}
        onOpenPasswordModal={() => setShowPasswordModal(true)}
        onSignOut={handleSignOut}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 min-w-0 w-full flex flex-col">
        {/* Mobile top bar */}
        <header className="lg:hidden sticky top-0 z-30 bg-[#293E1D] text-[#FAF6EC] px-4 py-3 flex items-center justify-between shadow-sm">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-xl hover:bg-white/10 cursor-pointer"
            aria-label="Abrir menu"
          >
            <Menu className="w-5 h-5 text-[#D2DF98]" />
          </button>
          <div className="flex items-center gap-2">
            <MonsteraPenIcon className="w-5 h-6 text-[#BCC97D]" />
            <span className="font-editorial text-lg">Olhar do Criador</span>
          </div>
          <button
            type="button"
            onClick={() => setActiveSection('notifications')}
            className="relative p-2 rounded-xl hover:bg-white/10 cursor-pointer"
            aria-label="Abrir notificações"
          >
            <Bell className="w-5 h-5 text-[#D2DF98]" />
            {counts.unreadNotifications > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#E53935] text-white text-[9.5px] font-bold flex items-center justify-center">
                {counts.unreadNotifications > 99 ? '99+' : counts.unreadNotifications}
              </span>
            )}
          </button>
        </header>

        <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-7 py-6 sm:py-9">
          {/* Desktop top-right Notification Bell for Diandra (removed from sidebar list) */}
          {selectedClient && isDiandraClient && activeSection !== 'lorena_hq' && (
            <div className="hidden lg:flex items-center justify-end mb-4">
              <button
                type="button"
                onClick={() => setActiveSection('notifications')}
                className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer shadow-2xs ${
                  activeSection === 'notifications'
                    ? 'bg-[#263D1A] text-[#FAF6EC] border-[#263D1A]'
                    : 'bg-[#FAF6EC]/95 hover:bg-white text-[#263D1A] border-[#D8CEB9]'
                }`}
                aria-label="Abrir notificações"
              >
                <Bell
                  className={`w-4 h-4 ${
                    activeSection === 'notifications' ? 'text-[#C5F04A]' : 'text-[#4A6D38]'
                  }`}
                />
                <span>Notificações</span>
                {counts.unreadNotifications > 0 && (
                  <span className="min-w-[18px] h-[18px] px-1.5 rounded-full bg-[#C82829] text-white text-[10px] font-bold inline-flex items-center justify-center">
                    {counts.unreadNotifications > 99 ? '99+' : counts.unreadNotifications}
                  </span>
                )}
              </button>
            </div>
          )}

          {/* Unified Roteiros 4-format horizontal tabs for Diandra */}
          {selectedClient &&
            isDiandraClient &&
            (activeSection === 'scripts' ||
              activeSection === 'carousels' ||
              activeSection === 'youtube' ||
              activeSection === 'ads') && (
              <div className="max-w-[840px] mx-auto mb-5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-[#FAF6EC]/95 border border-[#D8CEB9] shadow-2xs">
                  {(
                    [
                      {
                        id: 'scripts' as NavSection,
                        label: 'Reels',
                        icon: <FileText className="w-3.5 h-3.5" />,
                        pending: counts.scriptsToApprove,
                        total: counts.scripts,
                      },
                      {
                        id: 'carousels' as NavSection,
                        label: 'Carrosséis',
                        icon: <Layers className="w-3.5 h-3.5" />,
                        pending: counts.carouselsToApprove,
                        total: counts.carousels,
                      },
                      {
                        id: 'youtube' as NavSection,
                        label: 'YouTube',
                        icon: <Youtube className="w-3.5 h-3.5" />,
                        pending: counts.youtubeToApprove,
                        total: counts.youtube,
                      },
                      {
                        id: 'ads' as NavSection,
                        label: 'Anúncios',
                        icon: <Megaphone className="w-3.5 h-3.5" />,
                        pending: 0,
                        total: counts.ads,
                      },
                    ] as const
                  ).map((tab) => {
                    const active = activeSection === tab.id;
                    const badgeNum = tab.pending > 0 ? tab.pending : tab.total;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setFocusScriptId(null);
                          setScriptsInitialTab(undefined);
                          setActiveSection(tab.id);
                        }}
                        className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? 'bg-[#263D1A] text-[#FAF6EC] shadow-xs'
                            : 'text-[#3D4B33] hover:bg-[#EFEAD9]'
                        }`}
                      >
                        <span className={active ? 'text-[#C5F04A]' : 'text-[#4A6D38]'}>
                          {tab.icon}
                        </span>
                        <span>{tab.label}</span>
                        {badgeNum > 0 && (
                          <span
                            className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${
                              tab.pending > 0
                                ? active
                                  ? 'bg-[#C5F04A] text-[#1A2C12]'
                                  : 'bg-[#F3E298] text-[#4A3B00]'
                                : active
                                  ? 'bg-white/15 text-[#FAF6EC]'
                                  : 'bg-[#E6EAD2] text-[#3C4A32]'
                            }`}
                          >
                            {badgeNum}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          {activeSection === 'lorena_hq' && isAdmin ? (
            <LorenaBrandHubSection />
          ) : loadingWorkspace || loadingClientData ? (
            <div className="py-24 flex flex-col items-center gap-3 text-[#4A6D38]">
              <Loader2 className="w-7 h-7 animate-spin" />
              <span className="text-sm">Carregando seu espaço criativo...</span>
            </div>
          ) : !selectedClient ? (
            <div className="rounded-3xl bg-white border border-[#D4D9C8] p-8 sm:p-10 text-center space-y-5 max-w-xl mx-auto">
              <Sparkles className="w-8 h-8 text-[#799349] mx-auto" />
              <div className="space-y-2">
                <h2 className="font-editorial text-2xl text-[#141A10]">
                  {isAdmin
                    ? 'Nenhum cliente cadastrado ainda'
                    : 'Ative seu espaço com o código de convite'}
                </h2>
                <p className="text-sm text-[#505B49] max-w-md mx-auto">
                  {isAdmin
                    ? 'Crie o primeiro espaço de cliente para começar.'
                    : `Você entrou com ${session.user.email || 'este e-mail'}, mas o espaço ainda não foi vinculado. Digite abaixo o código de convite enviado pela Lorena.`}
                </p>
              </div>
              {isAdmin ? (
                <button
                  type="button"
                  onClick={() => setShowNewClientModal(true)}
                  className="px-5 py-2.5 rounded-xl bg-[#263D1A] text-white text-sm font-semibold cursor-pointer"
                >
                  + Criar primeiro cliente
                </button>
              ) : (
                <div className="space-y-4">
                  <form
                    onSubmit={handleInlineClaimInvite}
                    className="max-w-sm mx-auto space-y-3 text-left"
                  >
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-[#799349] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={inlineInviteCode}
                        onChange={(e) => setInlineInviteCode(e.target.value.toUpperCase())}
                        placeholder="OLHAR-XXXXXX"
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-[#FAF6EC]/70 border border-[#D4CBB6] text-sm font-mono uppercase text-[#1E2817] focus:outline-none focus:ring-2 focus:ring-[#4A6D38]/25 focus:border-[#4A6D38]"
                      />
                    </div>
                    {inlineClaimError && (
                      <p className="text-xs text-[#9E1F24] bg-[#FDECEC] border border-[#F3C6C6] rounded-xl px-3 py-2">
                        {inlineClaimError}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={claimingInline}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#263D1A] hover:bg-[#1D3014] disabled:opacity-60 text-[#FAF6EC] text-sm font-semibold transition-colors cursor-pointer"
                    >
                      {claimingInline ? 'Ativando espaço...' : 'Ativar espaço agora'}
                    </button>
                  </form>
                  <button
                    type="button"
                    onClick={() => void loadClientsAndRole(session.user.id)}
                    className="inline-flex items-center gap-1.5 text-xs text-[#4A6D38] hover:underline cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Já ativei antes, recarregar meu espaço
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              {activeSection === 'overview' &&
                (selectedClient.slug === 'diandra-santos' ? (
                  <EditorialEmbroideryHome
                    key={selectedClient.id}
                    client={selectedClient}
                    isAdmin={isAdmin}
                    calendarPosts={safeCalendarPosts}
                    onRefresh={() =>
                      void loadClientData(
                        selectedClient.id,
                        isCollaborator,
                        false,
                        skipChecklistForClient
                      )
                    }
                    onSelectSection={(sec) => {
                      setFocusScriptId(null);
                      setScriptsInitialTab(undefined);
                      setActiveSection(sec);
                    }}
                    onClientUpdated={(updated) => {
                      setSelectedClient(updated);
                      setClients((prev) =>
                        prev.map((c) => (c.id === updated.id ? updated : c))
                      );
                    }}
                  />
                ) : (
                  <OverviewSection
                    key={selectedClient.id}
                    client={selectedClient}
                    isAdmin={isAdmin}
                    onSelectSection={setActiveSection}
                    counts={counts}
                    onClientUpdated={(updated) => {
                      setSelectedClient(updated);
                      setClients((prev) =>
                        prev.map((c) => (c.id === updated.id ? updated : c))
                      );
                    }}
                  />
                ))}

              {activeSection === 'notifications' && (
                <NotificationsSection
                  key={selectedClient.id}
                  client={selectedClient}
                  isAdmin={isAdmin}
                  notifications={safeNotifications}
                  onRefresh={() =>
                    void loadClientData(selectedClient.id, isCollaborator, false, skipChecklistForClient)
                  }
                  onClientUpdated={(updated) => {
                    setSelectedClient(updated);
                    setClients((prev) =>
                      prev.map((c) => (c.id === updated.id ? updated : c))
                    );
                  }}
                  onOpenScript={(scriptId) => {
                    if (!scriptId) return;
                    const target = safeScripts.find((s) => s.id === scriptId);
                    setFocusScriptId(scriptId);
                    setScriptsInitialTab(target?.status === 'aprovado' ? 'record' : 'list');
                    if (target?.category === 'Anúncio') {
                      setActiveSection('ads');
                    } else if (isDiandraClient && target?.category === 'Carrossel') {
                      setActiveSection('carousels');
                    } else if (isDiandraClient && target?.category === 'YouTube') {
                      setActiveSection('youtube');
                    } else {
                      setActiveSection('scripts');
                    }
                  }}
                />
              )}

              {activeSection === 'metrics' && (
                <MetricsCommercialSection
                  key={selectedClient.id}
                  client={selectedClient}
                  isAdmin={isAdmin}
                  metrics={safeContentMetrics}
                  goals={safeCommercialGoals}
                  onRefresh={() =>
                    void loadClientData(selectedClient.id, isCollaborator, false, skipChecklistForClient)
                  }
                />
              )}

              {activeSection === 'checklist' && !isCollaborator && (!isDiandraClient || isAdmin) && (
                <ChecklistSection
                  key={selectedClient.id}
                  client={selectedClient}
                  isAdmin={isAdmin}
                  items={safeChecklistItems}
                  scripts={safeScripts}
                  onRefresh={() =>
                    void loadClientData(selectedClient.id, isCollaborator, false, skipChecklistForClient)
                  }
                />
              )}

              {activeSection === 'project' && (
                <ProjectDocsSection
                  key={selectedClient.id}
                  client={selectedClient}
                  isAdmin={isAdmin}
                  docs={projectDocs}
                  onRefresh={() =>
                    void loadClientData(selectedClient.id, isCollaborator, false, skipChecklistForClient)
                  }
                />
              )}

              {activeSection === 'kickoff' && !isCollaborator && (
                <KickoffSection
                  key={selectedClient.id}
                  client={selectedClient}
                  userId={session.user.id}
                  isAdmin={isAdmin}
                  questions={safeQuestions}
                  answersMap={answersMap}
                  onAnswerUpdated={(qId, ans) =>
                    setAnswersMap((prev) => ({ ...prev, [qId]: ans }))
                  }
                  onQuestionsChanged={() =>
                    void loadClientData(selectedClient.id, isCollaborator, false, skipChecklistForClient)
                  }
                />
              )}

              {activeSection === 'curations' && (
                <CurationsSection
                  key={selectedClient.id}
                  client={selectedClient}
                  isAdmin={isAdmin}
                  isCollaborator={isCollaborator}
                  curations={safeCurations}
                  onRefresh={() =>
                    void loadClientData(selectedClient.id, isCollaborator, false, skipChecklistForClient)
                  }
                />
              )}

              {activeSection === 'scripts' && (
                <ScriptsSection
                  key={`${selectedClient.id}-scripts`}
                  client={selectedClient}
                  isAdmin={isAdmin}
                  scripts={organicScripts}
                  mode="scripts"
                  initialTab={scriptsInitialTab}
                  focusScriptId={focusScriptId}
                  currentAuthorName={currentAuthorName}
                  onRefresh={() =>
                    void loadClientData(selectedClient.id, isCollaborator, false, skipChecklistForClient)
                  }
                />
              )}

              {activeSection === 'carousels' && (
                <ScriptsSection
                  key={`${selectedClient.id}-carousels`}
                  client={selectedClient}
                  isAdmin={isAdmin}
                  scripts={carouselScripts}
                  mode="carousels"
                  initialTab={scriptsInitialTab}
                  focusScriptId={focusScriptId}
                  currentAuthorName={currentAuthorName}
                  onRefresh={() =>
                    void loadClientData(selectedClient.id, isCollaborator, false, skipChecklistForClient)
                  }
                />
              )}

              {activeSection === 'youtube' && (
                <ScriptsSection
                  key={`${selectedClient.id}-youtube`}
                  client={selectedClient}
                  isAdmin={isAdmin}
                  scripts={youtubeScripts}
                  mode="youtube"
                  initialTab={scriptsInitialTab}
                  focusScriptId={focusScriptId}
                  currentAuthorName={currentAuthorName}
                  onRefresh={() =>
                    void loadClientData(selectedClient.id, isCollaborator, false, skipChecklistForClient)
                  }
                />
              )}

              {activeSection === 'ads' && (
                <ScriptsSection
                  key={`${selectedClient.id}-ads`}
                  client={selectedClient}
                  isAdmin={isAdmin}
                  scripts={adScripts}
                  mode="ads"
                  initialTab={scriptsInitialTab}
                  focusScriptId={focusScriptId}
                  currentAuthorName={currentAuthorName}
                  onRefresh={() =>
                    void loadClientData(selectedClient.id, isCollaborator, false, skipChecklistForClient)
                  }
                />
              )}

              {activeSection === 'feedbacks' && !isCollaborator && (
                <FeedbacksSection
                  key={selectedClient.id}
                  client={selectedClient}
                  isAdmin={isAdmin}
                  feedbacks={safeFeedbacks}
                  onRefresh={() =>
                    void loadClientData(selectedClient.id, isCollaborator, false, skipChecklistForClient)
                  }
                />
              )}

              {activeSection === 'ideas' && (
                <IdeaBoxSection
                  key={selectedClient.id}
                  client={selectedClient}
                  isAdmin={isAdmin}
                  currentAuthorName={currentAuthorName}
                  items={safeIdeaBoxItems}
                  onRefresh={() =>
                    void loadClientData(selectedClient.id, isCollaborator, false, skipChecklistForClient)
                  }
                />
              )}

              {activeSection === 'references' && (
                <ReferencesSection
                  key={selectedClient.id}
                  client={selectedClient}
                  isAdmin={isAdmin}
                  references={creativeReferences}
                  onRefresh={() =>
                    void loadClientData(selectedClient.id, isCollaborator, false, skipChecklistForClient)
                  }
                />
              )}
            </>
          )}
        </main>
      </div>

      {showNewClientModal && (
        <NewClientModal
          onClose={() => setShowNewClientModal(false)}
          onCreated={(created) => {
            setClients((prev) => [...prev, created]);
            setSelectedClient(created);
            setActiveSection('overview');
          }}
        />
      )}

      {showPasswordModal && (
        <ChangePasswordModal onClose={() => setShowPasswordModal(false)} />
      )}
    </div>
  );
};

export default App;
