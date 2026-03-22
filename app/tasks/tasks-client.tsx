"use client"

import { useState } from "react"
import { format } from "date-fns"
import { CalendarIcon, ClockIcon } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  type TaskData,
  type Priority,
  type Category,
  createTask,
  createManyTasks,
  toggleTask as toggleTaskAction,
} from "@/lib/task-actions"

// ─── Color maps ───────────────────────────────────────────────────────────────

const CATEGORY_LABELS: Record<Category, string> = {
  coursework: "Coursework",
  "side-project": "Side Project",
  personal: "Personal",
}

const CATEGORY_COLORS: Record<Category, string> = {
  coursework: "bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300",
  "side-project": "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300",
  personal: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
}

const PRIORITY_COLORS: Record<Priority, string> = {
  high: "bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-400",
  medium: "bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400",
  low: "bg-muted text-muted-foreground",
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number)
  const date = new Date(y, m - 1, d)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const diff = Math.round((date.getTime() - today.getTime()) / 86_400_000)
  if (diff === 0) return "Today"
  if (diff === 1) return "Tomorrow"
  if (diff === -1) return "Yesterday"
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
}

function isOverdue(iso: string): boolean {
  const [y, m, d] = iso.split("-").map(Number)
  const date = new Date(y, m - 1, d)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return date < today
}

// ─── Fake task generation (for doc upload UX) ─────────────────────────────────

function generateTaskInputsFromDoc(filename: string) {
  const base = filename.replace(/\.[^.]+$/, "")
  const today = new Date()
  function addDays(n: number) {
    const d = new Date(today)
    d.setDate(d.getDate() + n)
    return d.toISOString().slice(0, 10)
  }

  return [
    { title: `Read introduction — ${base}`, priority: "high" as Priority, category: "coursework" as Category, dueDate: addDays(1), sourceDoc: filename },
    { title: `Summarize key concepts from ${base}`, priority: "high" as Priority, category: "coursework" as Category, dueDate: addDays(2), sourceDoc: filename },
    { title: `Complete exercises — ${base} (section 1–3)`, priority: "medium" as Priority, category: "coursework" as Category, dueDate: addDays(3), timeAnchor: "10:00", sourceDoc: filename },
    { title: `Review definitions and formulas — ${base}`, priority: "medium" as Priority, category: "coursework" as Category, dueDate: addDays(4), sourceDoc: filename },
    { title: `Write reflection notes on ${base}`, priority: "low" as Priority, category: "coursework" as Category, dueDate: addDays(5), sourceDoc: filename },
  ]
}

// ─── Icons ────────────────────────────────────────────────────────────────────

function TinyClockIcon() {
  return (
    <svg viewBox="0 0 12 12" className="size-2.5" fill="none">
      <circle cx={6} cy={6} r={5} stroke="currentColor" strokeWidth={1.2} />
      <path d="M6 3.5v2.5l1.5 1" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" />
    </svg>
  )
}

function UploadIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={28} height={28} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"
      className="text-muted-foreground">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  )
}

function DocIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5 shrink-0" fill="none">
      <rect x={2} y={1} width={10} height={13} rx={1.5} stroke="currentColor" strokeWidth={1.2} />
      <path d="M5 5h6M5 8h6M5 11h3" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" />
    </svg>
  )
}

// ─── Upload Section ───────────────────────────────────────────────────────────

function UploadSection({ onUpload }: { onUpload: (file: File) => void }) {
  return (
    <Card className="border border-dashed shadow-sm">
      <CardContent className="flex flex-col items-center gap-3 py-10 px-6 text-center">
        <div className="rounded-full bg-muted p-3">
          <UploadIcon />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-foreground">Import a course document</span>
          <p className="text-xs text-muted-foreground leading-snug max-w-xs">
            Drop a syllabus, outline, or lecture doc here.{" "}
            Taskara will read it and generate your tasks automatically.
          </p>
        </div>
        <label className="mt-1 cursor-pointer rounded-full bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
          Choose a file
          <input
            type="file"
            accept=".pdf,.doc,.docx,.txt,.md"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) onUpload(file)
            }}
          />
        </label>
        <p className="text-[10px] text-muted-foreground">PDF, DOCX, TXT, or MD</p>
      </CardContent>
    </Card>
  )
}

// ─── Processing state ─────────────────────────────────────────────────────────

