# TaskBoard

#### A simple, modern, responsive task management board , it supports full CRUD, search, filter, dark mode, and local persistence. Built with React js, TS, Tailwind and dnd. 
<br>
#### [Live demo on Vercel](https://taskboard-lemon-delta.vercel.app/)
---
### ✨ Features
- Four columns: Backlog, To Do, In Progress, Need Review
- CRUD: create, edit, delete tasks (title, description, priority, assignee, tags)
- Drag & Drop: move between columns
- Search: by title or tag
- Filters: by priority and assignee (assignee list auto-updates)
- Dark Mode: manual toggle (persists via localStorage)
- Responsive: desktop / tablet / mobile with Tailwind
- Local persistence: tasks & counters saved to localStorage

---

### 🧰 Tech Stack
 - React 18 + 
 - TypeScript 
 - Vite (dev/build) 
 - Tailwind CSS
   Formik + Yup (form + validation) 
   hello-pangea/dnd (drag &   
   drop) 
   lucide-react (icons) 
   material-tailwind (DD menu)

---
### 🚀 Quick Start

    # 1) Install deps
    npm install
    
    # 2) Start dev server
    npm run dev
    # -> http://localhost:5173
    
    # 3) Production build
    npm run build
    
    # 4) Preview the build locally
    npm run preview
    # -> http://localhost:4173

### 📝 Notes & Assumptions

-   No backend: this is **frontend-only**; data persists in **`localStorage`**.
    
-   Single-user scope: no auth, no multi-user syncing/conflicts.
    
-   **IDs** are numeric and increment from a counter persisted in `localStorage`.
    
-   **Assignee** is normalized: `.trim().toLowerCase()`, empty → `"unassigned"`.
    
-   **Tags** are comma-separated input, normalized to lowercase array.
    
-   Dragging across columns changes `status` only; order within a column is not persisted across reloads (can be added).
