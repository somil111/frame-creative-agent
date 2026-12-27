"use client";

import { useEffect, useRef } from "react";

import type {
  AgentAnswer,
  Message,
} from "@/lib/types";

import MessageBubble from "./MessageBubble";

interface Props {
  messages: Message[];
  busy: boolean;

  onAnswer: (
    message: Message,
    requestId: string,
    answer: AgentAnswer
  ) => void;

  onResume: (message: Message) => void;
}

export default function ChatThread({
  messages,
  busy,
  onAnswer,
  onResume,
}: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      block: "end",
    });
  }, [messages]);

  return (
    <section className="chat-thread">
      {messages.length === 0 ? (
        <div className="welcome">
          <span className="eyebrow">
            CREATIVE WORKSPACE
          </span>

          <h1>What shall we create?</h1>

          <p>
            Generate images and videos with your AI creative agent.
          </p>
        </div>
      ) : (
        messages.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            busy={busy}
            onAnswer={onAnswer}
            onResume={onResume}
          />
        ))
      )}

      <div ref={bottomRef} />
    </section>
  );
}