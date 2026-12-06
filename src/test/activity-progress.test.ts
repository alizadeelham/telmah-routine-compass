import { describe, expect, it } from "vitest";
import {
  achievementDraft,
  goalStats,
  habitPeriodStats,
  isHabitScheduled,
  periodStats,
  persianMonthDays,
  recentDays,
  seedLegacyActivities,
  shouldSuggestShare,
  syncHabits,
  type ActivityRecord,
} from "@/lib/activity-progress";
import type { Goal, Habit, Milestone } from "@/data/telmah-mock";

const habit: Habit = {
  id: "reading",
  title: "مطالعه",
  category: "reading",
  frequencyLabel: "هر روز",
  completedToday: false,
  weeklyHistory: [false, false, false, false, false, false, false],
  streakDays: 0,
};
const goal: Goal = {
  id: "book",
  title: "کتاب",
  category: "reading",
  progress: 90,
  activityTarget: 4,
  linkedHabitIds: [habit.id],
  targetLabel: "این ماه",
  isPrivate: false,
};
const step: Milestone = {
  id: "chapter",
  goalId: goal.id,
  title: "فصل اول",
  subtitle: "",
  dateLabel: "",
  completed: false,
};
const activities: ActivityRecord[] = [
  { id: "1", date: "2026-12-06", title: "مطالعه", habitId: habit.id },
  { id: "2", date: "2026-12-05", title: "یادداشت", goalId: goal.id },
  { id: "3", date: "2026-12-04", title: "ورزش", habitId: "other" },
];

describe("Real activity-based progress", () => {
  it("ignores manually assigned percentages when there is no activity", () => {
    expect(goalStats(goal, [habit], [], []).progress).toBe(0);
  });
  it("counts only activities for the goal and its linked habits", () => {
    expect(goalStats(goal, [habit], activities, []).progress).toBe(50);
    expect(goalStats(goal, [habit], activities, []).count).toBe(2);
  });
  it("counts a reached milestone, not a planned milestone", () => {
    expect(goalStats(goal, [habit], activities, [step]).progress).toBe(40);
    expect(goalStats(goal, [habit], activities, [{ ...step, completed: true }]).progress).toBe(60);
  });
  it("does not exceed 100 percent after the activity target", () => {
    expect(goalStats({ ...goal, activityTarget: 1 }, [habit], activities, []).progress).toBe(100);
  });
  it("does not credit activities before a new goal started", () => {
    expect(goalStats({ ...goal, createdOn: "2026-12-06" }, [habit], activities, []).count).toBe(1);
  });
  it("unrelated habits never advance a goal", () => {
    expect(
      goalStats(
        { ...goal, linkedHabitIds: [] },
        [habit],
        [activities[0]].filter((a): a is ActivityRecord => Boolean(a)),
        [],
      ).progress,
    ).toBe(0);
  });
});

describe("Activity-driven reports", () => {
  it("schedules only selected weekdays, with Saturday as day zero", () => {
    const scheduled = { ...habit, scheduledDays: [0, 2] };
    expect(isHabitScheduled(scheduled, "2026-12-05")).toBe(true);
    expect(isHabitScheduled(scheduled, "2026-12-06")).toBe(false);
    expect(isHabitScheduled(scheduled, "2026-12-07")).toBe(true);
  });
  it("does not count unscheduled days as failures in weekly consistency", () => {
    const scheduled = { ...habit, scheduledDays: [0, 2] };
    const records = [{ id: "sat", date: "2026-12-05", title: "مطالعه", habitId: habit.id }];
    expect(habitPeriodStats(records, ["2026-12-05", "2026-12-06"], [scheduled]).habitPercent).toBe(
      100,
    );
  });
  it("keeps historical schedule eligibility when a habit is paused", () => {
    const paused = {
      ...habit,
      paused: true,
      scheduleHistory: [{ effectiveOn: "2026-12-06", days: [0, 1, 2, 3, 4, 5, 6], paused: true }],
    };
    expect(isHabitScheduled(paused, "2026-12-05")).toBe(true);
    expect(isHabitScheduled(paused, "2026-12-06")).toBe(false);
    expect(
      habitPeriodStats(
        [{ id: "past", date: "2026-12-05", title: "مطالعه", habitId: habit.id }],
        ["2026-12-05", "2026-12-06"],
        [paused],
      ).habitPercent,
    ).toBe(100);
  });
  it("planned rest days do not break a scheduled habit streak", () => {
    const records = [
      { id: "sat", date: "2026-12-05", title: "مطالعه", habitId: habit.id },
      { id: "mon", date: "2026-12-07", title: "مطالعه", habitId: habit.id },
    ];
    expect(
      syncHabits(
        [{ ...habit, scheduledDays: [0, 2], createdOn: "2026-12-05" }],
        records,
        "2026-12-07",
      )[0]?.streakDays,
    ).toBe(2);
  });
  it("weekly reports exclude activities outside the last seven days", () => {
    const records = [...activities, { id: "old", date: "2026-11-01", title: "قدیمی" }];
    expect(periodStats(records, recentDays("2026-12-06"), 1)).toEqual({
      count: 3,
      activeDays: 3,
      habitPercent: 29,
    });
  });
  it("month reports use the actual Persian month, including all 30 days of Azar", () => {
    const days = persianMonthDays("2026-12-06");
    expect(days).toHaveLength(30);
    expect(days[0]?.date).toBe("2026-11-22");
    expect(days.at(-1)?.date).toBe("2026-12-21");
    const records = [...activities, { id: "old", date: "2026-11-21", title: "قدیمی" }];
    expect(
      periodStats(
        records,
        days.map((d) => d.date),
        1,
      ).count,
    ).toBe(3);
  });
  it("returns genuine zero rather than fabricated graph values", () => {
    expect(periodStats([], recentDays("2026-12-06"), 1).habitPercent).toBe(0);
  });
  it("synchronizes today, weekly history and streak from dated records", () => {
    const records = [
      ...activities,
      { id: "prev", date: "2026-12-05", title: "مطالعه", habitId: habit.id },
    ];
    const synced = syncHabits([habit], records, "2026-12-06")[0];
    expect(synced?.completedToday).toBe(true);
    expect(synced?.streakDays).toBe(2);
    expect(synced?.weeklyHistory.at(-1)).toBe(true);
    expect(syncHabits([habit], records, "2026-12-07")[0]?.completedToday).toBe(false);
  });
  it("preserves previous habits without inventing extra completions", () => {
    const old = {
      ...habit,
      completedToday: true,
      weeklyHistory: [false, true, false, false, false, false, false],
    };
    expect(seedLegacyActivities([old], "2026-12-06")).toHaveLength(2);
  });
});

describe("Optional achievement sharing", () => {
  it("offers a suggestion after three successes or a reached milestone", () => {
    expect(shouldSuggestShare(2)).toBe(false);
    expect(shouldSuggestShare(3)).toBe(true);
    expect(shouldSuggestShare(0, true)).toBe(true);
  });
  it("never includes private goal or milestone details in a draft", () => {
    const privateGoal = { ...goal, title: "private-goal-unique", isPrivate: true };
    const privateStep = { ...step, title: "private-step-unique", completed: true };
    const draft = achievementDraft(privateGoal, privateStep);
    expect(draft).not.toContain(privateGoal.title);
    expect(draft).not.toContain(privateStep.title);
  });
});
