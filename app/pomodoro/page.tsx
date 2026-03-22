"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useTimer } from "@/lib/timer-context"
import { getTasks, type TaskData } from "@/lib/task-actions"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

// ─── Ring SVG ─────────────────────────────────────────────────────────────────

const R = 90
const CX = 110
const CY = 110
const CIRC = 2 * Math.PI * R

function CycleRing({
  phase,
  cycleProgress,
  workFraction,
  secondsLeft,
  running,
}: {
  phase: "work" | "break"
  cycleProgress: number
  workFraction: number
  secondsLeft: number
  running: boolean
}) {
  const workEnd = workFraction * CIRC
  const breakLen = (1 - workFraction) * CIRC
  const progressLen = cycleProgress * CIRC
  const phaseColor = phase === "work" ? "var(--color-primary)" : "var(--color-chart-2)"

  const fmt = (s: number) => {
    const m = Math.floor(s / 60).toString().padStart(2, "0")
    const ss = (s % 60).toString().padStart(2, "0")
    return `${m}:${ss}`
  }

  const phaseLabel =
    !running && cycleProgress === 0 ? "ready"
    : !running ? "paused"
    : phase === "work" ? "focus"
    : "rest"

  return (
    <svg width={220} height={220} viewBox="0 0 220 220" style={{ display: "block", margin: "0 auto" }}>
      {/* Work segment background */}
      <circle cx={CX} cy={CY} r={R} fill="none" stroke="var(--color-primary)"
        strokeOpacity={0.15} strokeWidth={12}
        strokeDasharray={`${workEnd} ${CIRC}`} strokeLinecap="butt"
        transform={`rotate(-90 ${CX} ${CY})`} />

      {/* Break segment background */}
      <circle cx={CX} cy={CY} r={R} fill="none" stroke="var(--color-chart-2)"
        strokeOpacity={0.15} strokeWidth={12}
        strokeDasharray={`${breakLen} ${CIRC}`} strokeDashoffset={-workEnd} strokeLinecap="butt"
        transform={`rotate(-90 ${CX} ${CY})`} />

      {/* Divider dot at work/break boundary */}
      <circle cx={CX} cy={CY - R} r={3} fill="var(--color-background)"
        transform={`rotate(${workFraction * 360 - 90} ${CX} ${CY})`} />

      {/* Progress arc */}
      {progressLen > 0 && (
        <circle cx={CX} cy={CY} r={R} fill="none"
          stroke={phaseColor} strokeWidth={12}
          strokeDasharray={`${progressLen} ${CIRC}`} strokeLinecap="round"
          transform={`rotate(-90 ${CX} ${CY})`}
          style={{ transition: running ? "stroke-dasharray 1s linear, stroke 0.4s" : "stroke 0.4s" }} />
      )}

      {/* Time + label centered */}
      <text x={CX} y={CY - 11} textAnchor="middle" dominantBaseline="middle"
        fontSize={38} fontWeight={800} fontFamily="var(--font-mono)"
        style={{ fill: phaseColor, transition: "fill 0.4s" }}>
        {fmt(secondsLeft)}
      </text>
      <text x={CX} y={CY + 16} textAnchor="middle" dominantBaseline="middle"
        fontSize={13} fontWeight={600}
        style={{ fill: "var(--color-muted-foreground)" }}>
        {phaseLabel}
      </text>
    </svg>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function PomodoroPage() {
  const router = useRouter()
  const timer = useTimer()
  const [tasks, setTasks] = useState<TaskData[]>([])

  useEffect(() => {
    getTasks().then((all) => setTasks(all.filter((t) => !t.done)))
  }, [])

  const isIdle = !timer.running && timer.cycleProgress === 0 && !timer.taskId

  if (!timer.hydrated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <span className="text-sm text-muted-foreground">Loading…</span>
      </div>
    )
  }

  function handleTaskSelect(task: TaskData) {
    const wMin = 25
    timer.startTask(task.id, task.title, wMin)
  }

  return (
    <div className="min-h-screen bg-background">

      {/* Header */}
      <header className="sticky top-0 z-10 border-b bg-card px-4 py-3">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <button
            onClick={() => router.push("/")}
            className="text-xl font-extrabold tracking-tight text-primary"
          >
            taskara
          </button>
          <div className="flex items-center gap-3">
            <span className="rounded-full border px-3 py-1 text-xs font-semibold text-foreground">
              7 day streak
            </span>
            <Avatar className="size-8">
              <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
                JD
              </AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-6 flex flex-col gap-6">

        {/* Timer */}
        <Card className="border shadow-sm">
          <CardContent className="flex flex-col items-center gap-6 py-8 px-6">

            {/* Active task label */}
            {timer.taskId && (
              <div className="flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">Working on</span>
                <span className="font-semibold text-foreground">{timer.taskLabel}</span>
                <span className="text-xs text-muted-foreground">· {timer.workMin} min</span>
              </div>
            )}

            <CycleRing
              phase={timer.phase}
              cycleProgress={timer.cycleProgress}
              workFraction={timer.workFraction}
              secondsLeft={timer.secondsLeft}
              running={timer.running}
            />

            {/* Controls */}
            <div className="flex items-center gap-3">
              {timer.running ? (
                <button
                  onClick={timer.pause}
                  className="rounded-full px-8 py-3 text-sm font-bold bg-foreground text-background hover:opacity-80 transition-opacity"
                >
                  Pause
                </button>
              ) : (
                <button
                  onClick={timer.resume}
                  disabled={!timer.taskId}
                  className="rounded-full px-8 py-3 text-sm font-bold bg-primary text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {isIdle ? "Pick a task" : "Resume"}
                </button>
              )}
              <button
                onClick={timer.reset}
                disabled={isIdle}
                className="rounded-full px-5 py-3 text-sm font-semibold border border-border text-muted-foreground hover:text-foreground transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Reset
              </button>
            </div>

            {/* Duration config — only when idle */}
            {!timer.running && (
              <div className="flex gap-8 pt-2 border-t border-border w-full justify-center">
                {[
                  { label: "Focus", color: "text-primary", value: timer.workMin, set: timer.setWorkMin },
                  { label: "Break", color: "text-chart-2", value: timer.breakMin, set: timer.setBreakMin },
                ].map(({ label, color, value, set }) => (
                  <div key={label} className="flex flex-col items-center gap-1">
                    <span className={cn("text-[11px] font-bold uppercase tracking-wide", color)}>{label}</span>
                    <div className="flex items-center gap-1">
                      <button
                        disabled={value <= 1}
                        onClick={() => set(value - 1)}
                        className="size-6 rounded-full border border-border flex items-center justify-center text-sm font-bold text-foreground hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        −
                      </button>
                      <span className="w-8 text-center font-bold text-sm tabular-nums">{value}</span>
                      <button
                        disabled={value >= 99}
                        onClick={() => set(value + 1)}
                        className="size-6 rounded-full border border-border flex items-center justify-center text-sm font-bold text-foreground hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-[10px] text-muted-foreground">min</span>
                  </div>
                ))}
              </div>
            )}

          </CardContent>
        </Card>

        {/* Task picker — shown when not running */}
        {!timer.running && (
          <div className="flex flex-col gap-2">
            <span className="text-sm font-bold text-foreground">
              {timer.taskId ? "Switch task" : "Pick a task to focus on"}
            </span>
            {tasks.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No pending tasks.{" "}
                <button
                  onClick={() => router.push("/tasks")}
                  className="underline underline-offset-2 hover:text-foreground transition-colors"
                >
                  Add some tasks
                </button>{" "}
                to get started.
              </p>
            ) : (
              <div className="flex flex-col gap-1.5">
                {tasks.map((task) => (
                  <button
                    key={task.id}
                    onClick={() => handleTaskSelect(task)}
                    className={cn(
                      "rounded-lg px-3 py-2.5 text-left text-sm transition-colors border",
                      timer.taskId === task.id
                        ? "border-primary/60 bg-primary/8 text-foreground font-semibold"
                        : "border-border bg-card text-muted-foreground hover:text-foreground hover:border-foreground/30"
                    )}
                  >
                    <span className="flex items-center justify-between">
                      <span>{task.title}</span>
                      <span className="text-xs opacity-60 capitalize">{task.priority}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

      </main>
    </div>
  )
}
