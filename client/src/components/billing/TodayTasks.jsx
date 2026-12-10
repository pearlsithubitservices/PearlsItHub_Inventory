
import { useState } from "react";
import { ClipboardList, ChevronRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const initialTasks = [
  { id: 1, title: "Process New Bills", count: 12, completed: false, path: "/billing/new" },
  { id: 2, title: "Collect Payments", count: 3, completed: false, path: "/billing/payments" },
  { id: 3, title: "Handle Returns", count: 1, completed: false, path: "/billing/returns" },
  { id: 4, title: "Reconcile End of Day", count: 0, completed: false, path: "/billing/payments" },
];

export default function TodayTasks() {
  const [tasks, setTasks] = useState(initialTasks);
  const navigate = useNavigate();

  const toggleTask = (id) => {
    setTasks((current) =>
      current.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <ClipboardList size={22} className="text-violet-600" />
        <h3 className="text-lg font-bold text-slate-900">
          Today's Tasks
        </h3>
      </div>

      <div className="space-y-4">
        {tasks.map((task) => (
          <div key={task.id} className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={task.completed}
              onChange={() => toggleTask(task.id)}
              className="h-5 w-5 cursor-pointer accent-violet-600"
              aria-label={`Complete ${task.title}`}
            />

            <button
              onClick={() => navigate(task.path)}
              className={`flex flex-1 items-center justify-between text-left text-sm font-medium ${
                task.completed
                  ? "text-slate-400 line-through"
                  : "text-slate-800 hover:text-violet-700"
              }`}
            >
              <span>
                {task.title}
                {task.count > 0 && (
                  <span className="ml-1 font-bold text-red-500">
                    ({task.count})
                  </span>
                )}
              </span>

              <ChevronRight size={18} className="shrink-0 text-slate-500" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
