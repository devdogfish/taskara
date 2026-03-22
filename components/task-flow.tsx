"use client"

import { useRouter } from "next/navigation"
import { useTimer } from "@/lib/timer-context"

const R = 22
const SVG_W = 920
const SVG_H = 350
const MAIN_Y = 185
const TOP_Y = 90
const BOT_Y = 280

type Status = "done" | "current" | "recommended" | "alternate" | "locked"

interface FlowNode {
  id: string
  time: string
  label: string
  duration: string
  durationMin: number   // 0 = use default 25
  status: Status
  x: number
  y: number
}

export const flowNodes: FlowNode[] = [
  { id: "n1",  time: "9:00",  label: "Start",        duration: "—",      durationMin: 0,  status: "done",        x: 68,  y: MAIN_Y },
  { id: "n2",  time: "9:20",  label: "Deep Work",    duration: "80 min", durationMin: 80, status: "done",        x: 216, y: MAIN_Y },
  { id: "n3",  time: "10:45", label: "Check in",     duration: "now",    durationMin: 25, status: "current",     x: 364, y: MAIN_Y },
  { id: "n4a", time: "11:00", label: "Keep Going",   duration: "45 min", durationMin: 45, status: "recommended", x: 536, y: TOP_Y  },
  { id: "n4b", time: "11:00", label: "Light Review", duration: "30 min", durationMin: 30, status: "alternate",   x: 536, y: MAIN_Y },
  { id: "n4c", time: "11:00", label: "Rest",         duration: "break",  durationMin: 5,  status: "alternate",   x: 536, y: BOT_Y  },
  { id: "n5",  time: "12:30", label: "Lunch",        duration: "60 min", durationMin: 60, status: "locked",      x: 704, y: MAIN_Y },
  { id: "n6",  time: "2:00",  label: "Afternoon",    duration: "TBD",    durationMin: 0,  status: "locked",      x: 852, y: MAIN_Y },
]

const edges: [string, string][] = [
  ["n1", "n2"],
  ["n2", "n3"],
  ["n3", "n4a"],
  ["n3", "n4b"],
  ["n3", "n4c"],
  ["n4a", "n5"],
  ["n4b", "n5"],
  ["n4c", "n5"],
  ["n5", "n6"],
]

const nodeById = Object.fromEntries(flowNodes.map((n) => [n.id, n]))

function nodeColors(status: Status): { fill: string; stroke: string; text: string } {
  switch (status) {
    case "done":
      return { fill: "var(--color-primary)", stroke: "var(--color-primary)", text: "white" }
    case "current":
      return { fill: "var(--color-primary)", stroke: "var(--color-primary)", text: "white" }
    case "recommended":
      return { fill: "var(--color-background)", stroke: "var(--color-primary)", text: "var(--color-primary)" }
    case "alternate":
      return { fill: "var(--color-muted)", stroke: "var(--color-border)", text: "var(--color-muted-foreground)" }
    case "locked":
      return { fill: "var(--color-muted)", stroke: "var(--color-border)", text: "var(--color-muted-foreground)" }
  }
}

function edgeStroke(fromId: string, toId: string): { stroke: string; dash?: string } {
  const to = nodeById[toId]
  const from = nodeById[fromId]
  if (to.status === "locked") return { stroke: "var(--color-border)", dash: "5 4" }
  if (to.status === "alternate") return { stroke: "var(--color-border)", dash: "5 4" }
  if (from.status === "alternate") return { stroke: "var(--color-border)", dash: "5 4" }
  return { stroke: "var(--color-primary)" }
}

const isClickable = (status: Status) => status !== "done" && status !== "locked"

