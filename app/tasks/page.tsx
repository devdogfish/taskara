import { getTasks } from "@/lib/task-actions"
import TasksClient from "./tasks-client"

export default async function TasksPage() {
  const tasks = await getTasks()
  return <TasksClient initialTasks={tasks} />
}
