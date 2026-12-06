import type { Goal, Habit, Milestone } from "@/data/telmah-mock";

export interface ActivityRecord {
  id: string;
  date: string;
  title: string;
  habitId?: string;
  goalId?: string;
  challengeId?: string;
  legacy?: boolean;
}

export function todayKey(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function shiftDay(key: string, days: number): string {
  const date = new Date(`${key}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function recentDays(key: string, count = 7): string[] {
  return Array.from({ length: count }, (_, index) => shiftDay(key, index - count + 1));
}

export function seedLegacyActivities(habits: Habit[], key: string): ActivityRecord[] {
  return habits.flatMap((habit) =>
    recentDays(key).flatMap((date, index) => {
      const done = index === 6 ? habit.completedToday : habit.weeklyHistory[index];
      return done
        ? [
            {
              id: `habit-${habit.id}-${date}`,
              date,
              title: habit.title,
              habitId: habit.id,
              legacy: true,
            },
          ]
        : [];
    }),
  );
}

export function syncHabits(habits: Habit[], activities: ActivityRecord[], key: string): Habit[] {
  return habits.map((habit) => {
    const dates = new Set(activities.filter((a) => a.habitId === habit.id).map((a) => a.date));
    let cursor = dates.has(key) ? key : shiftDay(key, -1);
    let streakDays = 0;
    let remaining = 3660;
    while (remaining > 0 && (!habit.createdOn || cursor >= habit.createdOn)) {
      remaining -= 1;
      if (isHabitScheduled(habit, cursor)) {
        if (!dates.has(cursor)) break;
        streakDays += 1;
      }
      cursor = shiftDay(cursor, -1);
    }
    return {
      ...habit,
      completedToday: dates.has(key),
      weeklyHistory: recentDays(key).map((date) => dates.has(date)),
      streakDays,
    };
  });
}

export const ALL_WEEK_DAYS = [0, 1, 2, 3, 4, 5, 6];

export function isHabitScheduled(habit: Habit, date: string): boolean {
  if (habit.createdOn && date < habit.createdOn) return false;
  const versions = habit.scheduleHistory?.filter((s) => s.effectiveOn <= date);
  const version = versions?.at(-1);
  const days =
    version?.days ??
    (habit.scheduleHistory?.length ? ALL_WEEK_DAYS : (habit.scheduledDays ?? ALL_WEEK_DAYS));
  const paused =
    version?.paused ?? (habit.scheduleHistory?.length ? false : (habit.paused ?? false));
  const weekday = (new Date(`${date}T12:00:00Z`).getUTCDay() + 1) % 7;
  return !paused && days.includes(weekday);
}

export function habitPeriodStats(activities: ActivityRecord[], days: string[], habits: Habit[]) {
  const stats = periodStats(activities, days, habits.length);
  const slots = days.reduce(
    (sum, date) => sum + habits.filter((h) => isHabitScheduled(h, date)).length,
    0,
  );
  const done = activities.filter(
    (a) =>
      days.includes(a.date) &&
      a.habitId &&
      habits.some((h) => h.id === a.habitId && isHabitScheduled(h, a.date)),
  ).length;
  return { ...stats, habitPercent: slots ? Math.min(100, Math.round((done / slots) * 100)) : 0 };
}

export function linkedHabits(goal: Goal, habits: Habit[]): string[] {
  return goal.linkedHabitIds ?? habits.filter((h) => h.category === goal.category).map((h) => h.id);
}

export function goalStats(
  goal: Goal,
  habits: Habit[],
  activities: ActivityRecord[],
  milestones: Milestone[],
) {
  const ids = linkedHabits(goal, habits);
  const count = activities.filter(
    (a) =>
      (!goal.createdOn || a.date >= goal.createdOn) &&
      (a.goalId === goal.id || (a.habitId && ids.includes(a.habitId))),
  ).length;
  const target = Math.max(1, goal.activityTarget ?? 20);
  const steps = milestones.filter((m) => m.goalId === goal.id);
  const done = steps.filter((m) => m.completed !== false).length;
  const progress = Math.round(((Math.min(count, target) + done) / (target + steps.length)) * 100);
  return { count, target, steps, done, progress };
}

export function periodStats(activities: ActivityRecord[], days: string[], habitCount: number) {
  const selected = activities.filter((a) => days.includes(a.date));
  const habitDone = selected.filter((a) => a.habitId).length;
  const slots = habitCount * days.length;
  return {
    count: selected.length,
    activeDays: new Set(selected.map((a) => a.date)).size,
    habitPercent: slots ? Math.round((habitDone / slots) * 100) : 0,
  };
}

export function persianMonthDays(key: string): { date: string; day: number }[] {
  const formatter = new Intl.DateTimeFormat("en-US-u-ca-persian", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    timeZone: "UTC",
  });
  const parts = (date: string) => formatter.formatToParts(new Date(`${date}T12:00:00Z`));
  const number = (date: string, type: string) =>
    Number(parts(date).find((p) => p.type === type)?.value ?? 0);
  const first = shiftDay(key, 1 - number(key, "day"));
  const month = number(key, "month");
  return Array.from({ length: 31 }, (_, i) => ({ date: shiftDay(first, i), day: i + 1 })).filter(
    (d) => number(d.date, "month") === month,
  );
}

export function achievementDraft(goal?: Goal, milestone?: Milestone): string {
  if (goal?.isPrivate)
    return "امروز یک قدم کوچک در مسیر رشد شخصی‌ام برداشتم و از ادامه دادن خوشحالم.";
  return milestone
    ? `امروز به یک نقطه عطف رسیدم: ${milestone.title}. قدم‌های کوچک هم ارزش جشن گرفتن دارند.`
    : "چند فعالیت موفق در مسیرم ثبت کردم. خوشحالم که با قدم‌های کوچک ادامه می‌دهم.";
}

export function shouldSuggestShare(successCount: number, milestoneReached = false): boolean {
  return milestoneReached || (successCount > 0 && successCount % 3 === 0);
}
