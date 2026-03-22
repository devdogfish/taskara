# Taskara

> Healthy productivity, gamified. Work hard. Rest well. Stay consistent.

---

## Mission

Most productivity apps reward one thing: doing more. More tasks, more hours, more output. The result is a generation of students running themselves into the ground chasing a streak or a to-do count.

Taskara is built on a different premise — **sustainable output beats maximum output**. Inspired by the progression loops of Duolingo and the RPG mechanics of Habitica, Taskara treats your energy and focus as resources to be managed, not burned. The goal isn't to work as much as possible. It's to work well, rest intentionally, and keep going for the long haul.

---

## Problem Statement

Students — especially in tech — face a chronic tension between ambition and wellbeing. Existing tools either:

- **Optimize purely for output** (Notion, Todoist, Linear): no awareness of human limits
- **Gamify grinding** (Habitica): more tasks = more rewards, incentivizing overwork
- **Lack accountability** (journaling apps, habit trackers): no social layer, easy to abandon

None of them tell you *when to stop*. None of them reward rest. None of them reflect whether you're actually healthy — just whether you finished your list.

---

## Solution

Taskara is a gamified task and habit management app that actively promotes work-life balance. It gives you:

- A visual **progress graph** to see where you are and what's ahead
- A **health score** that reflects your balance, not just your output — taking breaks and having low-load days counts
- **AI-informed suggestions** on what to work on and when to rest, based on your recent activity and load
- A **social layer** for small friend groups to stay loosely accountable without competition
- A **Pomodoro timer** built into the flow to structure focused work sessions

More tasks completed is not always better. Taskara knows the difference.

---

## Target Audience

**Primary:** University students (18–24), particularly those studying or working in tech — developers, designers, CS majors — who are self-motivated but prone to burnout cycles.

**Characteristics:**
- Juggling coursework, side projects, and social lives
- Familiar with productivity tools but frustrated by their all-or-nothing nature
- Motivated by progress visualization and mild social accountability
- Value their mental health but often sacrifice it for output

---

## Core Concepts

### Health Score
A dynamic score (0–100) that reflects your overall productivity health — not just how much you've done, but *how sustainably* you're doing it. It factors in:
- Task completion rate over time
- Rest days and break frequency
- Pomodoro session length vs. break ratio
- Workload variance (consistently overloaded = score drop)
- Streak consistency without overextension

### Task Flow
A horizontal, scrollable node graph on the Home page showing the recommended sequence of tasks for the day or current work session. Nodes can branch into decision trees up to 3 levels deep, letting the app suggest conditional paths based on what you've completed or how you're feeling. It answers the question: *what should I do right now, and what comes after?*

### Course Timeline
A separate vertical node graph (top to bottom) representing your progress through a full course or curriculum. Each node is a lecture, topic, or chapter. It answers a different question: *where am I in the big picture?* Think of it as a map of the whole journey, while the Task Flow is the turn-by-turn directions.

### Course Document Import
Upload syllabuses, course outlines, lecture notes, or any course-related documents in bulk. Taskara automatically extracts tasks, deadlines, and topics from the content and generates a structured studying schedule — populating your timeline, task list, and daily flow without manual entry.

### Suggestions Engine
Taskara analyzes your current load, time of day, recent session history, and health score to suggest:
- What to work on next (high-priority but reasonable scope)
- When to take a break (based on session length and accumulated load)
- When to have a light day (when your health score is dropping)

### Friend Groups
Small, invite-only groups where members can see a lightweight overview of how their friends are doing: current mood, today's activity, and health score trend. Not a leaderboard — just awareness. The goal is loose social accountability, not competition.

---

## Application Pages

### 1. Home (`/`)
The main dashboard. Multiple sections stacked vertically:

- **Health Score card** — your current score with a brief insight (e.g. "You've been overloading Tuesdays — consider a lighter afternoon")
- **Task Flow** — a horizontal, sequential node graph showing what to work on and in what order. Nodes branch into up to 3 levels deep decision trees, allowing the app to suggest conditional paths (e.g. "if you finish X, do Y next; otherwise do Z"). Completed nodes are visually marked, the current recommended node is highlighted, and future nodes are visible but dimmed. Scrolls horizontally.
- **Friend activity feed** — a compact view of friends' moods and today's activity status

### 2. Tasks (`/tasks`)
Full task management interface:
- **Checklist view** — add, complete, and organize tasks with priorities and due dates
- **Calendar-event style tasks** — tasks can be time-anchored, not just due-dated
- **Categories / projects** — group tasks into areas (coursework, side project, personal)
- Add new tasks inline or via a quick-add modal

### 3. Course Timeline (`/timeline`)
A top-to-bottom node graph representing your progress through a course or curriculum:
- Each node represents a lecture, topic, or chapter
- Nodes are arranged chronologically from top to bottom, connected sequentially
- Completed nodes are marked; the current position is highlighted; upcoming nodes are visible ahead
- Gives a sense of where you are in the full arc of a course — not just today's tasks, but the whole journey
- Distinct from the Home task flow: this is the big-picture map, not the daily work queue

### 4. Pomodoro (`/pomodoro`)
A focused work timer page:
- Standard Pomodoro flow (25 min work / 5 min break, configurable)
- Link a session to a specific task
- Session history logged and factored into your health score
- Break enforcement — the app nudges you to actually step away

---

## Key Features Summary

| Feature | Description |
|---|---|
| Health Score | Dynamic balance metric, not just a productivity counter |
| Task Flow (Home) | Horizontal sequential node graph with up to 3-level decision branches — daily work queue |
| Course Timeline | Vertical top-to-bottom node graph showing curriculum progress — the big-picture map |
| Course Document Import | Bulk upload syllabuses and course docs; AI extracts tasks and builds a studying schedule automatically |
| Suggestions | What to work on and when to rest, based on your recent load |
| Task Manager | Checklist + time-anchored tasks, organized by project |
| Pomodoro Timer | Built-in focus sessions linked to tasks and health tracking |
| Friend Groups | Lightweight social layer — mood, activity, and score trends |
| Insights | Periodic summaries of your patterns and balance over time |

---

## What Taskara Is Not

- **Not a grind optimizer.** It will not congratulate you for working 12 hours straight.
- **Not a social competition.** There are no global leaderboards. Friend visibility is intentionally minimal.
- **Not a replacement for therapy or medical advice.** The health score is a productivity heuristic, not a clinical tool.

---

## Tech Stack (Prototype)

- **Framework:** Next.js 16 (App Router) + React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Database:** PostgreSQL via Prisma 7 + `@prisma/adapter-pg`
- **Package Manager:** Bun

---

## Future Considerations

- Integrations with external tools (Google Calendar, Notion, GitHub Issues)
- AI-powered scheduling and burnout prediction
- Mobile app
- Onboarding flow with goal-setting
- Expanded social features (shared goals, group challenges with rest-aware scoring)