function ProcessingCard({ filename }: { filename: string }) {
  return (
    <Card className="border shadow-sm">
      <CardContent className="flex flex-col items-center gap-4 py-10 px-6 text-center">
        <div className="relative size-12">
          <svg className="animate-spin size-12 text-primary" viewBox="0 0 48 48" fill="none">
            <circle cx={24} cy={24} r={20} stroke="currentColor" strokeOpacity={0.15} strokeWidth={4} />
            <path
              d="M44 24a20 20 0 0 0-20-20"
              stroke="currentColor"
              strokeWidth={4}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <DocIcon />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-foreground">Analyzing document…</span>
          <p className="text-xs text-muted-foreground max-w-xs leading-snug">
            Reading <span className="font-medium text-foreground">{filename}</span> and extracting tasks.
            This only takes a moment.
          </p>
        </div>

        <div className="w-full max-w-xs rounded-full bg-muted h-1.5 overflow-hidden">
          <div className="h-full bg-primary rounded-full animate-[progress_2s_ease-in-out_forwards]" />
        </div>
      </CardContent>
    </Card>
  )
}

// ─── Task row ─────────────────────────────────────────────────────────────────

function TaskRow({
  task,
  onToggle,
  visible,
}: {
  task: TaskData
  onToggle: (id: string) => void
  visible: boolean
}) {
  const overdue = !task.done && task.dueDate && isOverdue(task.dueDate)

  return (
    <div
      className={`flex items-start gap-3 px-4 py-3 transition-all duration-500 hover:bg-muted/40
        ${task.done ? "opacity-50" : ""}
        ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}
      `}
    >
      <button
        onClick={() => onToggle(task.id)}
        aria-label={task.done ? "Mark incomplete" : "Mark complete"}
        className={`mt-0.5 size-5 shrink-0 rounded-full border-2 flex items-center justify-center transition-colors ${
          task.done
            ? "border-primary bg-primary"
            : "border-muted-foreground/40 hover:border-primary"
        }`}
      >
        {task.done && (
          <svg viewBox="0 0 12 12" className="size-3 text-primary-foreground" fill="none">
            <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>

      <div className="flex flex-1 flex-col gap-1 min-w-0">
        <span
          className={`text-sm font-medium leading-snug ${task.done ? "line-through text-muted-foreground" : "text-foreground"}`}
        >
          {task.title}
        </span>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${CATEGORY_COLORS[task.category as Category]}`}>
            {CATEGORY_LABELS[task.category as Category]}
          </span>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${PRIORITY_COLORS[task.priority as Priority]}`}>
            {task.priority}
          </span>
          {task.timeAnchor && (
            <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
              <TinyClockIcon />
              {task.timeAnchor}
            </span>
          )}
          {task.dueDate && (
            <span className={`text-[10px] font-medium ${overdue ? "text-rose-500" : "text-muted-foreground"}`}>
              {overdue ? "Overdue · " : ""}{formatDate(task.dueDate)}
            </span>
          )}
          {task.sourceDoc && (
            <span className="flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
              <DocIcon />
              {task.sourceDoc}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Quick-add row ────────────────────────────────────────────────────────────

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"))
const MINUTES = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, "0"))

function QuickAdd({ onAdd }: { onAdd: (task: TaskData) => void }) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState("")
  const [priority, setPriority] = useState<Priority>("medium")
  const [category, setCategory] = useState<Category>("coursework")
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined)
  const [calOpen, setCalOpen] = useState(false)
  const [timeOpen, setTimeOpen] = useState(false)
  const [timeHour, setTimeHour] = useState("")
  const [timeMinute, setTimeMinute] = useState("")
  const [saving, setSaving] = useState(false)

  const timeAnchor = timeHour && timeMinute ? `${timeHour}:${timeMinute}` : ""

  function reset() {
    setTitle("")
    setDueDate(undefined)
    setTimeHour("")
    setTimeMinute("")
    setPriority("medium")
    setCategory("coursework")
  }

  async function submit() {
    if (!title.trim() || saving) return
    setSaving(true)
    try {
      const task = await createTask({
        title: title.trim(),
        priority,
        category,
        dueDate: dueDate ? format(dueDate, "yyyy-MM-dd") : undefined,
        timeAnchor: timeAnchor || undefined,
      })
      onAdd(task)
      reset()
      setOpen(false)
    } finally {
      setSaving(false)
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-2 px-4 py-3 text-sm text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-colors"
      >
        <span className="flex size-5 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-muted-foreground/40 text-muted-foreground/60 leading-none">
          +
        </span>
        Add a task…
      </button>
    )
  }

  return (
    <div className="flex flex-col gap-2 px-4 py-3 border-b">
      <input
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") submit()
          if (e.key === "Escape") { reset(); setOpen(false) }
        }}
        placeholder="Task title…"
        className="w-full rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 placeholder:text-muted-foreground"
      />

      <div className="flex flex-wrap gap-2">

        {/* Category */}
        <Select value={category} onValueChange={(v) => v && setCategory(v as Category)}>
          <SelectTrigger size="sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="start">
            <SelectGroup>
              <SelectItem value="coursework">Coursework</SelectItem>
              <SelectItem value="side-project">Side Project</SelectItem>
              <SelectItem value="personal">Personal</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>

        {/* Priority */}
        <Select value={priority} onValueChange={(v) => v && setPriority(v as Priority)}>
          <SelectTrigger size="sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent align="start">
            <SelectGroup>
              <SelectItem value="high">High priority</SelectItem>
              <SelectItem value="medium">Medium priority</SelectItem>
              <SelectItem value="low">Low priority</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>

        {/* Date picker */}
        <Popover open={calOpen} onOpenChange={setCalOpen}>
          <PopoverTrigger
            render={
              <Button
                variant="outline"
                size="sm"
                className="justify-start px-2.5 font-normal"
              />
            }
          >
            <CalendarIcon data-icon="inline-start" />
            {dueDate ? format(dueDate, "MMM d, yyyy") : <span className="text-muted-foreground">Due date</span>}
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={dueDate}
              onSelect={(d) => { setDueDate(d); setCalOpen(false) }}
            />
          </PopoverContent>
        </Popover>

        {/* Time picker */}
        <Popover open={timeOpen} onOpenChange={setTimeOpen}>
          <PopoverTrigger
            render={
              <Button
                variant="outline"
                size="sm"
                className="justify-start px-2.5 font-normal"
              />
            }
          >
            <ClockIcon data-icon="inline-start" />
            {timeAnchor || <span className="text-muted-foreground">Time</span>}
          </PopoverTrigger>
          <PopoverContent className="w-auto p-3" align="start">
            <div className="flex items-center gap-2">
              <Select value={timeHour} onValueChange={(v) => setTimeHour(v ?? "")}>
                <SelectTrigger size="sm" className="w-20">
                  <SelectValue placeholder="HH" />
                </SelectTrigger>
                <SelectContent align="start" className="max-h-48">
                  <SelectGroup>
                    {HOURS.map((h) => (
                      <SelectItem key={h} value={h}>{h}</SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              <span className="text-sm font-medium text-muted-foreground">:</span>
              <Select value={timeMinute} onValueChange={(v) => setTimeMinute(v ?? "")}>
                <SelectTrigger size="sm" className="w-20">
                  <SelectValue placeholder="MM" />
                </SelectTrigger>
                <SelectContent align="start">
                  <SelectGroup>
                    {MINUTES.map((m) => (
                      <SelectItem key={m} value={m}>{m}</SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              {timeAnchor && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-muted-foreground"
                  onClick={() => { setTimeHour(""); setTimeMinute("") }}
                >
                  Clear
                </Button>
              )}
            </div>
          </PopoverContent>
        </Popover>

      </div>

      <div className="flex gap-2">
        <Button size="sm" onClick={submit} disabled={!title.trim() || saving}>
          {saving ? "Saving…" : "Add task"}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => { reset(); setOpen(false) }}>Cancel</Button>
      </div>
    </div>
  )
}

// ─── Task list for a tab ──────────────────────────────────────────────────────

function TaskListPanel({
  tasks,
  onToggle,
  onAdd,
  visibleIds,
}: {
  tasks: TaskData[]
  onToggle: (id: string) => void
  onAdd: (task: TaskData) => void
  visibleIds: Set<string>
}) {
  const pending = tasks.filter((t) => !t.done)
  const done = tasks.filter((t) => t.done)

  return (
    <div className="flex flex-col">
      <QuickAdd onAdd={onAdd} />

      {pending.length > 0 && (
        <div>
          {pending.map((t, i) => (
            <div key={t.id}>
              {i > 0 && <div className="mx-4 border-t border-border/60" />}
              <TaskRow task={t} onToggle={onToggle} visible={visibleIds.has(t.id)} />
            </div>
          ))}
        </div>
      )}

      {done.length > 0 && (
        <div>
          <div className="mx-4 border-t border-border/60" />
          <div className="px-4 py-2">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              Completed
            </span>
          </div>
          {done.map((t, i) => (
            <div key={t.id}>
              {i > 0 && <div className="mx-4 border-t border-border/60" />}
              <TaskRow task={t} onToggle={onToggle} visible />
            </div>
          ))}
        </div>
      )}

      {tasks.length === 0 && (
        <div className="flex flex-col items-center gap-2 py-12 text-center">
          <span className="text-2xl">✓</span>
          <span className="text-sm text-muted-foreground">No tasks here yet</span>
        </div>
      )}
    </div>
  )
}

// ─── Page client ──────────────────────────────────────────────────────────────

type UploadState = "idle" | "processing" | "done"

export default function TasksClient({ initialTasks }: { initialTasks: TaskData[] }) {
  const [tasks, setTasks] = useState<TaskData[]>(initialTasks)
  const [uploadState, setUploadState] = useState<UploadState>(initialTasks.length > 0 ? "done" : "idle")
  const [uploadedFile, setUploadedFile] = useState<string | null>(null)
  const [visibleIds, setVisibleIds] = useState<Set<string>>(
    () => new Set(initialTasks.map((t) => t.id))
  )

  async function handleToggle(id: string) {
    // Optimistic update
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))
    try {
      const updated = await toggleTaskAction(id)
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)))
    } catch {
      // Revert on error
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))
    }
  }

  function addTaskToState(task: TaskData) {
    setTasks((prev) => [task, ...prev])
    setVisibleIds((s) => new Set([...s, task.id]))
  }

  async function handleUpload(file: File) {
    setUploadedFile(file.name)
    setUploadState("processing")

    // Simulate AI extraction delay
    setTimeout(async () => {
      const inputs = generateTaskInputsFromDoc(file.name)
      const created = await createManyTasks(inputs)
      setTasks((prev) => [...created, ...prev])
      setUploadState("done")

      // Stagger tasks appearing one-by-one
      created.forEach((task, i) => {
        setTimeout(() => {
          setVisibleIds((s) => new Set([...s, task.id]))
        }, i * 120)
      })
    }, 2200)
  }

  const pendingCount = tasks.filter((t) => !t.done).length

  function tasksFor(category: Category | "all") {
    return category === "all" ? tasks : tasks.filter((t) => t.category === category)
  }

  return (
    <div className="min-h-screen bg-background">

      {/* ── Header ── */}
      <header className="sticky top-0 z-10 border-b bg-card px-4 py-3">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <span className="text-xl font-extrabold tracking-tight text-primary">taskara</span>
          <div className="flex items-center gap-3">
            <span className="rounded-full border px-3 py-1 text-xs font-semibold text-foreground">
              7 day streak
            </span>
            <Avatar className="size-8">
              <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">JD</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-6 flex flex-col gap-4">

        {/* ── Page title ── */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-foreground">Tasks</h1>
            {tasks.length > 0 && (
              <p className="text-xs text-muted-foreground mt-0.5">{pendingCount} remaining</p>
            )}
          </div>

          {/* "Import more" once tasks exist */}
          {uploadState === "done" && (
            <label className="flex items-center gap-1.5 cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              Import more
              <input
                type="file"
                accept=".pdf,.doc,.docx,.txt,.md"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) handleUpload(f)
                  e.target.value = ""
                }}
              />
            </label>
          )}
        </div>

        {/* ── Empty state: upload ── */}
        {uploadState === "idle" && (
          <UploadSection onUpload={handleUpload} />
        )}

        {/* ── Processing ── */}
        {uploadState === "processing" && uploadedFile && (
          <ProcessingCard filename={uploadedFile} />
        )}

        {/* ── Source banner ── */}
        {uploadState === "done" && uploadedFile && (
          <div className="flex items-center gap-2 rounded-lg bg-muted/60 px-3 py-2 text-xs text-muted-foreground">
            <DocIcon />
            <span>Tasks extracted from <span className="font-semibold text-foreground">{uploadedFile}</span></span>
          </div>
        )}

        {/* ── Task tabs ── */}
        {(tasks.length > 0 || uploadState === "done") && (
          <Tabs defaultValue="all">
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="coursework">Coursework</TabsTrigger>
              <TabsTrigger value="side-project">Side Project</TabsTrigger>
              <TabsTrigger value="personal">Personal</TabsTrigger>
            </TabsList>

            {(["all", "coursework", "side-project", "personal"] as const).map((tab) => (
              <TabsContent key={tab} value={tab}>
                <Card className="border shadow-sm mt-2 overflow-hidden py-0">
                  <CardContent className="px-0 py-0">
                    <TaskListPanel
                      tasks={tasksFor(tab)}
                      onToggle={handleToggle}
                      onAdd={addTaskToState}
                      visibleIds={visibleIds}
                    />
                  </CardContent>
                </Card>
              </TabsContent>
            ))}
          </Tabs>
        )}

      </main>
    </div>
  )
}
