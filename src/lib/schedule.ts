// Pure scheduling logic for DEYORA. No React, no browser APIs.

export type Priority = "high" | "medium" | "low";
export type Status = "pending" | "done" | "skipped";
export type Category = "routine" | "school" | "study" | "break" | "hobby" | "personal";

export interface Activity {
  id: string;
  title: string;
  start: number; // minutes from midnight
  duration: number; // minutes
  priority: Priority;
  category: Category;
  status: Status;
  fixed: boolean; // fixed blocks (school) never move
}

export interface Task {
  id: string;
  title: string;
  subject: string;
  due: string; // label, e.g. "Today 6 PM"
  priority: Priority;
  done: boolean;
  estimate: number; // minutes
}

export interface Change {
  id: string;
  title: string;
  kind: "moved" | "shortened" | "deferred" | "added";
  detail: string;
}

export const DAY_END = 22 * 60; // plans never run past 10 PM

export const fmt = (m: number) => {
  const h24 = Math.floor(m / 60) % 24;
  const mm = m % 60;
  const ap = h24 >= 12 ? "PM" : "AM";
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h}:${mm.toString().padStart(2, "0")} ${ap}`;
};

export const toInput = (m: number) =>
  `${Math.floor(m / 60).toString().padStart(2, "0")}:${(m % 60).toString().padStart(2, "0")}`;

export const fromInput = (s: string) => {
  const [h, m] = s.split(":");
  return Number(h ?? 0) * 60 + Number(m ?? 0);
};

const t = (h: number, m = 0) => h * 60 + m;

export const seedActivities = (): Activity[] => [
  { id: "a1", title: "Morning routine", start: t(7), duration: 60, priority: "medium", category: "routine", status: "done", fixed: false },
  { id: "a2", title: "School", start: t(8), duration: 360, priority: "high", category: "school", status: "done", fixed: true },
  { id: "a3", title: "Lunch and rest", start: t(14), duration: 60, priority: "medium", category: "break", status: "pending", fixed: false },
  { id: "a4", title: "Mathematics", start: t(15), duration: 60, priority: "high", category: "study", status: "pending", fixed: false },
  { id: "a5", title: "Short break", start: t(16), duration: 30, priority: "low", category: "break", status: "pending", fixed: false },
  { id: "a6", title: "Science homework", start: t(16, 30), duration: 60, priority: "high", category: "study", status: "pending", fixed: false },
  { id: "a7", title: "Creative hobby", start: t(17, 30), duration: 60, priority: "low", category: "hobby", status: "pending", fixed: false },
  { id: "a8", title: "Revision", start: t(18, 30), duration: 60, priority: "medium", category: "study", status: "pending", fixed: false },
  { id: "a9", title: "Personal time", start: t(19, 30), duration: 90, priority: "low", category: "personal", status: "pending", fixed: false },
  { id: "a10", title: "Prepare for tomorrow", start: t(21), duration: 30, priority: "medium", category: "routine", status: "pending", fixed: false },
];

export const seedTasks = (): Task[] => [
  { id: "t1", title: "Algebra worksheet — Ch. 6", subject: "Mathematics", due: "Today, 4 PM", priority: "high", done: false, estimate: 45 },
  { id: "t2", title: "Photosynthesis lab report", subject: "Science", due: "Tomorrow", priority: "high", done: false, estimate: 60 },
  { id: "t3", title: "Read 20 pages of novel", subject: "English", due: "Friday", priority: "medium", done: true, estimate: 30 },
  { id: "t4", title: "History timeline poster", subject: "History", due: "Next Mon", priority: "low", done: false, estimate: 90 },
];

const sorted = (a: Activity[]) => [...a].sort((x, y) => x.start - y.start);

// Breaks, hobbies and personal time can shrink to half; study and routine keep their length.
const minDuration = (a: Activity) =>
  a.category === "break" || a.category === "hobby" || a.category === "personal"
    ? Math.max(15, Math.round(a.duration / 2 / 5) * 5)
    : a.duration;

const rank: Record<Priority, number> = { high: 3, medium: 2, low: 1 };

/**
 * Adaptive rescheduling. Pending flexible activities that start at or after `from`
 * are re-flowed starting at `from + delay`, around fixed blocks. If the day would run
 * past DAY_END, low-value blocks shrink first, then the lowest-priority blocks are
 * deferred to tomorrow. Completed, skipped and fixed blocks never move.
 */
export function reschedule(
  activities: Activity[],
  from: number,
  delay: number,
): { activities: Activity[]; changes: Change[] } {
  const all = sorted(activities);
  const isFlex = (a: Activity) => a.status === "pending" && !a.fixed && a.start + a.duration > from;
  const flex = all.filter(isFlex);
  const fixed = all.filter((a) => !isFlex(a));
  const blockers = fixed.filter((a) => a.fixed && a.start + a.duration > from);

  const layout = (items: Activity[]) => {
    let cursor = from + delay;
    return items.map((a) => {
      for (const b of blockers) {
        if (cursor < b.start + b.duration && cursor + a.duration > b.start) cursor = b.start + b.duration;
      }
      const placed = { ...a, start: cursor };
      cursor += a.duration;
      return placed;
    });
  };
  const end = (items: Activity[]) => {
    const last = items[items.length - 1];
    return last ? last.start + last.duration : from;
  };

  let working = flex.map((a) => ({ ...a }));
  let placed = layout(working);
  const deferred: Activity[] = [];

  // 1. shrink flexible low-value blocks, lowest priority and latest first
  if (end(placed) > DAY_END) {
    const order = [...working].sort((a, b) => rank[a.priority] - rank[b.priority] || b.start - a.start);
    for (const s of order) {
      if (end(placed) <= DAY_END) break;
      const over = end(placed) - DAY_END;
      const target = working.find((w) => w.id === s.id);
      if (!target) continue;
      const cut = Math.min(over, target.duration - minDuration(target));
      if (cut > 0) target.duration -= cut;
      placed = layout(working);
    }
  }
  // 2. defer lowest-priority blocks to tomorrow
  while (end(placed) > DAY_END && working.length > 0) {
    const victim = [...working].sort((a, b) => rank[a.priority] - rank[b.priority] || b.start - a.start)[0];
    if (!victim) break;
    working = working.filter((w) => w.id !== victim.id);
    deferred.push(victim);
    placed = layout(working);
  }

  const changes: Change[] = [];
  for (const p of placed) {
    const orig = flex.find((f) => f.id === p.id);
    if (!orig) continue;
    if (p.duration < orig.duration)
      changes.push({ id: p.id, title: p.title, kind: "shortened", detail: `${orig.duration} → ${p.duration} min, now ${fmt(p.start)}` });
    else if (p.start !== orig.start)
      changes.push({ id: p.id, title: p.title, kind: "moved", detail: `${fmt(orig.start)} → ${fmt(p.start)}` });
  }
  for (const d of deferred)
    changes.push({ id: d.id, title: d.title, kind: "deferred", detail: "Moved to tomorrow to protect your sleep" });

  const deferredMarked = deferred.map((d) => ({ ...d, status: "skipped" as Status }));
  return { activities: sorted([...fixed, ...placed, ...deferredMarked]), changes };
}

/** Insert an unexpected event at a time; everything flexible after it re-flows. */
export function insertEvent(activities: Activity[], ev: Activity) {
  const before = activities.filter((a) => a.start + a.duration <= ev.start || a.status !== "pending" || a.fixed);
  const after = activities.filter((a) => !before.includes(a));
  // Treat the new event as a fixed blocker, then re-flow the rest from its start.
  const withEv = [...before, { ...ev, fixed: true }, ...after];
  const res = reschedule(withEv, ev.start, 0);
  return {
    activities: res.activities.map((a) => (a.id === ev.id ? { ...a, fixed: false } : a)),
    changes: [{ id: ev.id, title: ev.title, kind: "added" as const, detail: `${fmt(ev.start)} · ${ev.duration} min` }, ...res.changes],
  };
}

export function progress(activities: Activity[], tasks: Task[]) {
  const counted = activities.filter((a) => a.status !== "skipped");
  const doneA = counted.filter((a) => a.status === "done").length;
  const doneT = tasks.filter((x) => x.done).length;
  const total = counted.length + tasks.length;
  return {
    activities: counted.length ? doneA / counted.length : 0,
    tasks: tasks.length ? doneT / tasks.length : 0,
    overall: total ? (doneA + doneT) / total : 0,
  };
}

export interface Prefs { name: string; wake: number; sleep: number; schoolStart: number; schoolEnd: number; subjects: string[]; hobby: string }

/** Generate a starter plan from a few answers (Build My Schedule). */
export function generatePlan(p: Prefs): Activity[] {
  const out: Activity[] = [];
  let id = 0;
  const add = (title: string, start: number, duration: number, priority: Priority, category: Category, fixedBlock = false) =>
    out.push({ id: `g${++id}`, title, start, duration, priority, category, status: "pending", fixed: fixedBlock });
  add("Morning routine", p.wake, Math.max(30, Math.min(60, p.schoolStart - p.wake)), "medium", "routine");
  add("School", p.schoolStart, p.schoolEnd - p.schoolStart, "high", "school", true);
  let c = p.schoolEnd;
  add("Lunch and rest", c, 60, "medium", "break"); c += 60;
  const subjects = p.subjects.length ? p.subjects : ["Homework"];
  subjects.forEach((s, i) => {
    add(s, c, 50, i === 0 ? "high" : "medium", "study"); c += 50;
    add("Short break", c, 15, "low", "break"); c += 15;
  });
  add(p.hobby || "Creative hobby", c, 60, "low", "hobby"); c += 60;
  add("Personal time", c, 60, "low", "personal"); c += 60;
  const prep = Math.max(c, p.sleep - 30);
  add("Prepare for tomorrow", prep, 30, "medium", "routine");
  return out;
}
