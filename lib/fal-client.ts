import { createFalClient } from "@fal-ai/client";

import type {
  AgentPhase,
  AgentSnapshot,
  AgentProgress,
  MediaItem,
  PendingInput,
} from "./types";

export function getFalClient() {
  const key = process.env.FAL_KEY;

  if (!key) {
    throw new Error("FAL_KEY is missing.");
  }

  return createFalClient({
    credentials: key,
  });
}

export function getAgent() {
  return getFalClient().agent;
}

export function normalizeSnapshot(response: {
  id: string;
  status: string;
  fal: {
    conversation_id?: string;
    phase: string;
  };
  output_text: string;
  artifacts: unknown[];
  pending_inputs: unknown[];
  output?: unknown[];
  error?: unknown;
}): AgentSnapshot {
  const media: MediaItem[] = [];
  const seen = new Set<string>();

  for (const raw of response.artifacts ?? []) {
    const artifact = raw as {
      id?: string;
      media_type?: string;
      files?: {
        url?: string;
        mime_type?: string;
        content_type?: string;
      }[];
    };

    for (const file of artifact.files ?? []) {
      if (!file.url || seen.has(file.url)) continue;

      const mime =
        file.mime_type || file.content_type || "";

      const type =
        artifact.media_type === "image" ||
        mime.startsWith("image/") ||
        /\.(png|jpg|jpeg|webp)(?:\?|$)/i.test(file.url)
          ? "image"
          : artifact.media_type === "video" ||
            mime.startsWith("video/") ||
            /\.mp4(?:\?|$)/i.test(file.url)
          ? "video"
          : undefined;

      if (!type) continue;

      seen.add(file.url);

      media.push({
        id: (artifact.id || "artifact") + "-" + media.length,
        url: file.url,
        type,
        mimeType: mime,
      });
    }
  }

  const progress: AgentProgress[] = [];

  for (const raw of response.output ?? []) {
    const item = raw as {
      id?: string;
      type?: string;
      name?: string;
      status?: string;
      progress?: {
        completed?: number;
        total?: number;
        message?: string;
      };
    };

    if (item.type !== "fal.operation" || !item.id) continue;

    progress.push({
      id: item.id,
      name: item.name || "Agent task",
      status: item.status || "queued",
      message: item.progress?.message,
      completed: item.progress?.completed,
      total: item.progress?.total,
    });
  }

  let error: string | undefined;

  if (typeof response.error === "string") {
    error = response.error;
  } else if (
    response.error &&
    typeof response.error === "object" &&
    "message" in response.error &&
    typeof response.error.message === "string"
  ) {
    error = response.error.message;
  } else if (response.error) {
    error = "Agent request failed.";
  }

  if (
    !error &&
    ["failed", "incomplete", "cancelled"].includes(response.status)
  ) {
    error = "Agent response " + response.status + ".";
  }

  return {
    id: response.id,
    conversationId: response.fal?.conversation_id,
    status: response.status,
    phase: response.fal?.phase as AgentPhase,
    text: response.output_text || "",
    media,
    pending: (response.pending_inputs ?? []) as PendingInput[],
    progress,
    error,
  };
}