"use client"

import { useState, useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

// ─── Types ────────────────────────────────────────────────────────────────────

type NodeType = "lesson" | "quiz" | "assignment" | "milestone"
type NodeStatus = "completed" | "active" | "upcoming" | "locked"

interface CourseNode {
  id: string
  title: string
  subtitle?: string
  type: NodeType
  date: string // YYYY-MM-DD
  xp: number
  durationMin?: number
}

interface CourseRow {
  nodes: CourseNode[]
  unitLabel?: string
}

// ─── Constants ────────────────────────────────────────────────────────────────

const TODAY = "2026-03-22"

// SVG connector dimensions (matches the flex layout of nodes in a 320px container)
// Node: w-16 (64px), gap-6 (24px) for 2 nodes, gap-4 (16px) for 3 nodes
const SVG_W = 320
const SVG_H = 56
const COL_X: Record<number, number[]> = {
  1: [160],
  2: [116, 204], // 2×64 + 24 = 152px centered in 320 → starts at 84 → centers 116, 204
  3: [80, 160, 240], // 3×64 + 2×16 = 224px centered in 320 → starts at 48 → centers 80,160,240
}

// ─── Course data ──────────────────────────────────────────────────────────────

const rows: CourseRow[] = [
  {
    unitLabel: "Unit 1 — Foundations",
    nodes: [
      { id: "l1", title: "Intro to Algorithms", subtitle: "Complexity basics", type: "lesson", date: "2026-02-23", xp: 10, durationMin: 45 },
    ],
  },
  {
    nodes: [
      { id: "l2", title: "Big-O Notation", subtitle: "Upper & lower bounds", type: "lesson", date: "2026-02-25", xp: 10, durationMin: 50 },
      { id: "q1", title: "Complexity Quiz", subtitle: "5 questions", type: "quiz", date: "2026-02-25", xp: 15, durationMin: 10 },
    ],
  },
  {
    nodes: [
      { id: "a1", title: "PS1: Sorting Analysis", subtitle: "Due Feb 28", type: "assignment", date: "2026-02-28", xp: 25, durationMin: 120 },
    ],
  },
  {
    unitLabel: "Unit 2 — Trees & Heaps",
    nodes: [
      { id: "l3", title: "Binary Search Trees", subtitle: "Insert, delete, search", type: "lesson", date: "2026-03-02", xp: 10, durationMin: 55 },
    ],
  },
  {
    nodes: [
      { id: "l4", title: "Heap Sort", subtitle: "Min & max heaps", type: "lesson", date: "2026-03-04", xp: 10, durationMin: 45 },
      { id: "l5", title: "Priority Queues", subtitle: "Applications", type: "lesson", date: "2026-03-04", xp: 10, durationMin: 40 },
      { id: "q2", title: "Tree Quiz", subtitle: "8 questions", type: "quiz", date: "2026-03-04", xp: 15, durationMin: 12 },
    ],
  },
  {
    nodes: [
      { id: "a2", title: "PS2: BST Implementation", subtitle: "Due Mar 8", type: "assignment", date: "2026-03-08", xp: 30, durationMin: 180 },
    ],
  },
  {
    unitLabel: "Unit 3 — Graphs",
    nodes: [
      { id: "l6", title: "Graph Representations", subtitle: "Adj matrix vs list", type: "lesson", date: "2026-03-09", xp: 10, durationMin: 50 },
    ],
  },
  {
    nodes: [
      { id: "l7", title: "BFS", subtitle: "Breadth-first search", type: "lesson", date: "2026-03-11", xp: 10, durationMin: 45 },
      { id: "l8", title: "DFS", subtitle: "Depth-first search", type: "lesson", date: "2026-03-11", xp: 10, durationMin: 45 },
    ],
  },
  {
    nodes: [
      { id: "m1", title: "Midterm — Units 1–3", subtitle: "60 min · 40 pts", type: "milestone", date: "2026-03-15", xp: 50, durationMin: 60 },
    ],
  },
  {
    unitLabel: "Unit 4 — Shortest Paths",
    nodes: [
      { id: "l9", title: "Dijkstra's Algorithm", subtitle: "Single-source shortest path", type: "lesson", date: "2026-03-18", xp: 10, durationMin: 60 },
    ],
  },
  {
    nodes: [
      { id: "l10", title: "Bellman-Ford", subtitle: "Negative weights", type: "lesson", date: "2026-03-20", xp: 10, durationMin: 50 },
      { id: "q3", title: "Dijkstra Quiz", subtitle: "6 questions", type: "quiz", date: "2026-03-20", xp: 15, durationMin: 10 },
    ],
  },
  {
    // TODAY ↓
    nodes: [
      { id: "l11", title: "Floyd-Warshall", subtitle: "All-pairs shortest path", type: "lesson", date: "2026-03-22", xp: 10, durationMin: 55 },
      { id: "a3", title: "PS3: Graph Algorithms", subtitle: "Due Mar 26", type: "assignment", date: "2026-03-22", xp: 35, durationMin: 200 },
    ],
  },
  {
    unitLabel: "Unit 5 — Dynamic Programming",
    nodes: [
      { id: "l12", title: "DP Introduction", subtitle: "Memoization & tabulation", type: "lesson", date: "2026-03-25", xp: 10, durationMin: 60 },
    ],
  },
  {
    nodes: [
      { id: "l13", title: "LCS Problem", subtitle: "Subsequence matching", type: "lesson", date: "2026-03-27", xp: 10, durationMin: 50 },
      { id: "l14", title: "0/1 Knapsack", subtitle: "Classic DP", type: "lesson", date: "2026-03-27", xp: 10, durationMin: 50 },
      { id: "l15", title: "Edit Distance", subtitle: "String alignment", type: "lesson", date: "2026-03-27", xp: 10, durationMin: 50 },
    ],
  },
  {
    nodes: [
      { id: "q4", title: "DP Quiz", subtitle: "10 questions", type: "quiz", date: "2026-03-31", xp: 20, durationMin: 15 },
    ],
  },
  {
    nodes: [
      { id: "a4", title: "PS4: DP Problems", subtitle: "Due Apr 3", type: "assignment", date: "2026-04-03", xp: 40, durationMin: 240 },
    ],
  },
  {
    unitLabel: "Unit 6 — Advanced Topics",
    nodes: [
      { id: "l16", title: "Greedy Algorithms", subtitle: "When greedy works", type: "lesson", date: "2026-04-06", xp: 10, durationMin: 55 },
    ],
  },
  {
    nodes: [
      { id: "l17", title: "Network Flow", subtitle: "Max-flow min-cut", type: "lesson", date: "2026-04-08", xp: 10, durationMin: 60 },
      { id: "q5", title: "Greedy Quiz", subtitle: "7 questions", type: "quiz", date: "2026-04-08", xp: 15, durationMin: 12 },
    ],
  },
  {
    nodes: [
      { id: "l18", title: "NP-Completeness", subtitle: "P vs NP, reductions", type: "lesson", date: "2026-04-13", xp: 10, durationMin: 65 },
      { id: "l19", title: "Approximation", subtitle: "Near-optimal algorithms", type: "lesson", date: "2026-04-13", xp: 10, durationMin: 50 },
      { id: "q6", title: "Advanced Quiz", subtitle: "12 questions", type: "quiz", date: "2026-04-13", xp: 20, durationMin: 15 },
    ],
  },
  {
    nodes: [
      { id: "a5", title: "Final Project", subtitle: "Algorithm design challenge", type: "assignment", date: "2026-04-20", xp: 60, durationMin: 480 },
    ],
  },
  {
    nodes: [
      { id: "m2", title: "Final Exam", subtitle: "120 min · 100 pts", type: "milestone", date: "2026-04-27", xp: 100, durationMin: 120 },
    ],
  },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getStatus(date: string): NodeStatus {
  if (date < TODAY) return "completed"
  if (date === TODAY) return "active"
  const diffDays = (new Date(date).getTime() - new Date(TODAY).getTime()) / 86_400_000
  return diffDays <= 14 ? "upcoming" : "locked"
}

function getRowStatus(nodes: CourseNode[]): NodeStatus {
  const ss = nodes.map(n => getStatus(n.date))
  if (ss.every(s => s === "completed")) return "completed"
  if (ss.some(s => s === "active")) return "active"
  if (ss.some(s => s === "upcoming")) return "upcoming"
  return "locked"
}

const TYPE_CONFIG: Record<NodeType, { label: string; icon: React.ReactNode }> = {
  lesson: {
    label: "Lesson",
    icon: (
      <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    ),
  },
  quiz: {
    label: "Quiz",
    icon: (
      <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
  },
  assignment: {
    label: "Assignment",
    icon: (
      <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
      </svg>
    ),
  },
  milestone: {
    label: "Exam",
    icon: (
      <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
        <path d="M4 22h16" />
        <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
        <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
        <path d="M18 2H6v7a6 6 0 0 0 12 0V2z" />
      </svg>
    ),
  },
}

// ─── SVG connector between rows ───────────────────────────────────────────────

function RowConnector({ fromCount, toCount, fromStatus }: {
  fromCount: number
  toCount: number
  fromStatus: NodeStatus
}) {
  const completed = fromStatus === "completed"
  const inProgress = fromStatus === "active"
  const stroke = completed || inProgress ? "oklch(0.68 0.22 47)" : "#d1d5db"
  const dash = !completed ? "6 5" : undefined

  const fromCols = COL_X[fromCount] ?? COL_X[1]
  const toCols = COL_X[toCount] ?? COL_X[1]

  const paths: string[] = []

  if (fromCount === 1 && toCount === 1) {
    paths.push(`M ${fromCols[0]} 0 L ${toCols[0]} ${SVG_H}`)
  } else if (fromCount === 1) {
    toCols.forEach(x => {
      paths.push(`M ${fromCols[0]} 0 C ${fromCols[0]} ${SVG_H * 0.55} ${x} ${SVG_H * 0.45} ${x} ${SVG_H}`)
    })
  } else if (toCount === 1) {
    fromCols.forEach(x => {
      paths.push(`M ${x} 0 C ${x} ${SVG_H * 0.55} ${toCols[0]} ${SVG_H * 0.45} ${toCols[0]} ${SVG_H}`)
    })
  } else {
    const len = Math.max(fromCount, toCount)
    for (let i = 0; i < len; i++) {
      const fx = fromCols[Math.min(i, fromCols.length - 1)]
      const tx = toCols[Math.min(i, toCols.length - 1)]
      paths.push(`M ${fx} 0 L ${tx} ${SVG_H}`)
    }
  }

  return (
    <svg width={SVG_W} height={SVG_H} viewBox={`0 0 ${SVG_W} ${SVG_H}`} className="block flex-shrink-0">
      {paths.map((d, i) => (
        <path key={i} d={d} stroke={stroke} strokeWidth={2.5} strokeLinecap="round" strokeDasharray={dash} fill="none" />
      ))}
    </svg>
  )
}

// ─── Node circle ──────────────────────────────────────────────────────────────

function NodeCircle({ node, onClick, isActiveRow }: {
  node: CourseNode
  onClick: () => void
  isActiveRow: boolean
}) {
  const status = getStatus(node.date)
  const { label, icon } = TYPE_CONFIG[node.type]

  const circleClass = cn(
    "relative w-16 h-16 rounded-full flex items-center justify-center transition-all duration-200 select-none",
    status === "completed" && "bg-primary text-primary-foreground shadow-md shadow-primary/30",
    status === "active" && "bg-primary text-primary-foreground shadow-lg shadow-primary/40",
    status === "upcoming" && "bg-background text-primary border-2 border-primary/50",
    status === "locked" && "bg-muted text-muted-foreground border-2 border-border",
  )

  const badgeClass = cn(
    "absolute -bottom-1 -right-1 rounded-full text-[9px] font-bold px-1.5 py-0.5 leading-none",
    status === "completed" && "bg-emerald-500 text-white",
    status === "active" && "bg-amber-400 text-amber-900",
    status === "upcoming" && "bg-primary/10 text-primary border border-primary/20",
    status === "locked" && "bg-muted text-muted-foreground border border-border",
  )

  return (
    <button
      onClick={status === "locked" ? undefined : onClick}
      className={cn(
        "flex flex-col items-center gap-2 group",
        status === "locked" && "cursor-default opacity-50",
        status !== "locked" && "cursor-pointer",
      )}
      aria-label={`${label}: ${node.title}`}
    >
      <div className="relative">
        {/* Pulse ring for active node */}
        {status === "active" && (
          <span className="absolute inset-0 rounded-full bg-primary/25 animate-ping" />
        )}
        {/* Glow ring for active row highlight */}
        {isActiveRow && status !== "active" && status !== "locked" && (
          <span className="absolute -inset-1 rounded-full ring-2 ring-primary/20" />
        )}

        <div className={circleClass}>
          {status === "completed" ? (
            // Checkmark
            <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          ) : status === "locked" ? (
            // Lock
            <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          ) : (
            icon
          )}
        </div>

        {/* XP badge */}
        {status !== "locked" && (
          <span className={badgeClass}>
            {status === "completed" ? "✓" : `+${node.xp}`}
          </span>
        )}
      </div>

      {/* Label */}
      <div className="flex flex-col items-center gap-0.5 max-w-[80px]">
        <span className={cn(
          "text-[11px] font-semibold text-center leading-tight",
          status === "locked" ? "text-muted-foreground" : "text-foreground",
        )}>
          {node.title}
        </span>
        {status !== "locked" && node.subtitle && (
          <span className="text-[10px] text-muted-foreground text-center leading-tight line-clamp-1">
            {node.subtitle}
          </span>
        )}
      </div>
    </button>
  )
}

// ─── Unit section label ───────────────────────────────────────────────────────

function UnitLabel({ label, isCompleted }: { label: string; isCompleted: boolean }) {
  return (
    <div className="flex items-center gap-3 w-full max-w-xs my-5">
      <div className={cn("flex-1 h-px", isCompleted ? "bg-primary/30" : "bg-border")} />
      <span className={cn(
        "text-[11px] font-bold uppercase tracking-widest px-1 whitespace-nowrap",
        isCompleted ? "text-primary" : "text-muted-foreground",
      )}>
        {label}
      </span>
      <div className={cn("flex-1 h-px", isCompleted ? "bg-primary/30" : "bg-border")} />
    </div>
  )
}

// ─── Node detail bottom sheet ─────────────────────────────────────────────────

function NodeDetail({ node, onClose }: { node: CourseNode; onClose: () => void }) {
  const status = getStatus(node.date)
  const { label, icon } = TYPE_CONFIG[node.type]

  const actionLabel =
    status === "completed" ? "Review" :
    status === "active" ? "Start Now" :
    "Coming Soon"

  const actionClass = cn(
    "px-5 py-2 rounded-xl text-sm font-bold transition-all",
    status === "completed" && "bg-muted text-foreground hover:bg-muted/80",
    status === "active" && "bg-primary text-primary-foreground shadow-md shadow-primary/30 hover:opacity-90 active:scale-95",
    (status === "upcoming" || status === "locked") && "bg-muted text-muted-foreground cursor-default",
  )

  const iconBg = cn(
    "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0",
    status === "completed" && "bg-primary/10 text-primary",
    status === "active" && "bg-primary text-primary-foreground",
    status === "upcoming" && "bg-primary/10 text-primary",
    status === "locked" && "bg-muted text-muted-foreground",
  )

  const dateStr = new Date(node.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-20" onClick={onClose} />

      {/* Panel — sits above bottom nav (bottom-16 = 64px) */}
      <div className="fixed inset-x-0 bottom-16 z-30 px-4 pb-3 animate-in slide-in-from-bottom-4 duration-200">
        <div className="bg-card border border-border rounded-3xl p-5 shadow-2xl max-w-sm mx-auto">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className={iconBg}>{icon}</div>
              <div>
                <p className="text-xs font-medium text-muted-foreground mb-0.5">{label}</p>
                <h3 className="font-bold text-base leading-tight">{node.title}</h3>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-muted transition-colors shrink-0"
            >
              <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Meta row */}
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            {/* Date */}
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              {dateStr}
            </span>

            {/* Duration */}
            {node.durationMin && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                  <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                </svg>
                {node.durationMin < 60 ? `${node.durationMin} min` : `${Math.floor(node.durationMin / 60)}h ${node.durationMin % 60 > 0 ? `${node.durationMin % 60}m` : ""}`}
              </span>
            )}

            {/* Status badge */}
            <span className={cn(
              "text-xs font-semibold px-2 py-0.5 rounded-full",
              status === "completed" && "bg-emerald-100 text-emerald-700",
              status === "active" && "bg-amber-100 text-amber-700",
              status === "upcoming" && "bg-primary/10 text-primary",
              status === "locked" && "bg-muted text-muted-foreground",
            )}>
              {status === "completed" ? "Completed" : status === "active" ? "Today" : status === "upcoming" ? "Upcoming" : "Locked"}
            </span>
          </div>

          {/* Subtitle / description */}
          {node.subtitle && (
            <p className="text-sm text-muted-foreground mb-4">{node.subtitle}</p>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="text-amber-500">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
              <span className="text-sm font-bold text-amber-600">+{node.xp} XP</span>
            </div>
            <button className={actionClass} disabled={status === "upcoming" || status === "locked"}>
              {actionLabel}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function CoursePage() {
  const [selected, setSelected] = useState<CourseNode | null>(null)
  const activeRowRef = useRef<HTMLDivElement | null>(null)

  const allNodes = rows.flatMap(r => r.nodes)
  const completedNodes = allNodes.filter(n => getStatus(n.date) === "completed")
  const totalXP = completedNodes.reduce((s, n) => s + n.xp, 0)
  const progress = Math.round((completedNodes.length / allNodes.length) * 100)

  // Scroll active row into center view on mount
  useEffect(() => {
    if (activeRowRef.current) {
      activeRowRef.current.scrollIntoView({ behavior: "smooth", block: "center" })
    }
  }, [])

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-background">
      {/* ── Header ────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-10 bg-background/70 backdrop-blur-md border-b border-border/60 px-5 pt-4 pb-3">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="font-extrabold text-xl leading-tight">CS301</h1>
            <p className="text-xs text-muted-foreground font-medium">Graph Algorithms</p>
          </div>

          <div className="flex items-center gap-2">
            {/* XP */}
            <div className="flex items-center gap-1 bg-amber-50 text-amber-600 border border-amber-200 rounded-full px-2.5 py-1">
              <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="shrink-0">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
              </svg>
              <span className="text-xs font-bold">{totalXP} XP</span>
            </div>
            {/* Streak */}
            <div className="flex items-center gap-1 bg-orange-50 text-orange-600 border border-orange-200 rounded-full px-2.5 py-1">
              <svg width={14} height={14} viewBox="0 0 24 24" fill="currentColor" stroke="none">
                <path d="M17.66 11.2C17.43 10.9 17.15 10.64 16.89 10.38C16.22 9.78 15.46 9.35 14.82 8.72C13.33 7.26 13 4.85 13.95 3C13 3.23 12.17 3.75 11.46 4.32C8.87 6.4 7.85 10.07 9.07 13.22C9.11 13.32 9.15 13.42 9.15 13.55C9.15 13.77 9 13.97 8.8 14.05C8.57 14.15 8.33 14.09 8.14 13.93C8.08 13.88 8.04 13.83 8 13.76C6.87 12.33 6.69 10.28 7.45 8.64C5.78 10 4.87 12.3 5 14.47C5.06 14.97 5.12 15.47 5.29 15.97C5.43 16.57 5.7 17.17 6 17.7C7.08 19.43 8.95 20.67 10.96 20.92C13.1 21.19 15.39 20.8 17.03 19.32C18.86 17.66 19.5 15 18.56 12.72L18.43 12.46C18.22 12 17.66 11.2 17.66 11.2Z" />
              </svg>
              <span className="text-xs font-bold">7</span>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="flex items-center gap-2">
          <div className="flex-1 h-2.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-700"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-xs font-bold text-muted-foreground w-9 text-right">{progress}%</span>
        </div>

        {/* Node count */}
        <p className="text-[11px] text-muted-foreground mt-1">
          {completedNodes.length} of {allNodes.length} completed
        </p>
      </header>

      {/* ── Scrollable graph ──────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto">
        <div className="flex flex-col items-center py-6 px-4 max-w-sm mx-auto">
          {rows.map((row, rowIdx) => {
            const prevRow = rowIdx > 0 ? rows[rowIdx - 1] : null
            const rowSt = getRowStatus(row.nodes)
            const prevSt = prevRow ? getRowStatus(prevRow.nodes) : null
            const isActiveRow = rowSt === "active"

            return (
              <div
                key={rowIdx}
                ref={isActiveRow ? activeRowRef : undefined}
                className="w-full flex flex-col items-center"
              >
                {/* Unit separator OR connector from previous row */}
                {prevRow && (
                  row.unitLabel ? (
                    <UnitLabel
                      label={row.unitLabel}
                      isCompleted={prevSt === "completed"}
                    />
                  ) : (
                    <RowConnector
                      fromCount={prevRow.nodes.length}
                      toCount={row.nodes.length}
                      fromStatus={prevSt ?? "locked"}
                    />
                  )
                )}

                {/* "Today" marker for active rows */}
                {isActiveRow && (
                  <div className="flex items-center gap-2 mb-3 px-3 py-1 bg-primary/10 rounded-full border border-primary/20">
                    <span className="w-2 h-2 rounded-full bg-primary animate-pulse shrink-0" />
                    <span className="text-xs font-bold text-primary">Today</span>
                  </div>
                )}

                {/* Node row */}
                <div className={cn(
                  "flex items-start justify-center",
                  row.nodes.length === 1 && "gap-0",
                  row.nodes.length === 2 && "gap-6",
                  row.nodes.length === 3 && "gap-4",
                )}>
                  {row.nodes.map(node => (
                    <NodeCircle
                      key={node.id}
                      node={node}
                      onClick={() => setSelected(node)}
                      isActiveRow={isActiveRow}
                    />
                  ))}
                </div>
              </div>
            )
          })}

          {/* Bottom padding for nav */}
          <div className="h-6" />
        </div>
      </div>

      {/* ── Node detail sheet ─────────────────────────────────────────────── */}
      {selected && (
        <NodeDetail node={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  )
}
