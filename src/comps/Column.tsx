import React from "react";
import type { Status } from "../types";
import { Droppable } from "@hello-pangea/dnd";

type ColumnProps = {
  title: string; // Display name, e.g. "Backlog"
  status: Status; // Id, e.g. "backlog" | "todo" | "inprogress" | "review"
  colorClass: string; // Tailwind bg color class for the dot, e.g. "bg-slate-500"
  children?: React.ReactNode; // later you can render TaskCards here
};

export default function Column({
  title,
  status,
  colorClass,
  children,
}: ColumnProps) {


  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4">
      {/* Header: color dot + title + status id */}
      <div className="flex items-center gap-2 mb-3">
        <span
          className={`h-2.5 w-2.5 rounded-full ${colorClass}`}
          aria-hidden="true"
        />
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {title}
        </h2>
      </div>


{/* declares this column as a drop zone; droppableId (string) 
identifies it (used in onDragEnd as destination.droppableId */}
      <Droppable droppableId={status}>
        {(provided, snapshot) => ( // render-prop: library calls this on render/drag
          <div
            ref={provided.innerRef} // MUST attach: lets DnD measure/control this node
            {...provided.droppableProps} // MUST spread: wires drop handlers/ARIA
            className={`space-y-3 transition
              ${
                snapshot.isDraggingOver // live state of this droppable
                  ? "bg-slate-50 dark:bg-slate-800/50"
                  : ""
              } 
              min-h-6 p-1 rounded-md`}
          >
            {children} {/* your draggable items rendered inside, which contains the taskcards*/}
            {provided.placeholder /* keeps space while dragging */}
          </div>
        )}
      </Droppable>
    </section>
  );
}
