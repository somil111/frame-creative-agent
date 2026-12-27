import { NextRequest } from "next/server";
import { getAgent, normalizeSnapshot } from "@/lib/fal-client";

import type {
  AgentAnswer,
  AgentEvent,
  MediaKind,
} from "@/lib/types";

export const maxDuration = 300;

interface AgentRequest {
  action: "turn" | "answer" | "observe";
  prompt?: string;
  kind?: MediaKind;
  conversationId?: string | null;
  responseId?: string;
  inputRequestId?: string;
  answer?: AgentAnswer;
  idempotencyKey?: string;
  referenceUrl?: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as AgentRequest;

    if (!body || typeof body !== "object") {
      return Response.json(
        { error: "Invalid request body." },
        { status: 400 }
      );
    }

    if (body.action === "turn") {
      if (
        typeof body.prompt !== "string" ||
        !body.prompt.trim() ||
        body.prompt.length > 4000
      ) {
        return Response.json(
          { error: "Enter a prompt up to 4000 characters." },
          { status: 400 }
        );
      }

      if (body.kind !== "image" && body.kind !== "video") {
        return Response.json(
          { error: "Choose image or video." },
          { status: 400 }
        );
      }
    } else if (
      body.action === "answer" ||
      body.action === "observe"
    ) {
      if (!body.responseId) {
        return Response.json(
          { error: "Response ID is required." },
          { status: 400 }
        );
      }

      if (
        body.action === "answer" &&
        (!body.inputRequestId ||
          !body.answer ||
          !body.idempotencyKey)
      ) {
        return Response.json(
          { error: "Incomplete answer." },
          { status: 400 }
        );
      }
    } else {
      return Response.json(
        { error: "Invalid action." },
        { status: 400 }
      );
    }

    const agent = getAgent();
    const encoder = new TextEncoder();

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        let closed = false;

        function send(event: AgentEvent) {
          if (closed) return;

          try {
            controller.enqueue(
              encoder.encode(JSON.stringify(event) + "\n")
            );
          } catch {
            closed = true;
          }
        }

        try {
          if (body.action === "turn") {
            const prompt =
              `Generate one ${body.kind} for this creative brief: ` +
              body.prompt!.trim();

            const input: Parameters<
              typeof agent.stream
            >[0]["input"] = body.referenceUrl
              ? [
                  {
                    role: "user",
                    content: [
                      {
                        type: "input_text",
                        text: prompt,
                      },
                      {
                        type: "input_image",
                        image_url: body.referenceUrl,
                      },
                    ],
                  },
                ]
              : prompt;

            const updates = agent.stream({
              input,

              ...(body.conversationId
                ? { conversation: body.conversationId }
                : {}),

              fal: {
                on_ambiguity: "ask",
              },
            });

            for await (const response of updates) {
              if (closed) break;

              send({
                type: "snapshot",
                data: normalizeSnapshot(response),
              });
            }
          } else {
            if (body.action === "answer") {
              await agent.responses.answer(
                body.responseId!,
                {
                  input_request_id: body.inputRequestId!,
                  answer: body.answer!,
                },
                {
                  idempotencyKey: body.idempotencyKey!,
                }
              );
            }

            const updates = agent.responses.stream(
              body.responseId!
            );

            for await (const response of updates) {
              if (closed) break;

              send({
                type: "snapshot",
                data: normalizeSnapshot(response),
              });
            }
          }
        } catch (error) {
          send({
            type: "error",
            error:
              error instanceof Error
                ? error.message
                : "Agent request failed.",
          });
        } finally {
          if (!closed) {
            try {
              controller.close();
            } catch {
              // Browser disconnected.
            }
          }
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unexpected error.",
      },
      { status: 500 }
    );
  }
}