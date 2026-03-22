"use server"

export type Phase = "work" | "break"

export type TimerState = {
  taskId: string | null
  taskLabel: string
  workMin: number
  breakMin: number
  phase: Phase
  running: boolean
  secondsLeft: number
}

let MOCK_TIMER: TimerState | null = null

export async function getTimerState(): Promise<TimerState | null> {
  return MOCK_TIMER ? { ...MOCK_TIMER } : null
}

export async function persistTimerState(payload: TimerState): Promise<void> {
  MOCK_TIMER = { ...payload }
}
