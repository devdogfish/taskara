"use client"

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react"
import { getTimerState, persistTimerState } from "@/lib/timer-actions"

export type Phase = "work" | "break"

interface TimerContextValue {
  taskId: string | null
  taskLabel: string
  workMin: number
  breakMin: number
  phase: Phase
  secondsLeft: number
  running: boolean
  cycleProgress: number
  workFraction: number
  hydrated: boolean
  startTask: (taskId: string, taskLabel: string, workMin?: number) => void
  setWorkMin: (m: number) => void
  setBreakMin: (m: number) => void
  pause: () => void
  resume: () => void
  reset: () => void
}

// ─── Debounce helper ──────────────────────────────────────────────────────────

function debounce<T extends (...args: Parameters<T>) => void>(fn: T, ms: number): T {
  let timer: ReturnType<typeof setTimeout>
  return ((...args: Parameters<T>) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), ms)
  }) as T
}

const TimerContext = createContext<TimerContextValue | null>(null)

const DEFAULT_WORK_MIN = 25
const DEFAULT_BREAK_MIN = 5

// ─── Persist helper ───────────────────────────────────────────────────────────

async function persistTimer(payload: {
  taskId: string | null
  taskLabel: string
  workMin: number
  breakMin: number
  phase: Phase
  running: boolean
  secondsLeft: number
}) {
  try {
    await persistTimerState(payload)
  } catch {
    // Non-critical — ignore errors
  }
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function TimerProvider({ children }: { children: React.ReactNode }) {
  const [taskId, setTaskId] = useState<string | null>(null)
  const [taskLabel, setTaskLabel] = useState("")
  const [workMin, setWorkMin] = useState(DEFAULT_WORK_MIN)
  const [breakMin, setBreakMin] = useState(DEFAULT_BREAK_MIN)
  const [phase, setPhase] = useState<Phase>("work")
  const [secondsLeft, setSecondsLeft] = useState(DEFAULT_WORK_MIN * 60)
  const [running, setRunning] = useState(false)
  const [hydrated, setHydrated] = useState(false)

  // Keep latest values accessible from callbacks without stale closures
  const stateRef = useRef({ taskId, taskLabel, workMin, breakMin, phase, secondsLeft, running })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedPersist = useRef(debounce(persistTimer, 500)).current
  useEffect(() => {
    stateRef.current = { taskId, taskLabel, workMin, breakMin, phase, secondsLeft, running }
  })

  // ── Hydrate from DB on mount ──────────────────────────────────────────────
  useEffect(() => {
    getTimerState()
      .then((data) => {
        if (data) {
          setTaskId(data.taskId)
          setTaskLabel(data.taskLabel)
          setWorkMin(data.workMin)
          setBreakMin(data.breakMin)
          setPhase(data.phase)
          setSecondsLeft(data.secondsLeft)
          setRunning(data.running)
        }
      })
      .catch(() => {})
      .finally(() => setHydrated(true))
  }, [])

  // ── Tick ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      setSecondsLeft((s) => (s <= 1 ? 0 : s - 1))
    }, 1000)
    return () => clearInterval(id)
  }, [running])

  // ── Phase transition when a block completes ───────────────────────────────
  useEffect(() => {
    if (secondsLeft > 0 || !running) return
    const { taskId, taskLabel, workMin, breakMin } = stateRef.current

    if (phase === "work") {
      setPhase("break")
      setSecondsLeft(breakMin * 60)
      persistTimer({ taskId, taskLabel, workMin, breakMin, phase: "break", running: true, secondsLeft: breakMin * 60 })
    } else {
      setPhase("work")
      setSecondsLeft(workMin * 60)
      setRunning(false)
      persistTimer({ taskId, taskLabel, workMin, breakMin, phase: "work", running: false, secondsLeft: workMin * 60 })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, running])

  // ── Persist phaseEndsAt periodically while running ───────────────────────
  // This keeps the DB's phaseEndsAt fresh so restores after long absences work.
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      const s = stateRef.current
      persistTimer({ ...s })
    }, 30_000) // every 30s
    return () => clearInterval(id)
  }, [running])

  // ── Actions ───────────────────────────────────────────────────────────────

  const startTask = useCallback((id: string, label: string, wMin = DEFAULT_WORK_MIN) => {
    setTaskId(id)
    setTaskLabel(label)
    setWorkMin(wMin)
    setPhase("work")
    setSecondsLeft(wMin * 60)
    setRunning(true)
    persistTimer({
      taskId: id, taskLabel: label, workMin: wMin,
      breakMin: stateRef.current.breakMin, phase: "work",
      running: true, secondsLeft: wMin * 60,
    })
  }, [])

  const pause = useCallback(() => {
    setRunning(false)
    const s = stateRef.current
    persistTimer({ ...s, running: false })
  }, [])

  const resume = useCallback(() => {
    setRunning(true)
    const s = stateRef.current
    persistTimer({ ...s, running: true })
  }, [])

  const reset = useCallback(() => {
    const { workMin, breakMin } = stateRef.current
    setRunning(false)
    setPhase("work")
    setSecondsLeft(workMin * 60)
    setTaskId(null)
    setTaskLabel("")
    persistTimer({
      taskId: null, taskLabel: "", workMin, breakMin,
      phase: "work", running: false, secondsLeft: workMin * 60,
    })
  }, [])

  const handleSetWorkMin = useCallback((m: number) => {
    setWorkMin(m)
    const s = stateRef.current
    debouncedPersist({ ...s, workMin: m, secondsLeft: s.phase === "work" && !s.running ? m * 60 : s.secondsLeft })
  }, [debouncedPersist])

  const handleSetBreakMin = useCallback((m: number) => {
    setBreakMin(m)
    const s = stateRef.current
    debouncedPersist({ ...s, breakMin: m })
  }, [debouncedPersist])

  const totalCycle = (workMin + breakMin) * 60
  const workFraction = workMin / (workMin + breakMin)
  const cycleElapsed =
    phase === "work"
      ? workMin * 60 - secondsLeft
      : workMin * 60 + (breakMin * 60 - secondsLeft)
  const cycleProgress = Math.min(cycleElapsed / totalCycle, 1)

  return (
    <TimerContext.Provider
      value={{
        taskId, taskLabel, workMin, breakMin, phase, secondsLeft,
        running, cycleProgress, workFraction, hydrated,
        startTask, setWorkMin: handleSetWorkMin, setBreakMin: handleSetBreakMin, pause, resume, reset,
      }}
    >
      {children}
    </TimerContext.Provider>
  )
}

export function useTimer() {
  const ctx = useContext(TimerContext)
  if (!ctx) throw new Error("useTimer must be used within TimerProvider")
  return ctx
}
