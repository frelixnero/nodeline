import { NodeType } from "@/generated/prisma/enums";
import prisma from "@/lib/db";
import { inngest } from "./client";
import { startWorkflowExecution } from "./utils";

const INTERVAL_MINUTES: Record<string, number> = {
  every15m: 15,
  every30m: 30,
  everyHour: 60,
  every6h: 6 * 60,
  every12h: 12 * 60,
  every24h: 24 * 60,
};

type ScheduleNodeData = {
  enabled?: boolean;
  frequency?: string;
  timeOfDay?: string;
  timezone?: string;
};

/**
 * Finds the next occurrence of `hour:minute` in `timezone`, optionally limited
 * to weekdays. Steps forward minute-by-minute (capped at ~8 days) so we don't
 * need a cron library. `from` is exclusive.
 */
const nextOccurrenceAtTime = (
  timezone: string,
  hour: number,
  minute: number,
  weekdaysOnly: boolean,
  from: Date,
): Date => {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    hour12: false,
  });

  let candidate = new Date(from.getTime() + 60_000);

  for (let i = 0; i < 8 * 24 * 60; i++) {
    const parts = Object.fromEntries(
      fmt.formatToParts(candidate).map((p) => [p.type, p.value]),
    );
    const h = Number(parts.hour);
    const m = Number(parts.minute);
    const weekday = parts.weekday as string;

    if (
      h === hour &&
      m === minute &&
      (!weekdaysOnly || (weekday !== "Sat" && weekday !== "Sun"))
    ) {
      return candidate;
    }

    candidate = new Date(candidate.getTime() + 60_000);
  }

  // Fallback: one day from now if no match was found within the window.
  return new Date(from.getTime() + 24 * 60 * 60_000);
};

export const computeNextRun = (
  frequency: string,
  timeOfDay: string | null | undefined,
  timezone: string,
  from: Date,
): Date => {
  const minutes = INTERVAL_MINUTES[frequency];
  if (minutes) {
    return new Date(from.getTime() + minutes * 60_000);
  }

  const [h, m] = (timeOfDay || "09:00").split(":").map(Number);
  const hour = Number.isFinite(h) ? h : 9;
  const minute = Number.isFinite(m) ? m : 0;

  return nextOccurrenceAtTime(
    timezone,
    hour,
    minute,
    frequency === "weekdaysAt",
    from,
  );
};

/**
 * Cron function that runs every minute. It keeps a `Schedule` row in sync with
 * each workflow's SCHEDULE_TRIGGER node, then fires any schedule whose
 * `nextRunAt` has arrived.
 */
export const scheduleRunner = inngest.createFunction(
  { id: "schedule-runner", name: "Schedule Runner" },
  { cron: "* * * * *" },
  async ({ step }) => {
    const due = await step.run("sync-and-find-due", async () => {
      const now = new Date();

      // 1. Read every SCHEDULE_TRIGGER node, grouped by workflow.
      const nodes = await prisma.node.findMany({
        where: { type: NodeType.SCHEDULE_TRIGGER },
        select: { workflowId: true, data: true },
      });

      const byWorkflow = new Map<string, ScheduleNodeData>();
      for (const node of nodes) {
        byWorkflow.set(node.workflowId, (node.data ?? {}) as ScheduleNodeData);
      }

      // 2. Drop schedules for workflows that no longer have a trigger.
      const existing = await prisma.schedule.findMany({
        select: { id: true, workflowId: true },
      });
      const stale = existing.filter((s) => !byWorkflow.has(s.workflowId));
      if (stale.length > 0) {
        await prisma.schedule.deleteMany({
          where: { id: { in: stale.map((s) => s.id) } },
        });
      }

      const dueWorkflowIds: string[] = [];

      // 3. Upsert each schedule from node data and collect due ones.
      for (const [workflowId, data] of byWorkflow) {
        const enabled = data.enabled !== false;
        const frequency = data.frequency || "every24h";
        const timeOfDay = data.timeOfDay ?? null;
        const timezone = data.timezone || "UTC";

        let schedule = await prisma.schedule.findUnique({
          where: { workflowId },
        });

        if (!schedule) {
          schedule = await prisma.schedule.create({
            data: {
              workflowId,
              enabled,
              frequency,
              timeOfDay,
              timezone,
              nextRunAt: computeNextRun(frequency, timeOfDay, timezone, now),
            },
          });
        } else if (
          schedule.enabled !== enabled ||
          schedule.frequency !== frequency ||
          schedule.timeOfDay !== timeOfDay ||
          schedule.timezone !== timezone
        ) {
          schedule = await prisma.schedule.update({
            where: { workflowId },
            data: {
              enabled,
              frequency,
              timeOfDay,
              timezone,
              nextRunAt: computeNextRun(frequency, timeOfDay, timezone, now),
            },
          });
        }

        if (!schedule.enabled) {
          continue;
        }

        if (schedule.nextRunAt <= now) {
          const nextRunAt = computeNextRun(frequency, timeOfDay, timezone, now);
          await prisma.schedule.update({
            where: { workflowId },
            data: { lastRunAt: now, nextRunAt },
          });
          dueWorkflowIds.push(workflowId);
        }
      }

      return dueWorkflowIds;
    });

    for (const workflowId of due) {
      await step.run(`trigger-${workflowId}`, async () => {
        const workflow = await prisma.workFLow.findUnique({
          where: { id: workflowId },
          select: { userId: true },
        });

        if (!workflow) {
          return;
        }

        await startWorkflowExecution(workflowId, workflow.userId);
      });
    }

    return { triggered: due.length };
  },
);
