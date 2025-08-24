import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useMemo } from "react";
import type { Task, Priority, Status } from "../types";
import { useTasks } from "../context/TaskContext";
import { EllipsisVertical } from "lucide-react";
import { Menu } from "@material-tailwind/react";

type TaskFormFields = {
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  assignee: string; // raw; normalized on submit
  tags: string; // comma-separated; parsed on submit
};

const schema = Yup.object({
  title: Yup.string()
    .trim()
    .min(1, "Title is required")
    .required("Title is required"),
  description: Yup.string().trim(),
  priority: Yup.mixed<Priority>().oneOf(["low", "medium", "high"]).required(),
  status: Yup.mixed<Status>()
    .oneOf(["backlog", "todo", "inprogress", "review"])
    .required(),
  assignee: Yup.string(),
  tags: Yup.string(),
});

function normalizeAssignee(raw: string) {
  const t = raw.trim();
  return t === "" ? "unassigned" : t.toLowerCase();
}

function parseTags(raw: string) {
  return raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export default function TaskForm() {
  const { currentTask, submitTask, clearSelection, deleteTask } = useTasks();

  const initialValues: TaskFormFields = useMemo(
    () => ({
      title: currentTask?.title ?? "",
      description: currentTask?.description ?? "",
      priority: currentTask?.priority ?? "medium",
      status: currentTask?.status ?? "backlog",
      assignee: currentTask?.assignee ?? "",
      tags: (currentTask?.tags ?? []).join(", "),
    }),
    [currentTask]
  );

  const priorityBadge = (p: Priority) => {
    switch (p) {
      case "high":
        return "bg-red-100 text-red-700 border-red-200";
      case "medium":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      default:
        return "bg-green-100 text-green-700 border-green-200";
    }
  };

  return (
    <section className="m-5 rounded-2xl border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm p-4">
      <Formik
        enableReinitialize
        initialValues={initialValues}
        validationSchema={schema}
        // this section is needed inside Formik opening tag, so it knows onSubmit what values should passed on and what are helper functions we want
        // then we define our logic so Formik could do exactly what we want
        onSubmit={(values, { resetForm }) => {
          const cleaned: Omit<Task, "id"> = {
            title: values.title.trim(),
            description: values.description.trim(),
            priority: values.priority,
            status: values.status,
            assignee: normalizeAssignee(values.assignee),
            tags: parseTags(values.tags),
          };
          submitTask(cleaned); // App decides add vs update
          resetForm(); // clear fields (back to create mode UX)
        }}
      >
        {({ values, isSubmitting, resetForm, dirty }) => (
          <>
            <div className="flex flex-col sm:flex-row items-center sm:justify-between mb-3">
              <div className="flex items-center gap-2">
                <span
                  className={`hidden sm:inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full border ${priorityBadge(
                    values.priority
                  )}`}
                >
                  {values.priority.toUpperCase()}
                </span>

                <h2 className="text-2xl pb-3 sm:pb-0 sm:text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {currentTask ? "Edit Task" : "Create Task"}
                </h2>

                <Menu>
                  <Menu.Trigger>
                    <EllipsisVertical className="hidden [@media(max-width:299px)]:flex h-7 w-7 text-slate-600 dark:text-slate-300  hover:bg-slate-100 dark:hover:bg-slate-700 p-1 rounded" />
                  </Menu.Trigger>

                  <Menu.Content className="bg-white absolute right-0 mt-2 w-32 rounded-lg border border-slate-200 dark:border-slate-700 dark:bg-slate-800 shadow-lg overflow-hidden z-10">
                    <Menu.Item
                      className="w-full text-left dark:text-gray-200 px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700"
                      type="submit"
                    >
                      {currentTask ? "Save" : "Add"}
                    </Menu.Item>

                    {dirty ||
                      (currentTask && (
                        <Menu.Item
                          className="w-full text-left dark:text-gray-200 px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-700"
                          onClick={() => {
                            resetForm(); // reset fields
                            clearSelection(); // exit edit mode
                          }}
                        >
                          Cancel
                        </Menu.Item>
                      ))}

                    {currentTask && (
                      <Menu.Item
                        className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                        onClick={() => {
                          deleteTask(currentTask.id);
                        }}
                      >
                        Delete
                      </Menu.Item>
                    )}
                  </Menu.Content>
                </Menu>
              </div>
            </div>

            {/* Form body */}
            <Form className="grid gap-3 md:grid-cols-2" id="task_form">
              {/* Title */}
              <div className="md:col-span-2">
                <label
                  htmlFor="title"
                  className="block text-sm font-medium mb-1 dark:text-slate-100"
                >
                  Title *
                </label>
                <Field
                  id="title"
                  name="title"
                  placeholder="Short, clear summary"
                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 outline-none focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-slate-400 dark:placeholder:text-slate-500 dark:text-slate-100"
                />
                <ErrorMessage
                  name="title"
                  component="div"
                  className="mt-1 text-sm text-red-600 dark:text-red-400"
                />
              </div>

              {/* Description */}
              <div className="md:col-span-2">
                <label
                  htmlFor="description"
                  className="block text-sm font-medium mb-1 dark:text-slate-100"
                >
                  Description
                </label>
                <Field
                  as="textarea"
                  id="description"
                  name="description"
                  rows={4}
                  placeholder="Add details that help someone complete the task"
                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 outline-none focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-slate-400 dark:placeholder:text-slate-500 dark:text-slate-100"
                />
              </div>

              {/* Priority */}
              <div>
                <label
                  htmlFor="priority"
                  className="block text-sm font-medium mb-1 dark:text-slate-100"
                >
                  Priority
                </label>
                <Field
                  as="select"
                  id="priority"
                  name="priority"
                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 outline-none focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-slate-100"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </Field>
              </div>

              {/* Status */}
              <div>
                <label
                  htmlFor="status"
                  className="block text-sm font-medium mb-1 dark:text-slate-100"
                >
                  Status
                </label>
                <Field
                  as="select"
                  id="status"
                  name="status"
                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 outline-none focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-slate-100"
                >
                  <option value="backlog">Backlog</option>
                  <option value="todo">To Do</option>
                  <option value="inprogress">In Progress</option>
                  <option value="review">Need Review</option>
                </Field>
              </div>

              {/* Assignee */}
              <div>
                <label
                  htmlFor="assignee"
                  className="block text-sm font-medium mb-1 dark:text-slate-100"
                >
                  Assignee
                </label>
                <Field
                  id="assignee"
                  name="assignee"
                  placeholder="e.g. Razan"
                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 outline-none focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-slate-400 dark:placeholder:text-slate-500 dark:text-slate-100"
                />
              </div>

              {/* Tags */}
              <div>
                <label
                  htmlFor="tags"
                  className="block text-sm font-medium mb-1 dark:text-slate-100"
                >
                  Tags
                </label>
                <Field
                  id="tags"
                  name="tags"
                  placeholder="comma, separated, tags"
                  className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 outline-none focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder:text-slate-400 dark:placeholder:text-slate-500 dark:text-slate-100"
                />
                <p className="mt-1 text-xs text-slate-500">
                  Example: <code>ui, login, bug</code>
                </p>
              </div>
            </Form>

            <div className="hidden [@media(min-width:300px)]:flex w-full items-center justify-center gap-2 mt-5">
              {/* Delete button: only show if editing an existing task */}

              <button
                type="submit"
                form="task_form"
                disabled={isSubmitting}
                className="px-2 py-1 sm:px-3 sm:py-1.5 rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {currentTask ? "Save" : "Add"}
              </button>


              {currentTask && (
                <button
                  type="button"
                  onClick={() => deleteTask(currentTask.id)}
                  className="px-2 py-1 sm:px-3 sm:py-1.5 rounded border border-red-200 text-red-700 hover:bg-red-50 
                 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-900/20"
                >
                  Delete
                </button>
              )}

              {
                (currentTask && (
                  <button
                    type="button"
                    onClick={() => {
                      resetForm(); // reset fields
                      clearSelection(); // exit edit mode
                    }}
                    className="px-2 py-1 sm:px-3 sm:py-1.5 rounded border border-slate-300 text-slate-700 hover:bg-slate-100 
               dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                ))}

            </div>
          </>
        )}
      </Formik>
    </section>
  );
}
