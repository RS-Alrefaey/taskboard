import "./App.css";
import Header from "./comps/Header";
import TaskForm from "./comps/TaskForm";
import Board from "./comps/Board";

export default function App() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      <Header />
      <main className="max-w-6xl mx-auto p-4 space-y-4">
        <TaskForm />
        <Board />
      </main>
    </div>
  );
}
