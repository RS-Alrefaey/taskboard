import { createContext, useContext, useState, useEffect, useMemo } from "react";
import type { ReactNode } from "react";
import type { Task, Status } from "../types";

type TaskContextType = {
  // DATA
  tasks: Task[];

  // FLOW (UI state)
  selectedId: number | null;
  currentTask: Task | undefined;

  // FLOW ACTIONS
  selectTask: (id: number) => void;
  clearSelection: () => void;

  // CRUD
  addTask: (t: Omit<Task, "id">) => void;
  updateTask: (id: number, updated: Partial<Task>) => void;
  deleteTask: (id: number) => void;
  moveTask: (id: number, to: Status) => void;

  // CONVENIENCE
  submitTask: (t: Omit<Task, "id">) => void; // add or update based on selectedId
};

const TaskContext = createContext<TaskContextType | undefined>(undefined);

const TASKS_KEY = "taskboard:v1:tasks";
const COUNTER_KEY = "taskboard:v1:counter";

export function TaskProvider({ children }: { children: ReactNode }) {
  // ---------- DATA ----------
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const raw = localStorage.getItem(TASKS_KEY);
      return raw ? (JSON.parse(raw) as Task[]) : [];
    } catch {
      return [];
    }
  });

  const [counter, setCounter] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(COUNTER_KEY);
      if (saved) return JSON.parse(saved);
      const maxId = (JSON.parse(localStorage.getItem(TASKS_KEY) || "[]") as Task[])
        .reduce((max, t) => Math.max(max, t.id), 0);
      return maxId + 1;
    } catch {
      return 1;
    }
  });

  useEffect(() => {
    try { localStorage.setItem(TASKS_KEY, JSON.stringify(tasks)); } catch {}
  }, [tasks]);

  useEffect(() => {
    try { localStorage.setItem(COUNTER_KEY, JSON.stringify(counter)); } catch {}
  }, [counter]);

  // ---------- FLOW ----------
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const currentTask = useMemo(
    () => (selectedId == null ? undefined : tasks.find(t => t.id === selectedId)),
    [selectedId, tasks]
  );

  const selectTask = (id: number) => setSelectedId(id);
  const clearSelection = () => setSelectedId(null);

  // ---------- CRUD ----------
  const addTask: TaskContextType["addTask"] = (t) => {
    setTasks(prev => [...prev, { ...t, id: counter }]);
    setCounter(prev => prev + 1);
  };

  const updateTask: TaskContextType["updateTask"] = (id, updated) => {
    setTasks(prev => prev.map(task => (task.id === id ? { ...task, ...updated } : task)));
  };

  const moveTask: TaskContextType["moveTask"] = (id, to) => {
    setTasks(prev => prev.map(task => (task.id === id ? { ...task, status: to } : task)));
  };

  const deleteTask: TaskContextType["deleteTask"] = (id) => {
    setTasks(prev => prev.filter(task => task.id !== id));
    // if you delete the selected one, clear selection
    setSelectedId(prevId => (prevId === id ? null : prevId));
  };

  // ---------- CONVENIENCE ----------
  const submitTask: TaskContextType["submitTask"] = (values) => {
    if (selectedId == null) {
      addTask(values);        // create
    } else {
      updateTask(selectedId, values); // edit
    }
    clearSelection();
  };

  // ---------- VALUE ----------
  const value = useMemo(
    () => ({
      // data
      tasks,

      // flow
      selectedId,
      currentTask,
      selectTask,
      clearSelection,

      // crud
      addTask,
      updateTask,
      deleteTask,
      moveTask,

      // convenience
      submitTask,
    }),
    [tasks, selectedId] // re-create value only when these change
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error("useTasks must be used inside <TaskProvider>");
  return ctx;
}
