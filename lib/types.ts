export type MediaKind = "image" | "video";
export type AgentPhase = "queued" | "running" | "waiting_for_input" | "cancelling" | "finished";

export interface MediaItem {
  id: string;
  url: string;
  type: MediaKind;
  mimeType?: string;
}

export interface QuestionOption {
  id: string;
  label?: string;
  text?: string;
  description?: string;
}

export interface AgentQuestion {
  id: string;
  text?: string;
  question?: string;
  label?: string;
  options?: QuestionOption[];
  multiple?: boolean;
  allow_text?: boolean;
}

export interface PendingInput {
  id: string;
  input_request_id?: string;
  kind?: string;
  type?: string;
  prompt?: string;
  text?: string;
  title?: string;
  message?: string;
  questions?: AgentQuestion[];
  payload?: { questions?: AgentQuestion[] };
  accepted_answers?: string[];
}

export interface QuestionAnswer {
  question_id: string;
  selected_option_ids: string[];
  text?: string;
}

export type AgentAnswer =
  | { kind: "answers"; answers: QuestionAnswer[] }
  | { kind: "approval"; decision: "approve" | "reject" };

export interface AgentProgress {
  id: string;
  name: string;
  status: string;
  message?: string;
  completed?: number;
  total?: number;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  createdAt: number;
  kind?: MediaKind;
  responseId?: string;
  phase?: AgentPhase;
  media?: MediaItem[];
  pending?: PendingInput[];
  progress?: AgentProgress[];
  error?: string;
  interrupted?: boolean;
  referenceUrl?: string;
}

export interface AgentSnapshot {
  id: string;
  conversationId?: string;
  status: string;
  phase: AgentPhase;
  text: string;
  media: MediaItem[];
  pending: PendingInput[];
  progress: AgentProgress[];
  error?: string;
}

export type AgentEvent =
  | { type: "snapshot"; data: AgentSnapshot }
  | { type: "error"; error: string };

export interface ThreadState {
  conversationId: string | null;
  messages: Message[];
}

