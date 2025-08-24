
export type Status = "backlog" | "todo" | "inprogress" | "review";

export type Priority = "high" | "medium" | "low";

export type Task = {
    id: number;
    title: string;
    description : string;
    priority: Priority;
    assignee: string;
    status : Status;
    tags? : string[];
};