import type { ScheduleInfo } from "@/types";

export const OPEN_HOUR = 11; // first slot starts 11:00
export const LAST_SLOT_START_HOUR = 22; // last slot starts 22:30 and ends 23:00
export const SLOT_MINUTES = 30;
export const LEAD_MINUTES = 60; // earliest scheduled slot = now + 1h

export interface ScheduleSlot {
  value: string; // HH:MM
  label: string; // 1:00 PM – 1:30 PM
  startsAt: Date;
}

export interface ScheduleDay {
  date: string; // yyyy-mm-dd (local)
  label: string; // Today / Tomorrow / Wed 23 Dec
  slots: ScheduleSlot[];
}

const pad = (n: number) => String(n).padStart(2, "0");

function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function formatTime(d: Date): string {
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function formatRange(start: Date): string {
  const end = new Date(start.getTime() + SLOT_MINUTES * 60_000);
  return `${formatTime(start)} – ${formatTime(end)}`;
}

export function formatScheduleLabel(start: Date): string {
  const day = start.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
  return `${day}, ${formatRange(start)}`;
}

export function getScheduleDays(now: Date = new Date(), dayCount = 3): ScheduleDay[] {
  const earliest = new Date(now.getTime() + LEAD_MINUTES * 60_000);
  const days: ScheduleDay[] = [];

  for (let offset = 0; offset < dayCount; offset++) {
    const base = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const slots: ScheduleSlot[] = [];
    for (let h = OPEN_HOUR; h <= LAST_SLOT_START_HOUR; h++) {
      for (let m = 0; m < 60; m += SLOT_MINUTES) {
        const start = new Date(base.getFullYear(), base.getMonth(), base.getDate(), h, m);
        if (start.getTime() < earliest.getTime()) continue;
        slots.push({ value: `${pad(h)}:${pad(m)}`, label: formatRange(start), startsAt: start });
      }
    }
    const label =
      offset === 0
        ? "Today"
        : offset === 1
        ? "Tomorrow"
        : base.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
    days.push({ date: toDateKey(base), label, slots });
  }
  return days;
}

export function buildSchedule(day: ScheduleDay, slot: ScheduleSlot): ScheduleInfo {
  return {
    date: day.date,
    slot: slot.value,
    label: formatScheduleLabel(slot.startsAt),
    startsAt: slot.startsAt.toISOString(),
  };
}
