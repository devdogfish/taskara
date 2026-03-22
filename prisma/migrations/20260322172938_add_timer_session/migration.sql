-- CreateTable
CREATE TABLE "TimerSession" (
    "id" TEXT NOT NULL DEFAULT 'singleton',
    "taskId" TEXT,
    "taskLabel" TEXT NOT NULL DEFAULT '',
    "workMin" INTEGER NOT NULL DEFAULT 25,
    "breakMin" INTEGER NOT NULL DEFAULT 5,
    "phase" TEXT NOT NULL DEFAULT 'work',
    "running" BOOLEAN NOT NULL DEFAULT false,
    "phaseEndsAt" TIMESTAMP(3),
    "pausedSeconds" INTEGER,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TimerSession_pkey" PRIMARY KEY ("id")
);
