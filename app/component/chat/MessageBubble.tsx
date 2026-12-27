import type { AgentAnswer, Message } from "@/lib/types";

import GenerationStatus from "../media/GenerationStatus";
import MediaResultCard from "../media/MediaResultCard";
import TaskProgress from "../media/TaskProgress";
import AgentQuestionCard from "./AgentQuestionCard";

interface Props {
  message: Message;
  busy: boolean;

  onAnswer: (
    message: Message,
    requestId: string,
    answer: AgentAnswer
  ) => void;

  onResume: (message: Message) => void;
}

export default function MessageBubble({
  message,
  busy,
  onAnswer,
  onResume,
}: Props) {
  const isUser = message.role === "user";

  return (
    <article
      className={
        isUser
          ? "message user-message"
          : "message assistant-message"
      }
    >
      <div className="message-label">
        {isUser ? "You" : "✦ Creative Agent"}
      </div>

      {message.text && (
        <div className="message-text">
          {message.text}
        </div>
      )}

      {message.referenceUrl && (
        <div className="reference-label">
          Reference image attached
        </div>
      )}

      {!isUser && (
        <>
          <GenerationStatus phase={message.phase} />
          <TaskProgress tasks={message.progress} />

          {message.media?.map((media) => (
            <MediaResultCard
              key={media.id}
              media={media}
            />
          ))}

          {message.phase === "waiting_for_input" &&
            message.pending?.map((request) => (
              <AgentQuestionCard
                key={request.input_request_id || request.id}
                request={request}
                disabled={busy}
                onAnswer={(id, answer) =>
                  onAnswer(message, id, answer)
                }
              />
            ))}

          {message.error && (
            <p className="error">{message.error}</p>
          )}

          {message.interrupted && message.responseId && (
            <button
              className="secondary"
              disabled={busy}
              onClick={() => onResume(message)}
            >
              Resume updates
            </button>
          )}
        </>
      )}
    </article>
  );
}