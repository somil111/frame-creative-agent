import type { ThreadState } from "./types";

export interface SavedThread extends ThreadState {
  id: string;
  updatedAt: number;
}

export interface Workspace {
  activeId: string;
  threads: SavedThread[];
}

const WORKSPACE_KEY = "creative-agent-workspace-v2";
const LEGACY_KEY = "creative-agent-thread-v1";

export function emptyThread(id: string): SavedThread {
  return { id, conversationId: null, messages: [], updatedAt: Date.now() };
}

export function loadWorkspace(): Workspace {
  const fallback: Workspace = { activeId: "initial", threads: [emptyThread("initial")] };
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(WORKSPACE_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Workspace;
      if (Array.isArray(saved.threads) && saved.threads.length &&
          saved.threads.every(t => typeof t.id === "string" && Array.isArray(t.messages))) {
        const threads = saved.threads.map(t => ({
          ...t,
          messages: t.messages.map(m => ({
            ...m,
            interrupted: Boolean(m.responseId) &&
              m.phase !== "finished" && m.phase !== "waiting_for_input",
          })),
        }));
        return {
          activeId: threads.some(t => t.id === saved.activeId) ? saved.activeId : threads[0].id,
          threads,
        };
      }
    }
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const thread = JSON.parse(legacy) as ThreadState;
      if (Array.isArray(thread.messages)) {
        return {
          activeId: "initial",
          threads: [{
            ...thread, id: "initial", updatedAt: Date.now(),
            messages: thread.messages.map(m => ({
              ...m,
              interrupted: Boolean(m.responseId) &&
                m.phase !== "finished" && m.phase !== "waiting_for_input",
            })),
          }],
        };
      }
    }
  } catch {
    // Browser storage can be unavailable or contain an older format.
  }
  return fallback;
}

export function saveWorkspace(workspace: Workspace) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(WORKSPACE_KEY, JSON.stringify(workspace));
  } catch {
    // The current workspace remains usable in memory.
  }
}

