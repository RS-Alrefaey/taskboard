// src/comps/Board.tsx
import { useState, useMemo } from "react";
import { useTasks } from "../context/TaskContext";
import Column from "./Column";
import TaskCard from "./TaskCard";
import type { Task, Status, Priority } from "../types";
import { DragDropContext, Draggable } from "@hello-pangea/dnd";
import type { DropResult } from "@hello-pangea/dnd";

const COLUMNS: { title: string; status: Status; colorClass: string }[] = [
  { title: "Backlog", status: "backlog", colorClass: "bg-slate-500" },
  { title: "To Do", status: "todo", colorClass: "bg-blue-500" },
  { title: "In Progress", status: "inprogress", colorClass: "bg-amber-500" },
  { title: "Need Review", status: "review", colorClass: "bg-purple-500" },
];

export default function Board() {
  const { tasks, moveTask } = useTasks();

  // Controls
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState<"" | Priority>("");
  const [assignee, setAssignee] = useState("");

  // Filtering
  const filtered = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return tasks.filter((t) => {
      const matchesSearch =
        searchText === "" ||
        t.title.toLowerCase().includes(searchText) ||
        (t.tags ?? []).some((tag) => tag.toLowerCase().includes(searchText));

      const matchesPriority = priority === "" || t.priority === priority;

      // normalize both sides so " Razan " === "razan"
      const tAssignee = (t.assignee?.trim() || "unassigned").toLowerCase();
      const chosen = assignee.trim().toLowerCase();
      const matchesAssignee = assignee === "" || tAssignee === chosen;

      return matchesSearch && matchesPriority && matchesAssignee;
    });
  }, [tasks, search, priority, assignee]);

  // Assignee dropdown options (normalized, unique, sorted)
  const assigneeOptions = useMemo(() => {
    const names = tasks.map((t) => {
      const raw = (t.assignee ?? "").trim();
      return raw === "" ? "unassigned" : raw.toLowerCase();
    });
    return Array.from(new Set(names)).sort();
  }, [tasks]);

  const byStatus = (arr: Task[], status: Status) =>
    arr.filter((t) => t.status === status);

  // DnD handler: move between columns (no same-column reordering)
  function handleDragEnd(result: DropResult) {
    const { source, destination, draggableId } = result;
    if (!destination) return;

    const from = source.droppableId as Status;
    const to = destination.droppableId as Status;
    if (from === to) return;

    moveTask(Number(draggableId), to);
  }

  return (
    <div className="p-4 space-y-4 m-5 rounded-2xl border border-slate-300 dark:border-slate-800 shadow-sm dark:bg-slate-900">
      {/* Controls */}
      <div className="flex flex-wrap gap-2 items-center">
        <h2 className="text-2xl pb-3 sm:pb-0 sm:text-lg font-semibold text-slate-900 dark:text-slate-100">
          List of Tasks
        </h2>

        <div className="flex flex-wrap gap-2 items-center justify-center">
          {/* Search */}
          <input
            type="text"
            placeholder="Search by title or tag..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 flex-1 min-w-[100px]
                     rounded border border-slate-300 dark:border-slate-700
                     bg-white dark:bg-slate-800
                     text-slate-900 dark:text-slate-100
                     px-3
                     placeholder:text-slate-400 dark:placeholder:text-slate-500
                     focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          {/* Assignee */}
          <select
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
            className="h-10 rounded border border-slate-300 dark:border-slate-700
                     bg-white dark:bg-slate-800
                     text-slate-900 dark:text-slate-100
                     px-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All assignees</option>
            {assigneeOptions.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>

          {/* Priority */}
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as "" | Priority)}
            className="h-10 rounded border border-slate-300 dark:border-slate-700
                     bg-white dark:bg-slate-800
                     text-slate-900 dark:text-slate-100
                     px-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>

      {/* Columns + DnD */}
      <DragDropContext onDragEnd={handleDragEnd}>
        {" "}
        {/* top level provider */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 items-start">
          {COLUMNS.map(({ title, status, colorClass }) => {
            const list = byStatus(filtered, status);
            return (
              <Column
                key={status}
                title={title}
                status={status}
                colorClass={colorClass}
              >
                {list.map((task, index) => (
                  // draggableId, index
                  <Draggable
                    key={task.id}
                    draggableId={String(task.id)}
                    index={index}
                  >
                    {(provided) => (
                      <div
                        ref={provided.innerRef} // position the node
                        {...provided.draggableProps} // wires drag events
                        {...provided.dragHandleProps} // defines the grab area
                      >
                        <TaskCard task={task} />
                      </div>
                    )}
                  </Draggable>
                ))}
              </Column>
            );
          })}
        </div>
      </DragDropContext>
    </div>
  );
}
