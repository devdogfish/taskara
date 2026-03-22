import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { TaskFlow } from "@/components/task-flow"
import { MoodPicker } from "@/components/mood-picker"
import { FriendsSection } from "@/components/friends-section"
import { getFriends } from "@/lib/friend-actions"
import { cn } from "@/lib/utils"

// ─── Mock data ────────────────────────────────────────────────────────────────

const HEALTH_SCORE = 78

const WEEK_SCORES = [
  { day: "Mo", score: 71 },
  { day: "Tu", score: 68 },
  { day: "We", score: 74 },
  { day: "Th", score: 72 },
  { day: "Fr", score: 75 },
  { day: "Sa", score: 76 },
  { day: "Su", score: 78 },
]

/** Percentage of waking hours (16h = 24h − 8h sleep) spent on work */
const WORK_PCT = 60

// ─── Work / Life donut chart ──────────────────────────────────────────────────

const WAKING_HOURS = 16 // 24h − 8h sleep

function WorkLifeChart({ workPct }: { workPct: number }) {
  const lifePct = 100 - workPct
  const r = 38
  const circ = 2 * Math.PI * r
  const workLen = (workPct / 100) * circ
  const lifeLen = (lifePct / 100) * circ
  const gap = 3

  return (
    <div className="flex items-center gap-5">
      <svg width={96} height={96} viewBox="0 0 96 96" style={{ display: "block", flexShrink: 0 }}>
        {/* Life segment */}
        <circle
          cx={48} cy={48} r={r}
          fill="none"
          style={{ stroke: "var(--color-chart-2)" }}
          strokeWidth={13}
          strokeDasharray={`${lifeLen - gap} ${circ - (lifeLen - gap)}`}
          strokeDashoffset={-workLen}
          transform="rotate(-90 48 48)"
          strokeLinecap="round"
        />
        {/* Work segment */}
        <circle
          cx={48} cy={48} r={r}
          fill="none"
          style={{ stroke: "var(--color-chart-1)" }}
          strokeWidth={13}
          strokeDasharray={`${workLen - gap} ${circ - (workLen - gap)}`}
          strokeDashoffset={0}
          transform="rotate(-90 48 48)"
          strokeLinecap="round"
        />
        <text x={48} y={44} textAnchor="middle" fontSize={18} fontWeight={800} style={{ fill: "var(--color-foreground)" }}>
          {workPct}%
        </text>
        <text x={48} y={58} textAnchor="middle" fontSize={9} style={{ fill: "var(--color-muted-foreground)" }}>
          work
        </text>
      </svg>

      <div className="flex flex-col gap-2.5">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full shrink-0 bg-chart-1" />
            <span className="text-xs font-semibold text-foreground">Work</span>
            <span className="text-xs font-bold text-foreground">{workPct}%</span>
            <span className="text-xs text-muted-foreground">· {((workPct / 100) * WAKING_HOURS).toFixed(1)}h</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full shrink-0 bg-chart-2" />
            <span className="text-xs font-semibold text-foreground">Life</span>
            <span className="text-xs font-bold text-foreground">{lifePct}%</span>
            <span className="text-xs text-muted-foreground">· {((lifePct / 100) * WAKING_HOURS).toFixed(1)}h</span>
          </div>
        </div>
        <p className="text-xs text-muted-foreground leading-snug">
          of {WAKING_HOURS}h awake today
        </p>
      </div>
    </div>
  )
}

// ─── Health gauge ─────────────────────────────────────────────────────────────

function scoreColor(score: number) {
  if (score >= 80) return "var(--color-chart-2)"
  if (score >= 60) return "var(--color-primary)"
  return "var(--color-chart-5)"
}

function HealthGauge({ score }: { score: number }) {
  const r = 42
  const circ = 2 * Math.PI * r
  const color = scoreColor(score)

  return (
    <svg width={108} height={108} viewBox="0 0 108 108" style={{ display: "block", flexShrink: 0 }}>
      <circle cx={54} cy={54} r={r} fill="none" style={{ stroke: "var(--color-muted)" }} strokeWidth={9} />
      <circle
        cx={54} cy={54} r={r}
        fill="none"
        style={{ stroke: color }}
        strokeWidth={9}
        strokeDasharray={`${(score / 100) * circ} ${circ}`}
        strokeLinecap="round"
        transform="rotate(-90 54 54)"
      />
      <text x={54} y={52} textAnchor="middle" fontSize={26} fontWeight={800} style={{ fill: color }}>
        {score}
      </text>
      <text x={54} y={66} textAnchor="middle" fontSize={9} style={{ fill: "var(--color-muted-foreground)" }}>
        out of 100
      </text>
    </svg>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default async function Home() {
  const friends = await getFriends()
  return (
    <div className="min-h-screen bg-background">

      {/* ── Header ── */}
      <header className="sticky top-0 z-10 border-b bg-card px-4 py-3">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <span className="text-xl font-extrabold tracking-tight text-primary">
            taskara
          </span>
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

        {/* ── Mood ── */}
        <MoodPicker />

        {/* ── Work / Life Balance ── */}
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-bold text-foreground">Work / Life</span>
            <span className="text-xs text-muted-foreground">waking hours</span>
          </div>
          <Card className="border shadow-sm">
            <CardContent className="px-5 py-4">
              <WorkLifeChart workPct={WORK_PCT} />
            </CardContent>
          </Card>
        </div>

        {/* ── Today's Flow ── */}
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-bold text-foreground">Today&apos;s Flow</span>
            <span className="text-xs text-muted-foreground">CS301 — Algorithms</span>
          </div>
          <Card className="border shadow-sm overflow-hidden">
            <CardContent className="px-3 py-4">
              <TaskFlow />
            </CardContent>
          </Card>
        </div>

        {/* ── Friends ── */}
        <FriendsSection initial={friends} />

      </main>
    </div>
  )
}
