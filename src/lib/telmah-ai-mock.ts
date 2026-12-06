// Browser-safe demonstration service. No model, network calls or automatic writes.
import type { Habit, InterestId } from "@/data/telmah-mock";
import {
  habitPeriodStats,
  isHabitScheduled,
  recentDays,
  shiftDay,
  type ActivityRecord,
} from "@/lib/activity-progress";

export interface GoalSetterInput {
  aspiration: string;
  category: InterestId;
  minutes: number;
  alternative?: boolean;
}
export interface GoalSuggestion {
  title: string;
  habitTitle: string;
  category: InterestId;
  description: string;
  scheduledDays: number[];
}
export interface ProgressInput {
  habits: Habit[];
  activities: ActivityRecord[];
  today: string;
}
export interface ProgressInsight {
  currentCount: number;
  previousCount: number;
  activeDays: number;
  habitPercent: number;
  pattern: string;
  suggestion: string;
}
export type CoachReason = "time" | "energy" | "difficulty" | "priorities" | "other";
export interface CoachSuggestion {
  state: "new" | "restart" | "achievement" | "consistent";
  message: string;
}

const ACTIONS: Record<InterestId, string> = {
  mindfulness: "توجه آرام به نفس‌ها",
  reading: "مطالعه",
  fitness: "قدم‌زدن آرام",
  nutrition: "آماده‌کردن یک میان‌وعده ساده",
  "self-growth": "نوشتن درباره روزم",
  organization: "مرتب‌کردن یک گوشه کوچک",
};
export function suggestGoal(input: GoalSetterInput): GoalSuggestion {
  const minutes = input.alternative ? Math.max(1, Math.floor(input.minutes / 2)) : input.minutes;
  return {
    title: input.aspiration.trim(),
    category: input.category,
    habitTitle: `${new Intl.NumberFormat("fa-IR").format(minutes)} دقیقه ${ACTIONS[input.category]}`,
    description: input.alternative ? "در اولین فرصت مناسب روز" : "قبل از خواب، در زمان دلخواه من",
    scheduledDays: input.alternative ? [1, 4] : [0, 2, 4],
  };
}
export function analyzeProgress(input: ProgressInput): ProgressInsight {
  const current = habitPeriodStats(input.activities, recentDays(input.today), input.habits);
  const previous = habitPeriodStats(
    input.activities,
    recentDays(shiftDay(input.today, -7)),
    input.habits,
  );
  return {
    currentCount: current.count,
    previousCount: previous.count,
    activeDays: current.activeDays,
    habitPercent: current.habitPercent,
    pattern:
      current.activeDays > 1
        ? "ثبت‌هایت در چند روز پخش شده‌اند؛ قدم‌های کوچک می‌توانند به ادامه مسیر کمک کنند."
        : "هنوز برای شناخت الگوی برنامه‌ات داده کافی نداریم.",
    suggestion:
      current.count > 0
        ? "هفته بعد همین برنامه را امتحان کن و فعلاً عادت تازه‌ای اضافه نکن."
        : "برای هفته بعد فقط یک عادت کوچک و قابل انجام انتخاب کن.",
  };
}
export function dailyCoach(input: ProgressInput): CoachSuggestion {
  const active = input.habits.filter((h) => !h.paused && !h.deletedOn);
  const records = input.activities.filter(
    (a) => a.habitId && active.some((h) => h.id === a.habitId),
  );
  if (!records.length)
    return {
      state: "new",
      message: active[0]
        ? `از یک قدم کوتاه برای «${active[0].title}» شروع کن؛ هر وقت آماده بودی.`
        : "یک عادت یک‌دقیقه‌ای برای خودت انتخاب کن؛ همین برای شروع کافی است.",
    };
  const recent = records.filter((a) => recentDays(input.today, 3).includes(a.date));
  const missed = active.some(
    (h) =>
      recentDays(shiftDay(input.today, -1), 3).filter(
        (d) => isHabitScheduled(h, d) && !records.some((a) => a.habitId === h.id && a.date === d),
      ).length >= 2,
  );
  if (missed && !recent.length)
    return {
      state: "restart",
      message:
        "چند روزه فرصت نکردی به عادت‌ها برسی. اشکالی نداره؛ امروز می‌تونی با یک قدم کوچک‌تر برگردی.",
    };
  if (records.some((a) => a.date === input.today))
    return {
      state: "achievement",
      message:
        "امروز برای خودت وقت گذاشتی و فعالیتت ثبت شده؛ اگر دوست داشتی همین‌جا مکث کن و از قدمت لذت ببر.",
    };
  return {
    state: "consistent",
    message: "در روزهای اخیر فعالیت ثبت کردی؛ امروز هم همان برنامه آشنا را با ریتم خودت ادامه بده.",
  };
}
export function coachForReason(reason: CoachReason, note = ""): string {
  const responses: Record<CoachReason, string> = {
    time: "می‌تونی زمان این عادت را به دو دقیقه کاهش بدهی و به یک کار روزمره وصلش کنی.",
    energy: "اگر دوست داشتی فقط یک دقیقه شروع کن؛ استراحت و توقف هم انتخاب‌های قابل احترام‌اند.",
    difficulty:
      "می‌تونی فعلاً فقط دو روز در هفته برای این عادت در نظر بگیری و بعد دوباره بررسی کنی.",
    priorities:
      "اگر این عادت دیگر با اولویت‌هایت هماهنگ نیست، می‌تونی متوقفش کنی یا برنامه‌اش را تغییر بدهی.",
    other: note.trim()
      ? "ممنون که نوشتی. این پاسخ نمونه دلیل تو را تحلیل نمی‌کند؛ می‌تونی زمان یا تعداد روزها را با شرایطت هماهنگ کنی."
      : "می‌تونی از یک قدم کوچک‌تر شروع کنی یا فعلاً مکث کنی؛ تصمیم با توست.",
  };
  return responses[reason];
}
