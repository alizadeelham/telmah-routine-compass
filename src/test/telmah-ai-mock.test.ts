import { describe, expect, it } from "vitest";
import { analyzeProgress, dailyCoach, suggestGoal } from "@/lib/telmah-ai-mock";
import type { Habit } from "@/data/telmah-mock";

const habit: Habit = {
  id: "h",
  title: "مطالعه",
  category: "reading",
  frequencyLabel: "هر روز",
  completedToday: false,
  weeklyHistory: [],
  streakDays: 0,
};
describe("Optional mock assistants", () => {
  it("suggests a five-minute habit on three days, without touching the aspiration", () => {
    const result = suggestGoal({
      aspiration: "آرامش ذهنی بیشتر",
      category: "mindfulness",
      minutes: 5,
    });
    expect(result.title).toBe("آرامش ذهنی بیشتر");
    expect(result.scheduledDays).toEqual([0, 2, 4]);
    expect(result.habitTitle).toBe("۵ دقیقه توجه آرام به نفس‌ها");
  });
  it("compares four recorded activities to two in the previous seven days", () => {
    const activities = [
      "2026-12-03",
      "2026-12-04",
      "2026-12-05",
      "2026-12-06",
      "2026-11-28",
      "2026-11-29",
    ].map((date) => ({ id: date, date, habitId: "h", title: "مطالعه" }));
    const result = analyzeProgress({ habits: [habit], activities, today: "2026-12-06" });
    expect(result.currentCount).toBe(4);
    expect(result.previousCount).toBe(2);
    expect(result.activeDays).toBe(4);
    expect(result.habitPercent).toBe(57);
  });
  it("does not invent progress when there are no records", () => {
    const result = analyzeProgress({ habits: [habit], activities: [], today: "2026-12-06" });
    expect(result.currentCount).toBe(0);
    expect(result.previousCount).toBe(0);
    expect(result.habitPercent).toBe(0);
  });
  it("recognizes a scheduled break from actual records", () => {
    expect(
      dailyCoach({
        habits: [habit],
        activities: [{ id: "a", habitId: "h", date: "2026-11-29", title: "مطالعه" }],
        today: "2026-12-06",
      }).state,
    ).toBe("restart");
  });
  it("does not call free scheduled days a break", () => {
    expect(
      dailyCoach({
        habits: [{ ...habit, scheduledDays: [0] }],
        activities: [{ id: "a", habitId: "h", date: "2026-11-28", title: "مطالعه" }],
        today: "2026-12-06",
      }).state,
    ).toBe("consistent");
  });
});
