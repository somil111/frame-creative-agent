import type { AgentPhase } from "@/lib/types";

interface Props {
  phase?: AgentPhase;
}

const labels: Record<AgentPhase, string> = {
  queued: "Waiting in queue",
  running: "Generating creative output",
  waiting_for_input: "Waiting for your input",
  cancelling: "Cancelling",
  finished: "Generation complete",
};

export default function GenerationStatus({ phase }: Props) {
  if (!phase || phase === "finished") return null;

  return (
    <div className="generation-status">
      <span
        className={
          phase === "waiting_for_input"
            ? "status-dot waiting"
            : "status-dot"
        }
      />

      <div>
        <strong>{labels[phase] ?? phase}</strong>
        <p className="muted">
          fal Agent · {phase.replaceAll("_", " ")}
        </p>
      </div>
    </div>
  );
}