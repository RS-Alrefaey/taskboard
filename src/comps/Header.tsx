import { useDarkMode } from "../context/DarkModeContext";
import { Sun, Moon } from "lucide-react";



export default function Header() {

  const { isDark, toggleDarkMode } = useDarkMode();

   
  return (
 <header className="flex items-center justify-between p-4 border-b bg-white dark:bg-slate-900">
      <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
        Task Board
      </h1>

      <button
        onClick={toggleDarkMode}
        className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition"
      >
        {isDark ? <Sun className="h-6 w-6 text-amber-200" /> : <Moon className="h-6 w-6 text-blue-900" />}
      </button>
    </header>
  )
}

