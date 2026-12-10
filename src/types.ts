export interface KickoffIntro {
  objectives?: string[];
  wispr_tip?: string;
  no_ai_warning?: string;
  intro_paragraphs?: string[];
}

export interface Client {
  id: number;
  slug: string;
  name: string;
  handle: string;
  project_name: string;
  subtitle: string;
  client_email: string;
  user_id: string | null;
  invite_code: string | null;
  welcome_note: string;
  kickoff_intro_json: KickoffIntro;
  status: 'ativo' | 'concluido' | 'pausado';
  created_at: string;
  updated_at: string;
}

export interface KickoffQuestion {
  id: number;
  client_id: number;
  section_key: string;
  section_title: string;
  question_order: number;
  prompt_markdown: string;
  helper_text: string;
  allows_attachments: boolean;
}

export interface AttachmentItem {
  name: string;
  path?: string;
  url?: string;
  uploaded_at: string;
}

export interface KickoffAnswer {
  id?: number;
  client_id: number;
  question_id: number;
  answer_text: string;
  attachment_urls: AttachmentItem[];
  updated_at?: string;
}

export type ScriptStatus =
  | 'ideia'
  | 'em_producao'
  | 'aprovacao'
  | 'aprovado'
  | 'ajustar'
  | 'reprovado'
  | 'gravado'
  | 'postado';

export interface ScriptItem {
  id: number;
  client_id: number;
  code: string;
  title: string;
  category: string;
  body_text: string;
  docs_url: string;
  design_url?: string;
  docs_tab_id?: string | null;
  clickup_task_id?: string | null;
  remessa?: string | null;
  global_number?: number | null;
  status: ScriptStatus;
  client_notes: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type NotificationSource = 'google_docs' | 'olhar_do_criador' | 'clickup' | 'sistema';
export type NotificationEventType =
  | 'comentario'
  | 'aprovacao'
  | 'ajuste'
  | 'reprovacao'
  | 'gravado'
  | 'novo_roteiro'
  | 'sync';

export interface NotificationItem {
  id: number;
  client_id: number;
  script_id: number | null;
  script_code: string;
  script_title: string;
  docs_url: string;
  docs_tab_id: string;
  source: NotificationSource;
  event_type: NotificationEventType;
  author_name: string;
  quote_text: string;
  message: string;
  external_id: string | null;
  synced_to_docs: boolean;
  is_read: boolean;
  created_at: string;
}

export type CurationStatus =
  | 'pesquisa'
  | 'proposta'
  | 'aprovada'
  | 'virou_roteiro'
  | 'arquivada';

export interface CurationItem {
  id: number;
  client_id: number;
  title: string;
  tag: string;
  summary: string;
  thesis: string;
  source_url: string;
  status: CurationStatus;
  client_reaction: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ReferenceItem {
  id: number;
  client_id: number;
  title: string;
  category: string;
  url: string;
  notes: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type FeedbackStatus = 'aberto' | 'aplicado';

export interface FeedbackItem {
  id: number;
  client_id: number;
  author_name: string;
  topic: string;
  content: string;
  audio_path: string;
  status: FeedbackStatus;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type ChecklistPriority = 'urgente' | 'alta' | 'normal';

export interface ChecklistItem {
  id: number;
  client_id: number;
  title: string;
  details: string;
  source_group: string;
  requested_by: string;
  deliverable_type: string;
  due_label: string;
  week_label: string;
  priority: ChecklistPriority;
  is_done: boolean;
  completed_at: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ClientCollaborator {
  id: number;
  client_id: number;
  email: string;
  display_name: string;
  role: 'copywriter' | 'reviewer';
  user_id: string | null;
  can_view_kickoff: boolean;
  can_view_feedbacks: boolean;
  can_view_checklist: boolean;
  can_view_contracts: boolean;
}

export type NavSection =
  | 'overview'
  | 'notifications'
  | 'checklist'
  | 'project'
  | 'kickoff'
  | 'curations'
  | 'scripts'
  | 'carousels'
  | 'youtube'
  | 'ads'
  | 'feedbacks'
  | 'references';

export const PROJECT_DOC_CATEGORIES = ['Apresentação', 'Contrato', 'Documento'] as const;
