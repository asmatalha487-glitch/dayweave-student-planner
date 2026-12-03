import { describe, expect, it } from "vitest";
import { DAY_END, insertEvent, reschedule, seedActivities } from "../lib/schedule";

describe("adaptive rescheduling", () => {
  it("shifts pending flexible blocks by the delay", () => {
    const res = reschedule(seedActivities(), 15 * 60, 30);
    const math = res.activities.find((a) => a.id === "a4");
    expect(math?.start).toBe(15 * 60 + 30);
  });
  it("never moves fixed or completed blocks", () => {
    const res = reschedule(seedActivities(), 7 * 60, 120);
    expect(res.activities.find((a) => a.id === "a2")?.start).toBe(8 * 60);
    expect(res.activities.find((a) => a.id === "a1")?.start).toBe(7 * 60);
  });
  it("keeps the day ending by 10 PM, deferring low priority work", () => {
    const res = reschedule(seedActivities(), 15 * 60, 150);
    const pending = res.activities.filter((a) => a.status === "pending");
    for (const a of pending) expect(a.start + a.duration).toBeLessThanOrEqual(DAY_END);
    expect(res.changes.some((c) => c.kind === "shortened" || c.kind === "deferred")).toBe(true);
    expect(res.activities.find((a) => a.id === "a6")?.status).toBe("pending");
  });
  it("re-flows around an inserted event", () => {
    const res = insertEvent(seedActivities(), {
      id: "ev", title: "Football", start: 16 * 60, duration: 60, priority: "high", category: "hobby", status: "pending", fixed: false,
    });
    const sci = res.activities.find((a) => a.id === "a6");
    expect(sci && sci.start >= 17 * 60).toBe(true);
  });
});