export function TaskFlow() {
  const router = useRouter()
  const timer = useTimer()

  function handleNodeClick(node: FlowNode) {
    if (!isClickable(node.status)) return
    const wMin = node.durationMin || 25
    timer.startTask(node.id, node.label, wMin)
    router.push("/pomodoro")
  }

  return (
    <div className="overflow-x-auto pb-1">
      <svg width={SVG_W} height={SVG_H} viewBox={`0 0 ${SVG_W} ${SVG_H}`} style={{ display: "block" }}>

        {/* Edges */}
        {edges.map(([fromId, toId]) => {
          const from = nodeById[fromId]
          const to = nodeById[toId]
          const { stroke, dash } = edgeStroke(fromId, toId)
          return (
            <line
              key={`${fromId}-${toId}`}
              x1={from.x} y1={from.y}
              x2={to.x} y2={to.y}
              style={{ stroke }}
              strokeWidth={2.5}
              strokeDasharray={dash}
              strokeLinecap="round"
            />
          )
        })}

        {/* Nodes */}
        {flowNodes.map((node) => {
          const { fill, stroke, text } = nodeColors(node.status)
          const labelY = node.y + R + 17
          const durationY = labelY + 14
          const clickable = isClickable(node.status)
          const isActive = timer.taskId === node.id

          // Progress arc geometry for active node
          const arcR = R + 8
          const arcCirc = 2 * Math.PI * arcR

          return (
            <g
              key={node.id}
              onClick={() => handleNodeClick(node)}
              style={{ cursor: clickable ? "pointer" : "default" }}
            >
              {/* Hover hint for clickable non-active nodes */}
              {clickable && !isActive && (
                <circle
                  cx={node.x} cy={node.y} r={R + 9}
                  fill="none"
                  style={{ stroke: "var(--color-primary)" }}
                  strokeWidth={1.5}
                  opacity={0}
                  className="hover-ring"
                />
              )}

              {/* Outer ring for current */}
              {node.status === "current" && !isActive && (
                <circle
                  cx={node.x} cy={node.y} r={R + 9}
                  style={{ fill: "none", stroke: "var(--color-primary)" }}
                  strokeWidth={2}
                  opacity={0.2}
                />
              )}

              {/* Timer progress arc — shown when this node is the active task */}
              {isActive && (
                <>
                  {/* Track */}
                  <circle
                    cx={node.x} cy={node.y} r={arcR}
                    fill="none"
                    style={{ stroke: "var(--color-primary)" }}
                    strokeOpacity={0.15}
                    strokeWidth={3}
                  />
                  {/* Progress */}
                  <circle
                    cx={node.x} cy={node.y} r={arcR}
                    fill="none"
                    style={{ stroke: "var(--color-primary)" }}
                    strokeWidth={3}
                    strokeDasharray={`${timer.cycleProgress * arcCirc} ${arcCirc}`}
                    strokeLinecap="round"
                    transform={`rotate(-90 ${node.x} ${node.y})`}
                  />
                </>
              )}

              {/* Suggested badge above recommended */}
              {node.status === "recommended" && (
                <>
                  <rect
                    x={node.x - 34} y={node.y - R - 28}
                    width={68} height={19}
                    rx={9.5}
                    style={{ fill: "var(--color-primary)" }}
                  />
                  <text
                    x={node.x} y={node.y - R - 15}
                    textAnchor="middle"
                    fontSize={10}
                    fontWeight={700}
                    fill="white"
                  >
                    suggested
                  </text>
                </>
              )}

              {/* Circle */}
              <circle
                cx={node.x} cy={node.y} r={R}
                style={{ fill, stroke }}
                strokeWidth={3}
              />

              {/* Inside: checkmark for done */}
              {node.status === "done" && (
                <path
                  d={`M ${node.x - 8} ${node.y + 0.5} L ${node.x - 2.5} ${node.y + 6} L ${node.x + 8} ${node.y - 5.5}`}
                  stroke="white" strokeWidth={2.5} fill="none"
                  strokeLinecap="round" strokeLinejoin="round"
                />
              )}

              {/* Inside: time for non-done, non-locked */}
              {(node.status === "current" || node.status === "recommended" || node.status === "alternate") && (
                <text
                  x={node.x} y={node.y + 4}
                  textAnchor="middle"
                  fontSize={9.5}
                  fontWeight={700}
                  style={{ fill: text }}
                >
                  {node.time}
                </text>
              )}

              {/* Inside: lock for locked */}
              {node.status === "locked" && (
                <g opacity={0.4}>
                  <rect
                    x={node.x - 6} y={node.y - 1}
                    width={12} height={9} rx={2}
                    style={{ fill: "var(--color-muted-foreground)" }}
                  />
                  <path
                    d={`M ${node.x - 4} ${node.y - 1} V ${node.y - 5.5} Q ${node.x} ${node.y - 10} ${node.x + 4} ${node.y - 5.5} V ${node.y - 1}`}
                    fill="none"
                    style={{ stroke: "var(--color-muted-foreground)" }}
                    strokeWidth={1.5} strokeLinecap="round"
                  />
                </g>
              )}

              {/* Label below */}
              <text
                x={node.x} y={labelY}
                textAnchor="middle"
                fontSize={11}
                fontWeight={600}
                style={{ fill: node.status === "locked" ? "var(--color-muted-foreground)" : "var(--color-foreground)" }}
                opacity={node.status === "locked" ? 0.45 : 1}
              >
                {node.label}
              </text>

              {/* Duration below label */}
              <text
                x={node.x} y={durationY}
                textAnchor="middle"
                fontSize={10}
                style={{ fill: "var(--color-muted-foreground)" }}
                opacity={node.status === "locked" ? 0.35 : 0.8}
              >
                {node.duration}
              </text>

            </g>
          )
        })}

      </svg>
    </div>
  )
}
