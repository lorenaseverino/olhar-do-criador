import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  Menu,
  Loader2,
  Sparkles,
  KeyRound,
  RefreshCw,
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
  ReferenceItem,
  ScriptItem,
} from './types';
import { PROJECT_DOC_CATEGORIES } from './types';
import { AuthScreen } from './components/AuthScreen';
import { Sidebar } from './components/Sidebar';
import { OverviewSection } from './components/OverviewSection';
import { EditorialEmbroideryHome } from './components/EditorialEmbroideryHome';
import { CarolPanelSection } from './components/CarolPanelSection';
import { MetricsCommercialSection } from './components/MetricsCommercialSection';
import { ChecklistSection } from './components/ChecklistSection';
import { ProjectDocsSection } from './components/ProjectDocsSection';
import { KickoffSection } from './components/KickoffSection';
import { CurationsSection } from './components/CurationsSection';
import { ScriptsSection, type ScriptsViewTab } from './components/ScriptsSection';
import { RecordingGuideSection } from './components/RecordingGuideSection';
import { FeedbacksSection } from './components/FeedbacksSection';
import { IdeaBoxSection } from './components/IdeaBoxSection';
import { ReferencesSection } from './components/ReferencesSection';
import { LorenaBrandHubSection } from './components/LorenaBrandHubSection';
import { ZampriOverviewSection } from './components/zampri/ZampriOverviewSection';
import { ZampriPositioningSection } from './components/zampri/ZampriPositioningSection';
import { ZampriLaunchVslSection } from './components/zampri/ZampriLaunchVslSection';
import { ZampriSalesDirectSection } from './components/zampri/ZampriSalesDirectSection';
import {
  ZampriAdsPatternsSection,
  ZampriFinanceSection,
  ZampriImprovementsSection,
} from './components/zampri/ZampriAdsFinanceSection';
import { ZampriSpySection } from './components/zampri/ZampriSpySection';
import { ChangePasswordModal, NewClientModal } from './components/Modals';
import { MonsteraPenIcon, ZampriMark } from './components/BrandMarks';
import zampriCyborgStanding from './assets/zampri/zampri-cyborg.png';

