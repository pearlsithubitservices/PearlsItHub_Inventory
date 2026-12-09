
import { useState } from "react";
import { Check, ChevronRight, ClipboardCheck } from "lucide-react";

const initialTasks = [
  {
    id: 1,
    title: "Process GRN for PO-1025",
    completed: true,
  },
  {
    id: 2,
    title: "Update stock for new arrivals",
    completed: false,
  },
  {
    id: 3,
    title: "Verify low stock items",
    completed: false,
  },
  {
    id: 4,
    title: "Prepare stock for today's dispatch",
    completed: false,
  },
];

const AssignedTasks = ({ onViewAll }) => {
  const [tasks, setTasks] = useState(initialTasks);

  const toggleTask = (taskId) => {
    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.id === taskId
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  };

  return (
    <div className="h-full rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ClipboardCheck
            size={21}
            className="text-violet-600"
          />

          <h2 className="text-base font-bold text-slate-900">
            My Assigned Tasks
          </h2>
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="flex items-center gap-1 text-sm font-semibold text-violet-700 hover:text-violet-900"
        >
          View All
          <ChevronRight size={17} />
        </button>
      </div>

      {/* Task List */}
      <div className="space-y-1">
        {tasks.map((task) => (
          <div
            key={task.id}
            className="flex items-center justify-between rounded-lg px-2 py-2 transition hover:bg-slate-50"
          >
            <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() => toggleTask(task.id)}
                className="h-4 w-4 shrink-0 cursor-pointer accent-green-600"
              />

              <span
                className={`truncate text-sm ${
                  task.completed
                    ? "text-slate-500 line-through"
                    : "font-medium text-slate-800"
                }`}
              >
                {task.title}
              </span>
            </label>

            <button
              type="button"
              aria-label={`Open task: ${task.title}`}
              className="ml-2 shrink-0 text-slate-500 hover:text-violet-700"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        ))}
      </div>

      {/* Task Summary */}
      <div className="mt-3 border-t border-gray-100 pt-3">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>
            Completed: {tasks.filter((task) => task.completed).length} /{" "}
            {tasks.length}
          </span>

          <span className="flex items-center gap-1 text-green-600">
            <Check size={14} />
            Task progress
          </span>
        </div>
      </div>
    </div>
  );
};

export default AssignedTasks;
