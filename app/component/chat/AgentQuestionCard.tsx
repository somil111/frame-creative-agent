"use client";

import { useState } from "react";

import type {
  AgentAnswer,
  PendingInput,
  QuestionAnswer,
} from "@/lib/types";

interface Props {
  request: PendingInput;
  disabled: boolean;
  onAnswer: (
    requestId: string,
    answer: AgentAnswer
  ) => void;
}

export default function AgentQuestionCard({
  request,
  disabled,
  onAnswer,
}: Props) {
  const questions =
    request.questions ??
    request.payload?.questions ??
    [];

  const isApproval =
    request.kind === "approval" ||
    request.type === "approval" ||
    Boolean(request.accepted_answers);

  const [selected, setSelected] = useState<
    Record<string, string[]>
  >({});

  const [texts, setTexts] = useState<
    Record<string, string>
  >({});

  const [error, setError] = useState("");

  const requestId =
    request.input_request_id || request.id;

  function toggleOption(
    questionId: string,
    optionId: string,
    multiple: boolean
  ) {
    setSelected((current) => {
      const previous = current[questionId] || [];

      const next = multiple
        ? previous.includes(optionId)
          ? previous.filter(
              (id) => id !== optionId
            )
          : [...previous, optionId]
        : [optionId];

      return {
        ...current,
        [questionId]: next,
      };
    });
  }

  function submitAnswers() {
    const answers: QuestionAnswer[] =
      questions.map((question) => ({
        question_id: question.id,
        selected_option_ids:
          selected[question.id] || [],
        ...(texts[question.id]?.trim()
          ? {
              text: texts[question.id].trim(),
            }
          : {}),
      }));

    if (
      !answers.length ||
      answers.some(
        (answer) =>
          !answer.selected_option_ids.length &&
          !answer.text
      )
    ) {
      setError("Answer each question first.");
      return;
    }

    setError("");

    onAnswer(requestId, {
      kind: "answers",
      answers,
    });
  }

  return (
    <div className="question-card">
      <h3>
        {isApproval
          ? "Approval requested"
          : "Agent needs your input"}
      </h3>

      {request.prompt && <p>{request.prompt}</p>}

      {(request.text ||
        request.title ||
        request.message) && (
        <p>
          {request.text ||
            request.title ||
            request.message}
        </p>
      )}

      {isApproval ? (
        <div className="question-actions">
          <button
            disabled={disabled}
            onClick={() =>
              onAnswer(requestId, {
                kind: "approval",
                decision: "approve",
              })
            }
          >
            Approve
          </button>

          <button
            className="secondary"
            disabled={disabled}
            onClick={() =>
              onAnswer(requestId, {
                kind: "approval",
                decision: "reject",
              })
            }
          >
            Reject
          </button>
        </div>
      ) : (
        <>
          {questions.map((question) => (
            <fieldset key={question.id}>
              <legend>
                {question.text ||
                  question.question ||
                  question.label ||
                  "Choose an answer"}
              </legend>

              {question.options?.map(
                (option) => (
                  <label
                    key={option.id}
                    className="option"
                  >
                    <input
                      type={
                        question.multiple
                          ? "checkbox"
                          : "radio"
                      }
                      name={question.id}
                      checked={(
                        selected[
                          question.id
                        ] || []
                      ).includes(option.id)}
                      onChange={() =>
                        toggleOption(
                          question.id,
                          option.id,
                          Boolean(
                            question.multiple
                          )
                        )
                      }
                    />

                    {option.label ||
                      option.text ||
                      option.id}
                  </label>
                )
              )}

              {question.allow_text && (
                <input
                  className="text-input"
                  placeholder="Your answer"
                  maxLength={2000}
                  value={
                    texts[question.id] || ""
                  }
                  onChange={(event) =>
                    setTexts((current) => ({
                      ...current,
                      [question.id]:
                        event.target.value,
                    }))
                  }
                />
              )}
            </fieldset>
          ))}

          {error && (
            <p className="error">{error}</p>
          )}

          <button
            disabled={disabled}
            onClick={submitAnswers}
          >
            Submit answers
          </button>
        </>
      )}
    </div>
  );
}