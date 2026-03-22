"use client"

import { useState, useEffect } from "react"

const MOODS = ["Energized", "Good", "Okay", "Tired", "Drained"] as const
const HIDE_MS = 5 * 60 * 1000 // 5 minutes
const STORAGE_KEY = "taskara:mood"

type Stored = { mood: string; at: number }

export function MoodPicker() {
  const [submitted, setSubmitted] = useState<string | null>(null)
  const [secsLeft, setSecsLeft] = useState(0)

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const { mood, at } = JSON.parse(raw) as Stored
      const elapsed = Date.now() - at
      if (elapsed < HIDE_MS) {
        setSubmitted(mood)
        setSecsLeft(Math.ceil((HIDE_MS - elapsed) / 1000))
      } else {
        localStorage.removeItem(STORAGE_KEY)
      }
    } catch {
      // ignore parse errors
    }
  }, [])

  // Countdown tick
  useEffect(() => {
    if (secsLeft <= 0) return
    const t = setTimeout(() => {
      setSecsLeft((prev) => {
        if (prev <= 1) {
          setSubmitted(null)
          localStorage.removeItem(STORAGE_KEY)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => clearTimeout(t)
  }, [secsLeft])

  function select(mood: string) {
    const stored: Stored = { mood, at: Date.now() }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored))
    setSubmitted(mood)
    setSecsLeft(Math.ceil(HIDE_MS / 1000))
  }

  // Hidden state — show compact confirmation row
  if (submitted) {
    const minsLeft = Math.ceil(secsLeft / 60)
    return (
      <div className="flex items-center justify-between py-0.5">
        <span className="text-sm font-semibold text-foreground">
          Feeling {submitted.toLowerCase()} today
        </span>
        <span className="text-xs text-muted-foreground tabular-nums">
          Next check-in in {minsLeft}m
        </span>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      <span className="text-sm font-bold text-foreground">How are you feeling?</span>
      <div className="flex gap-2 flex-wrap">
        {MOODS.map((mood) => (
          <button
            key={mood}
            onClick={() => select(mood)}
            className="rounded-full px-4 py-1.5 text-sm font-semibold border border-border bg-background text-foreground hover:border-foreground/40 transition-colors"
          >
            {mood}
          </button>
        ))}
      </div>
    </div>
  )
}
