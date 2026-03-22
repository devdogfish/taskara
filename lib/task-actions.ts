"use server"

export type Priority = "high" | "medium" | "low"
export type Category = "coursework" | "side-project" | "personal"

export type TaskData = {
  id: string
  title: string
  done: boolean
  priority: Priority
  category: Category
  dueDate?: string | null
  timeAnchor?: string | null
  sourceDoc?: string | null
  createdAt: string
}

let MOCK_TASKS: TaskData[] = [
  {
    id: "1",
    title: "Finish CS assignment 3",
    done: false,
    priority: "high",
    category: "coursework",
    dueDate: "2026-03-25",
    timeAnchor: null,
    sourceDoc: null,
    createdAt: new Date("2026-03-20").toISOString(),
  },
  {
    id: "2",
    title: "Review pull requests",
    done: true,
    priority: "medium",
    category: "side-project",
    dueDate: null,
    timeAnchor: null,
    sourceDoc: null,
    createdAt: new Date("2026-03-19").toISOString(),
  },
  {
    id: "3",
    title: "Go for a run",
    done: false,
    priority: "low",
    category: "personal",
    dueDate: null,
    timeAnchor: "morning",
    sourceDoc: null,
    createdAt: new Date("2026-03-18").toISOString(),
  },
]

let nextId = 4

export async function getTasks(): Promise<TaskData[]> {
  return [...MOCK_TASKS].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
}

export async function createTask(input: {
  title: string
  priority: Priority
  category: Category
  dueDate?: string
  timeAnchor?: string
  sourceDoc?: string
}): Promise<TaskData> {
  const task: TaskData = {
    id: String(nextId++),
    title: input.title,
    priority: input.priority,
    category: input.category,
    dueDate: input.dueDate ?? null,
    timeAnchor: input.timeAnchor ?? null,
    sourceDoc: input.sourceDoc ?? null,
    done: false,
    createdAt: new Date().toISOString(),
  }
  MOCK_TASKS.push(task)
  return task
}

export async function createManyTasks(
  inputs: Array<{
    title: string
    priority: Priority
    category: Category
    dueDate?: string
    timeAnchor?: string
    sourceDoc?: string
  }>
): Promise<TaskData[]> {
  const created = await Promise.all(inputs.map(createTask))
  return created
}

export async function toggleTask(id: string): Promise<TaskData> {
  const task = MOCK_TASKS.find((t) => t.id === id)
  if (!task) throw new Error(`Task ${id} not found`)
  task.done = !task.done
  return { ...task }
}

export async function deleteTask(id: string): Promise<void> {
  MOCK_TASKS = MOCK_TASKS.filter((t) => t.id !== id)
}
