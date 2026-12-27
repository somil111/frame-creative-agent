import type { AgentProgress } from "@/lib/types";

export default function TaskProgress({ tasks }: { tasks?: AgentProgress[] }) {
  if (!tasks?.length) return null;
  return (
    <section className="task-list" aria-label="Agent tasks">
      <h4>Agent activity</h4>
      {tasks.map(task => (
        <div className="task-row" key={task.id}>
          <span className="task-name">{task.name}</span>
          <span className="task-state">{task.status.replaceAll("_", " ")}</span>
          {task.message && <p className="muted">{task.message}</p>}
          {typeof task.completed === "number" && typeof task.total === "number" && task.total > 0 &&
            <progress value={task.completed} max={task.total} aria-label={task.name} />}
        </div>
      ))}
    </section>
  );
}

