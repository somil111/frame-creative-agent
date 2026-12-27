"use client";

import { useEffect, useRef, useState } from "react";
import { emptyThread, loadWorkspace, saveWorkspace, type Workspace } from "@/lib/storage";
import type { AgentAnswer, AgentEvent, AgentPhase, MediaKind, Message, ThreadState } from "@/lib/types";

const INITIAL: Workspace = {
  activeId: "initial",
  threads: [{ id: "initial", conversationId: null, messages: [], updatedAt: 0 }],
};

export function useAgentChat() {
  const [workspace, setWorkspace] = useState<Workspace>(INITIAL);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const thread = workspace.threads.find(t => t.id === workspace.activeId) ?? workspace.threads[0];

  useEffect(() => {
    setWorkspace(loadWorkspace());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) saveWorkspace(workspace);
  }, [workspace, ready]);

  function setThread(update: (current: ThreadState) => ThreadState) {
    setWorkspace(current => ({
      ...current,
      threads: current.threads.map(t => t.id === current.activeId
        ? { ...t, ...update(t), updatedAt: Date.now() }
        : t),
    }));
  }

  function updateMessage(id: string, patch: Partial<Message>) {
    setThread(current => ({
      ...current,
      messages: current.messages.map(m => m.id === id ? { ...m, ...patch } : m),
    }));
  }

  async function consume(payload: Record<string, unknown>, messageId: string) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    let responseId = typeof payload.responseId === "string" ? payload.responseId : undefined;
    let lastPhase: AgentPhase | undefined;
    try {
      const response = await fetch("/api/agent", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error || "Agent request failed (HTTP " + response.status + ").");
      }
      if (!response.body) throw new Error("Missing response stream.");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      while (true) {
        const { value, done } = await reader.read();
        buffer += decoder.decode(value, { stream: !done });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line) as AgentEvent;
          if (event.type === "error") throw new Error(event.error);
          const s = event.data;
          responseId = s.id;
          lastPhase = s.phase;
          setThread(current => ({
            ...current,
            conversationId: s.conversationId ?? current.conversationId,
            messages: current.messages.map(m => m.id === messageId ? {
              ...m, responseId: s.id, text: s.text, phase: s.phase,
              media: s.media, pending: s.pending, progress: s.progress,
              error: s.error, interrupted: false,
            } : m),
          }));
        }
        if (done) break;
      }
      if (!lastPhase || (lastPhase !== "finished" && lastPhase !== "waiting_for_input")) {
        updateMessage(messageId, {
          interrupted: Boolean(responseId),
          error: "The stream ended early." + (responseId ? " Resume updates to check the response." : ""),
          ...(responseId ? {} : { phase: "finished" as const }),
        });
      }
    } catch (error) {
      updateMessage(messageId, {
        error: error instanceof Error ? error.message : "Agent request failed.",
        interrupted: Boolean(responseId),
        ...(responseId ? {} : { phase: "finished" as const }),
      });
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  async function sendPrompt(prompt: string, kind: MediaKind, referenceUrl?: string) {
    if (!prompt.trim() || busyRef.current || !ready) return;
    if (thread.messages.some(m => m.phase === "waiting_for_input")) return;
    const user: Message = {
      id: crypto.randomUUID(), role: "user", text: prompt.trim(), kind,
      referenceUrl, createdAt: Date.now(),
    };
    const assistant: Message = {
      id: crypto.randomUUID(), role: "assistant", text: "", phase: "queued",
      createdAt: Date.now(), media: [], pending: [], progress: [],
    };
    setThread(current => ({ ...current, messages: [...current.messages, user, assistant] }));
    await consume({ action: "turn", prompt: prompt.trim(), kind, referenceUrl,
      conversationId: thread.conversationId }, assistant.id);
  }

  async function answerQuestion(message: Message, inputRequestId: string, answer: AgentAnswer) {
    if (!message.responseId) return;
    await consume({ action: "answer", responseId: message.responseId, inputRequestId,
      answer, idempotencyKey: crypto.randomUUID() }, message.id);
  }

  async function resume(message: Message) {
    if (!message.responseId) return;
    await consume({ action: "observe", responseId: message.responseId }, message.id);
  }

  function newChat() {
    if (busyRef.current || !ready || !thread.messages.length) return;
    const fresh = emptyThread(crypto.randomUUID());
    setWorkspace(current => ({ activeId: fresh.id, threads: [...current.threads, fresh] }));
  }

  function openChat(id: string) {
    if (busyRef.current) return;
    setWorkspace(current => current.threads.some(t => t.id === id)
      ? { ...current, activeId: id } : current);
  }

  return { thread, threads: workspace.threads, activeId: workspace.activeId,
    ready, busy, sendPrompt, answerQuestion, resume, newChat, openChat };
}