export const App: React.FC = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [isAdmin, setIsAdmin] = useState(false);
  const [adminDisplayName, setAdminDisplayName] = useState<string>('Lorena Severino');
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
      supabase.from('admin_users').select('user_id, display_name').eq('user_id', userId).maybeSingle(),
      supabase.from('clients').select('*').order('created_at', { ascending: true }),
      supabase.from('client_collaborators').select('*').eq('user_id', userId),
    ]);

    const adminFlag = Boolean(adminRow);
    setIsAdmin(adminFlag);
    setAdminDisplayName(
      (adminRow as { user_id: string; display_name?: string | null } | null)?.display_name?.trim() ||
      'Lorena Severino'
    );
    setCollaborators((collabRows as ClientCollaborator[] | null) ?? []);

    const list = (clientRows as Client[] | null) ?? [];
    setClients(list);
    const params = new URLSearchParams(window.location.search);
    const urlSlug = params.get('client')?.trim();
    const urlBrand = params.get('brand')?.trim().toLowerCase();
    const storedSlug = window.localStorage.getItem('olhar_last_client_slug')?.trim();
    const findZampriClient = () =>
      list.find(
        (c) =>
          c.slug === 'fernanda-lima' ||
          c.handle?.toLowerCase().includes('fernandalima') ||
          c.project_name?.toLowerCase().includes('zampri')
      );
    const preferredClient =
      (urlSlug ? list.find((c) => c.slug === urlSlug) : undefined) ??
      (urlBrand === 'zampri' || urlSlug === 'fernanda-lima' ? findZampriClient() : undefined) ??
      (storedSlug ? list.find((c) => c.slug === storedSlug) : undefined) ??
      list[0] ??
      null;
    if (preferredClient && (urlSlug || urlBrand === 'zampri')) {
      window.localStorage.setItem('olhar_last_client_slug', preferredClient.slug);
    }
    setSelectedClient((prev) => {
      if ((urlSlug || urlBrand === 'zampri') && preferredClient) {
        return preferredClient;
      }
      if (prev && list.some((c) => c.id === prev.id)) {
        return list.find((c) => c.id === prev.id) ?? preferredClient;
      }
      return preferredClient;
    });
    if (preferredClient?.slug === 'diandra-santos') {
      setActiveSection(adminFlag ? 'checklist' : 'overview');
    } else if (
      preferredClient?.slug === 'fernanda-lima' ||
      preferredClient?.slug === 'carol-mez' ||
      preferredClient?.project_name?.toLowerCase().includes('zampri')
    ) {
      setActiveSection('overview');
    }
    setLoadingWorkspace(false);
  }, []);

  useEffect(() => {
    if (session?.user?.id) {
      void loadClientsAndRole(session.user.id);
    } else {
      activeLoadSeqRef.current += 1;
      setLoadingClientData(false);
      setIsAdmin(false);
      setAdminDisplayName('Lorena Severino');
      setCollaborators([]);
      setClients([]);
      setSelectedClient(null);
      setQuestions([]);
      setAnswersMap({});
      setCurations([]);
      setScripts([]);
      setReferences([]);
      setFeedbacks([]);
      setChecklistItems([]);
      setContentMetrics([]);
      setCommercialGoals([]);
      setCalendarPosts([]);
      setIdeaBoxItems([]);
    }
  }, [session?.user?.id, loadClientsAndRole]);

  const activeCollaborator = useMemo(() => {
    if (isAdmin || !selectedClient) return null;
    if (selectedClient.user_id && selectedClient.user_id === session?.user?.id) return null;
    return collaborators.find((c) => c.client_id === selectedClient.id) ?? null;
  }, [isAdmin, selectedClient, session?.user?.id, collaborators]);

  const isCollaborator = Boolean(activeCollaborator);

  useEffect(() => {
    const isSelectedZampri =
      selectedClient?.slug === 'fernanda-lima' ||
      selectedClient?.handle?.toLowerCase().includes('fernandalima') ||
      selectedClient?.project_name?.toLowerCase().includes('zampri');

    const isSelectedCarolMez = selectedClient?.slug === 'carol-mez';

    if (
      isCollaborator &&
      (activeSection === 'kickoff' ||
        activeSection === 'feedbacks' ||
        activeSection === 'checklist')
    ) {
      setActiveSection('overview');
    } else if (
      isSelectedCarolMez &&
      activeSection !== 'overview' &&
      activeSection !== 'curations' &&
      activeSection !== 'lorena_hq'
    ) {
      setActiveSection('overview');
    } else if (
      (selectedClient?.slug === 'diandra-santos' || isSelectedZampri) &&
      activeSection === 'checklist' &&
      !isAdmin
    ) {
      setActiveSection('overview');
    } else if (!isSelectedZampri && activeSection.startsWith('zampri_')) {
      setActiveSection('overview');
    }
  }, [
    isCollaborator,
    isAdmin,
    activeSection,
    selectedClient?.slug,
    selectedClient?.handle,
    selectedClient?.project_name,
  ]);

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
        setReferences([]);
        setFeedbacks([]);
        setChecklistItems([]);
        setContentMetrics([]);
        setCommercialGoals([]);
        setCalendarPosts([]);
        setIdeaBoxItems([]);
      }
      const [cRes, sRes, rRes, qRes, aRes, fRes, chRes, mRes, gRes, calRes, ideaRes] = await Promise.all([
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
    if (selectedClient?.id && session?.user?.id) {
      void loadClientData(
        selectedClient.id,
        isCollaborator,
        true,
        (selectedClient.slug === 'diandra-santos' || selectedClient.slug === 'fernanda-lima') &&
        !isAdmin
      );
    }
  }, [
    selectedClient?.id,
    selectedClient?.slug,
    session?.user?.id,
    isCollaborator,
    isAdmin,
    loadClientData,
  ]);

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

  const projectDocs = useMemo(() => {
    const filtered = safeReferences.filter(
      (r) =>
        (PROJECT_DOC_CATEGORIES as readonly string[]).includes(r.category) &&
        (!isCollaborator || r.category !== 'Contrato') &&
        !r.url.includes('1Kdjnp7f9nVJidKVHrTXe7DrBpn-PL2BniJZBWj1-0nc')
    );

    const isFer =
      selectedClient?.slug === 'fernanda-lima' ||
      selectedClient?.handle?.toLowerCase().includes('fernandalima') ||
      selectedClient?.project_name?.toLowerCase().includes('zampri');

    if (isFer && selectedClientId && filtered.length === 0) {
      const nowIso = new Date().toISOString();
      return [
        {
          id: -101,
          client_id: selectedClientId,
          title: 'Entregas e roteiros no ClickUp',
          category: 'Documento',
          url: 'https://app.clickup.com/90182538463/v/li/1100730000003578',
          notes: 'Lista principal de roteiros, aprovações e entregas semanais da @fernandalimapediatria.',
          sort_order: 1,
          created_at: nowIso,
          updated_at: nowIso,
        },
        {
          id: -102,
          client_id: selectedClientId,
          title: 'Funil de produtos no ClickUp',
          category: 'Documento',
          url: 'https://app.clickup.com/90182538463/v/li/901820299907',
          notes: 'Aulas, VSL, Leva 01 e Leva 02 de anúncios e entregas do funil.',
          sort_order: 2,
          created_at: nowIso,
          updated_at: nowIso,
        },
        {
          id: -103,
          client_id: selectedClientId,
          title: 'Banco de assuntos da Fernanda (ClickUp)',
          category: 'Documento',
          url: 'https://app.clickup.com/90182538463/v/li/901818287772',
          notes: 'Pautas, temas e ideias organizadas para os próximos vídeos.',
          sort_order: 3,
          created_at: nowIso,
          updated_at: nowIso,
        },
        {
          id: -104,
          client_id: selectedClientId,
          title: 'Pasta VSL editada (Google Drive)',
          category: 'Documento',
          url: 'https://drive.google.com/drive/folders/1QAuoFifL_1ykfYVXbbcMNm_LhjWcbYUm?usp=drive_link',
          notes: 'Link oficial da VSL editada fixado no grupo Funil.',
          sort_order: 4,
          created_at: nowIso,
          updated_at: nowIso,
        },
        {
          id: -105,
          client_id: selectedClientId,
          title: 'Anúncios editados Leva 01 (Google Drive)',
          category: 'Documento',
          url: 'https://drive.google.com/drive/folders/1qL_CSWwlvrzM6PgcvIZSoGR7LSPE9gcD?usp=drive_link',
          notes: 'Pasta EDITADOS com os anúncios Ad01 a Ad11 prontos para tráfego.',
          sort_order: 5,
          created_at: nowIso,
          updated_at: nowIso,
        },
        {
          id: -106,
          client_id: selectedClientId,
          title: '4 Microleads + Anúncios Leva 02 (Google Drive)',
          category: 'Documento',
          url: 'https://drive.google.com/drive/folders/1_n8JKo96Z8hvdbcX8gOl-aTgW7pRtFfs?usp=sharing',
          notes: 'Novas microleads da VSL e anúncios gravados para o novo teste.',
          sort_order: 6,
          created_at: nowIso,
          updated_at: nowIso,
        },
        {
          id: -107,
          client_id: selectedClientId,
          title: 'Aulas editadas do curso (Google Drive)',
          category: 'Documento',
          url: 'https://drive.google.com/drive/folders/1_e-dgLo_yajJ625WhGQor7vc-xJoPrrQ?usp=drive_link',
          notes: 'Pasta EDITADAS das aulas gravadas para revisão e subida na Hubla.',
          sort_order: 7,
          created_at: nowIso,
          updated_at: nowIso,
        },
        {
          id: -108,
          client_id: selectedClientId,
          title: 'Plataforma Mamaoca (App)',
          category: 'Apresentação',
          url: 'https://mamaoca.lovable.app',
          notes: 'Ferramenta e vitrine do produto Mamaoca.',
          sort_order: 8,
          created_at: nowIso,
          updated_at: nowIso,
        },
        {
          id: -109,
          client_id: selectedClientId,
          title: 'Sala Google Meet recorrente (Produtos digitais)',
          category: 'Documento',
          url: 'https://meet.google.com/xou-odsi-npi',
          notes: 'Sala fixa das reuniões de segunda 09h e sábado 08h (horário de Brasília).',
          sort_order: 9,
          created_at: nowIso,
          updated_at: nowIso,
        },
        {
          id: -110,
          client_id: selectedClientId,
          title: 'Pasta de depoimentos (Google Drive)',
          category: 'Documento',
          url: 'https://drive.google.com/drive/folders/13nYxpBAu1Y5ibx59XaM1bNxJRPUBeG-6?usp=sharing',
          notes: 'Depoimentos de mães e pacientes para provas sociais e anúncios.',
          sort_order: 10,
          created_at: nowIso,
          updated_at: nowIso,
        },
      ];
    }

    return filtered;
  }, [safeReferences, isCollaborator, selectedClient, selectedClientId]);

  const creativeReferences = useMemo(
    () =>
      safeReferences.filter(
        (r) => !(PROJECT_DOC_CATEGORIES as readonly string[]).includes(r.category)
      ),
    [safeReferences]
  );

  const isDiandraClient = selectedClient?.slug === 'diandra-santos';
  const isCarolMezClient = selectedClient?.slug === 'carol-mez';
  const isFernandaZampri =
    selectedClient?.slug === 'fernanda-lima' ||
    selectedClient?.handle?.toLowerCase().includes('fernandalima') ||
    selectedClient?.project_name?.toLowerCase().includes('zampri');
  const usesFourFormatRoteiros = isDiandraClient || isFernandaZampri;
  const skipChecklistForClient = (usesFourFormatRoteiros || isCarolMezClient) && !isAdmin;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlWantsZampri =
      params.get('brand')?.toLowerCase() === 'zampri' ||
      params.get('client')?.toLowerCase() === 'fernanda-lima';

    const shouldUseZampri = isFernandaZampri || (!session && urlWantsZampri);
    if (shouldUseZampri) {
      document.documentElement.dataset.theme = 'zampri';
      document.title = 'Zampri · Portal Fernanda Lima';
    } else {
      delete document.documentElement.dataset.theme;
      document.title = 'Olhar do Criador · Por Lorena Severino';
    }
  }, [isFernandaZampri, session]);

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
        usesFourFormatRoteiros
          ? s.category !== 'Anúncio' && s.category !== 'Carrossel' && s.category !== 'YouTube'
          : s.category !== 'Anúncio'
      ),
    [safeScripts, usesFourFormatRoteiros]
  );

  const diandraSegredinhosScripts = useMemo(
    () =>
      organicScripts.filter(
        (s) =>
          s.category === 'Segredinhos Sujos' &&
          s.status !== 'postado' &&
          s.status !== 'reprovado'
      ),
    [organicScripts]
  );

  const diandraApproveQueueScripts = useMemo(
    () => [...organicScripts, ...carouselScripts, ...youtubeScripts],
    [organicScripts, carouselScripts, youtubeScripts]
  );

  const diandraRecordQueueScripts = useMemo(
    () => [...organicScripts, ...youtubeScripts, ...adScripts],
    [organicScripts, youtubeScripts, adScripts]
  );

  const counts = useMemo(() => {
    const answeredKickoff = safeQuestions.filter(
      (q) => (answersMap[q.id]?.answer_text ?? '').trim().length > 0
    ).length;
    const scriptsToApprove = organicScripts.filter((s) => s.status === 'aprovacao').length;
    const scriptsToRecord = organicScripts.filter((s) => s.status === 'aprovado').length;
    const segredinhosActive = diandraSegredinhosScripts.filter(
      (s) => s.status === 'aprovacao' || s.status === 'aprovado' || s.status === 'ajustar'
    ).length;
    const carouselsToApprove = carouselScripts.filter((s) => s.status === 'aprovacao').length;
    const youtubeToApprove = youtubeScripts.filter((s) => s.status === 'aprovacao').length;
    const youtubeToRecord = youtubeScripts.filter((s) => s.status === 'aprovado').length;
    return {
      projectDocs: projectDocs.length,
      answeredKickoff,
      totalKickoff: safeQuestions.length,
      curations: safeCurations.length,
      scripts: organicScripts.length,
      scriptsToApprove,
      scriptsToRecord,
      segredinhosActive,
      carousels: carouselScripts.length,
      carouselsToApprove,
      youtube: youtubeScripts.length,
      youtubeToApprove,
      youtubeToRecord,
      ads: adScripts.length,
      feedbacks: safeFeedbacks.length,
      ideasNew: safeIdeaBoxItems.filter((i) => i.status === 'nova').length,
      checklistOpen: safeChecklistItems.filter((i) => !i.is_done).length,
      references: creativeReferences.length,
    };
  }, [
    projectDocs.length,
    safeQuestions,
    answersMap,
    safeCurations.length,
    organicScripts,
    diandraSegredinhosScripts,
    carouselScripts,
    youtubeScripts,
    adScripts.length,
    safeFeedbacks.length,
    safeIdeaBoxItems,
    safeChecklistItems,
    creativeReferences.length,
  ]);

  const currentAuthorName = useMemo(() => {
    if (isAdmin) return adminDisplayName;
    if (activeCollaborator?.display_name) return activeCollaborator.display_name;
    if (selectedClient?.name) return selectedClient.name;
    return session?.user?.email || 'Equipe';
  }, [isAdmin, adminDisplayName, activeCollaborator, selectedClient, session?.user?.email]);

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
        onAuthenticated={(wasFirstAccess) => {
          void supabase.auth.getSession().then(({ data }) => {
            setSession(data.session);
            if (wasFirstAccess && data.session?.user?.id) {
              void loadClientsAndRole(data.session.user.id);
            }
          });
        }}
      />
    );
  }

  return (
    <div
      className="min-h-screen w-full flex"
      data-theme={isFernandaZampri ? 'zampri' : undefined}
    >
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
          if (c.slug === 'fernanda-lima') {
            nextUrl.searchParams.set('brand', 'zampri');
          } else {
            nextUrl.searchParams.delete('brand');
          }
          window.history.replaceState({}, '', nextUrl.toString());
          if (c.id !== selectedClient?.id) {
            activeLoadSeqRef.current += 1;
            setLoadingClientData(true);
            setQuestions([]);
            setAnswersMap({});
            setCurations([]);
            setScripts([]);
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

      {/* Prominent Zampri Cyborg figure floating on the right side of desktop viewport */}
      {isFernandaZampri && (
        <div
          aria-hidden="true"
          className="hidden xl:flex fixed right-3 bottom-0 z-10 pointer-events-none select-none items-end justify-end"
        >
          <img
            src={zampriCyborgStanding}
            alt=""
            className="h-[78vh] max-h-[680px] w-auto object-contain opacity-95 drop-shadow-[0_18px_38px_rgba(0,1,20,0.42)]"
          />
        </div>
      )}

      {/* Main Content Area */}
      <div
        className={`flex-1 lg:pl-[268px] min-w-0 w-full flex flex-col relative z-20 ${isFernandaZampri ? 'xl:pr-[240px]' : ''
          }`}
      >
        {/* Mobile top bar */}
        <header
          className={`lg:hidden sticky top-0 z-30 px-4 py-3 flex items-center justify-between shadow-sm ${isFernandaZampri
              ? 'bg-[#000114] text-white border-b border-white/10'
              : 'bg-[#293E1D] text-[#FAF6EC]'
            }`}
        >
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-xl hover:bg-white/10 cursor-pointer"
            aria-label="Abrir menu"
          >
            <Menu
              className={`w-5 h-5 ${isFernandaZampri ? 'text-[#F59B0A]' : 'text-[#D2DF98]'}`}
            />
          </button>
          <div className="flex items-center gap-2">
            {isFernandaZampri ? (
              <>
                <ZampriMark className="w-5 h-5" />
                <span className="font-extrabold tracking-tight text-base text-white lowercase">
                  zampri · fernanda
                </span>
              </>
            ) : (
              <>
                <MonsteraPenIcon className="w-5 h-6 text-[#BCC97D]" />
                <span className="font-editorial text-lg">Olhar do Criador</span>
              </>
            )}
          </div>
          <div className="w-9" aria-hidden="true" />
        </header>

        <main
          className={`flex-1 w-full mx-auto px-4 sm:px-7 py-6 sm:py-9 ${isFernandaZampri
              ? 'max-w-[780px]'
              : isDiandraClient && activeSection === 'overview'
                ? 'max-w-6xl'
                : 'max-w-4xl'
            }`}
        >
          {/* Unified Roteiros 4-format horizontal tabs */}
          {selectedClient &&
            usesFourFormatRoteiros &&
            (activeSection === 'scripts' ||
              activeSection === 'carousels' ||
              activeSection === 'youtube' ||
              activeSection === 'ads') && (
              <div className="max-w-[840px] mx-auto mb-5">
                <div
                  className={`grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 rounded-2xl border shadow-2xs ${isFernandaZampri
                      ? 'bg-white border-[#E4E4E7]'
                      : 'bg-[#FAF6EC]/95 border-[#D8CEB9]'
                    }`}
                >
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
                        className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${isFernandaZampri
                            ? active
                              ? 'bg-[#000114] text-white shadow-xs'
                              : 'text-[#323232] hover:bg-[#F4F4F6]'
                            : active
                              ? 'bg-[#263D1A] text-[#FAF6EC] shadow-xs'
                              : 'text-[#3D4B33] hover:bg-[#EFEAD9]'
                          }`}
                      >
                        <span
                          className={
                            isFernandaZampri
                              ? active
                                ? 'text-[#F59B0A]'
                                : 'text-[#F5400A]'
                              : active
                                ? 'text-[#C5F04A]'
                                : 'text-[#4A6D38]'
                          }
                        >
                          {tab.icon}
                        </span>
                        <span>{tab.label}</span>
                        {badgeNum > 0 && (
                          <span
                            className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold leading-none ${isFernandaZampri
                                ? tab.pending > 0
                                  ? 'bg-[#F5400A] text-white'
                                  : active
                                    ? 'bg-white/15 text-white'
                                    : 'bg-[#F4F4F6] text-[#323232]'
                                : tab.pending > 0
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
            <div
              className={`py-24 flex flex-col items-center gap-3 ${isFernandaZampri ? 'text-[#F5400A]' : 'text-[#4A6D38]'
                }`}
            >
              <Loader2 className="w-7 h-7 animate-spin" />
              <span className="text-sm">
                {isFernandaZampri
                  ? 'Carregando portal Zampri...'
                  : 'Carregando seu espaço criativo...'}
              </span>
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
                    scripts={safeScripts}
                    onOpenScript={(script) => {
                      const targetSection: NavSection =
                        script.category === 'Carrossel'
                          ? 'carousels'
                          : script.category === 'YouTube'
                            ? 'youtube'
                            : script.category === 'Anúncio'
                              ? 'ads'
                              : 'scripts';
                      setFocusScriptId(script.id);
                      setScriptsInitialTab(undefined);
                      setActiveSection(targetSection);
                    }}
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
                ) : isCarolMezClient ? (
                  <CarolPanelSection
                    key={selectedClient.id}
                    client={selectedClient}
                    isAdmin={isAdmin}
                    curations={safeCurations}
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
                ) : isFernandaZampri ? (
                  <ZampriOverviewSection
                    key={selectedClient.id}
                    client={selectedClient}
                    isAdmin={isAdmin}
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

              {activeSection === 'zampri_positioning' && isFernandaZampri && (
                <ZampriPositioningSection
                  key={selectedClient.id}
                  client={selectedClient}
                  isAdmin={isAdmin}
                />
              )}

              {activeSection === 'zampri_launch' && isFernandaZampri && (
                <ZampriLaunchVslSection
                  key={selectedClient.id}
                  client={selectedClient}
                  isAdmin={isAdmin}
                />
              )}

              {activeSection === 'zampri_sales' && isFernandaZampri && (
                <ZampriSalesDirectSection
                  key={selectedClient.id}
                  client={selectedClient}
                  isAdmin={isAdmin}
                />
              )}

              {activeSection === 'zampri_ads' && isFernandaZampri && (
                <ZampriAdsPatternsSection
                  key={selectedClient.id}
                  client={selectedClient}
                  isAdmin={isAdmin}
                />
              )}

              {activeSection === 'zampri_spy' && isFernandaZampri && (
                <ZampriSpySection
                  key={selectedClient.id}
                  client={selectedClient}
                  isAdmin={isAdmin}
                  currentAuthorName={currentAuthorName}
                />
              )}

              {activeSection === 'zampri_finance' && isFernandaZampri && (
                <ZampriFinanceSection
                  key={selectedClient.id}
                  client={selectedClient}
                  isAdmin={isAdmin}
                />
              )}

              {activeSection === 'zampri_improvements' && isFernandaZampri && (
                <ZampriImprovementsSection
                  key={selectedClient.id}
                  client={selectedClient}
                  isAdmin={isAdmin}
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

              {activeSection === 'checklist' && !isCollaborator && (!usesFourFormatRoteiros || isAdmin) && (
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

              {activeSection === 'diandra_segredinhos' && isDiandraClient && (
                <ScriptsSection
                  key={`${selectedClient.id}-diandra-segredinhos`}
                  client={selectedClient}
                  isAdmin={isAdmin}
                  scripts={diandraSegredinhosScripts}
                  mode="segredinhos"
                  focusScriptId={focusScriptId}
                  currentAuthorName={currentAuthorName}
                  onRefresh={() =>
                    void loadClientData(selectedClient.id, isCollaborator, false, skipChecklistForClient)
                  }
                />
              )}

              {activeSection === 'diandra_approve' && isDiandraClient && (
                <ScriptsSection
                  key={`${selectedClient.id}-diandra-approve`}
                  client={selectedClient}
                  isAdmin={isAdmin}
                  scripts={diandraApproveQueueScripts}
                  mode="approve_queue"
                  initialTab="tinder"
                  focusScriptId={focusScriptId}
                  currentAuthorName={currentAuthorName}
                  onRefresh={() =>
                    void loadClientData(selectedClient.id, isCollaborator, false, skipChecklistForClient)
                  }
                />
              )}

              {activeSection === 'diandra_record' && isDiandraClient && (
                <ScriptsSection
                  key={`${selectedClient.id}-diandra-record`}
                  client={selectedClient}
                  isAdmin={isAdmin}
                  scripts={diandraRecordQueueScripts}
                  mode="record_queue"
                  initialTab="record"
                  focusScriptId={focusScriptId}
                  currentAuthorName={currentAuthorName}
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

              {activeSection === 'recording_guide' && (
                <RecordingGuideSection
                  key={`${selectedClient.id}-recording-guide`}
                  client={selectedClient}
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
