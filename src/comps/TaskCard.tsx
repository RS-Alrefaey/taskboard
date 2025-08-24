import type { Task, Priority } from "../types";
import { CircleDashed, EllipsisVertical } from "lucide-react";
import { useTasks } from "../context/TaskContext";

import { Menu } from "@material-tailwind/react";

type TaskCardProps = {
  task: Task;
};

const priorityBadge: Record<Priority, string> = {
  high: "bg-red-100 text-red-700 border-red-200",
  medium: "bg-yellow-100 text-yellow-700 border-yellow-200",
  low: "bg-green-100 text-green-700 border-green-200",
};

const priorityDot: Record<Priority, string> = {
  high: "text-red-700",
  medium: "text-yellow-700",
  low: "text-green-700",
};

export default function TaskCard({ task }: TaskCardProps) {
  const { selectTask, deleteTask } = useTasks();

  const assigneeLabel =
    task.assignee?.length === 0 ? "unassigned" : task.assignee; // check later

  return (
    <div
      role="button"
      tabIndex={0}
      className="group flex flex-col border border-slate-300 dark:border-slate-700 rounded-2xl gap-2 p-4 shadow-sm bg-white dark:bg-slate-800 hover:shadow-md transition"
    >
      {/* Top row: priority badge + menu */}
      <div className="flex items-start justify-between">
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-medium ${
            priorityBadge[task.priority]
          }`}
          title={`Priority: ${task.priority}`}
        >
          <CircleDashed className={`h-3 w-3 ${priorityDot[task.priority]}`} />
          {task.priority.toUpperCase()}
        </span>

        {/* Menu (ellipsis) */}
        <Menu>

          <Menu.Trigger>
            <EllipsisVertical className="h-7 w-7 text-slate-600 dark:text-slate-300  hover:bg-slate-100 dark:hover:bg-slate-700 p-1 rounded" />
          </Menu.Trigger>


          <Menu.Content className="bg-white absolute right-0 mt-2 w-32 rounded-lg border border-slate-200 dark:border-slate-700 dark:bg-slate-800 shadow-lg overflow-hidden z-10">

            <Menu.Item
              className="w-full text-left dark:text-gray-200 px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700"
              onClick={() => {
                selectTask(task.id);
              }}
            >
              Edit
            </Menu.Item>

            <Menu.Item
              className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
              onClick={() => {
                deleteTask(task.id);
              }}
            >
              Delete
            </Menu.Item>
          </Menu.Content>
        </Menu>
      </div>

      {/* Title */}
      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
        {task.title}
      </h3>

      {/* Description */}
      <p className="text-sm text-slate-600 dark:text-slate-300">
        {task.description || "—"}
      </p>

      {/* Assignee */}
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Assignee: <span className="font-medium">{assigneeLabel}</span>
      </p>
    </div>
  );
}
