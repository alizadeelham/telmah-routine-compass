import { useState } from "react";
import {
  BookOpen,
  CalendarDays,
  Droplets,
  Flame,
  Leaf,
  ListChecks,
  Sprout,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Habit, InterestId } from "@/data/telmah-mock";
import {
  habitPeriodStats,
  persianMonthDays,
  recentDays,
  type ActivityRecord,
} from "@/lib/activity-progress";
import { formatJalaliDate, formatJalaliMonthYear, toPersianDigits } from "@/lib/persian";

const HABIT_ICONS: Record<InterestId, LucideIcon> = {
  mindfulness: Leaf,
  fitness: Flame,
  nutrition: Droplets,
  reading: BookOpen,
  "self-growth": Sprout,
  organization: ListChecks,
};
const PERIODS = [
  { id: "today", label: "امروز" },
  { id: "week", label: "هفتگی" },
  { id: "month", label: "ماهانه" },
] as const;

function ProgressRing({
  value,
  label,
  icon: Icon,
  gold = false,
}: {
  value: number;
  label: string;
  icon: LucideIcon;
  gold?: boolean;
}) {
  return (
    <div
      className="relative size-28 shrink-0"
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <svg viewBox="0 0 112 112" className="size-full -rotate-90" aria-hidden="true">
        <circle
          cx="56"
          cy="56"
          r="47"
          fill="none"
          strokeWidth="8"
          className={gold ? "stroke-gold-soft" : "stroke-sage-light"}
        />
        <circle
          cx="56"
          cy="56"
          r="47"
          fill="none"
          strokeWidth="8"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray={`${value} 100`}
          className={gold ? "stroke-gold" : "stroke-primary"}
          opacity={value ? 1 : 0}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5">
        <Icon
          className={`size-6 ${gold ? "text-gold" : "text-primary"}`}
          strokeWidth={1.6}
          aria-hidden="true"
        />
        <strong className="text-base tabular-nums">{toPersianDigits(value)}٪</strong>
      </div>
    </div>
  );
}

export function ProgressReports({
  habits,
  activities,
  today,
}: {
  habits: Habit[];
  activities: ActivityRecord[];
  today: string;
}) {
  const [period, setPeriod] = useState<"today" | "week" | "month">("week");
  const weekDays = recentDays(today);
  const calendar = persianMonthDays(today);
  const days =
    period === "today"
      ? [today]
      : period === "week"
        ? weekDays
        : calendar.filter((day) => day.date <= today).map((day) => day.date);
  const stats = habitPeriodStats(activities, days, habits);
  const date = new Date(`${today}T12:00:00Z`);
  const periodLabel =
    period === "today"
      ? formatJalaliDate(date)
      : period === "week"
        ? "۷ روز اخیر"
        : formatJalaliMonthYear(date);
  const visibleHabits = habits.filter((habit) => !habit.deletedOn);
  return (
    <section aria-label="گزارش‌های پیشرفت" className="space-y-5 border-t border-border pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <Sprout className="size-5 text-primary" />
          گزارش پیشرفت من
        </h2>
        <div className="flex gap-1 rounded-lg bg-muted p-1" role="group" aria-label="بازه گزارش">
          {PERIODS.map((item) => (
            <Button
              key={item.id}
              variant={period === item.id ? "secondary" : "ghost"}
              size="sm"
              className="h-8 px-3 text-xs"
              aria-pressed={period === item.id}
              onClick={() => setPeriod(item.id)}
            >
              {item.label}
            </Button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-5 bg-sage-light/35 px-4 py-5 sm:gap-7 sm:px-6">
        <ProgressRing value={stats.habitPercent} label="همراهی با عادت‌ها" icon={Sprout} />
        <div className="min-w-0 flex-1 space-y-2">
          <p className="text-xs text-muted-foreground">{periodLabel}</p>
          <h3 className="text-base font-bold">
            {period === "today"
              ? "قدم‌های امروز"
              : period === "week"
                ? "همراهی این هفته"
                : "رشد این ماه"}
          </h3>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs leading-6 text-muted-foreground">
            <span>
              <strong className="text-foreground">{toPersianDigits(stats.count)}</strong> فعالیت
              موفق
            </span>
            <span>
              <strong className="text-foreground">{toPersianDigits(stats.activeDays)}</strong> روز
              فعال
            </span>
          </div>
          <p className="text-xs text-muted-foreground">همراهی با عادت‌های برنامه‌ریزی‌شده</p>
        </div>
      </div>
      {visibleHabits.length ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {visibleHabits.map((habit, index) => {
            const habitStats = habitPeriodStats(
              activities.filter((activity) => activity.habitId === habit.id),
              days,
              [habit],
            );
            return (
              <article
                key={habit.id}
                className={`flex min-w-0 flex-col items-center gap-3 rounded-lg border border-border px-3 py-5 text-center ${index % 3 === 1 ? "bg-sage-light/30" : index % 3 === 2 ? "bg-gold-soft/35" : "bg-card"}`}
              >
                <ProgressRing
                  value={habitStats.habitPercent}
                  label={`گزارش ${habit.title}`}
                  icon={HABIT_ICONS[habit.category]}
                  gold={index % 3 === 2}
                />
                <div className="w-full space-y-1">
                  <h3 className="break-words text-sm font-semibold leading-6">{habit.title}</h3>
                  <p className="text-xs leading-5 text-muted-foreground">
                    {toPersianDigits(habitStats.count)} بار انجام‌شده
                    {habit.paused ? " · متوقف" : ""}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="py-4 text-sm text-muted-foreground">
          با ثبت اولین فعالیت، گزارش مسیرت شکل می‌گیرد.
        </p>
      )}
      <details className="border-b border-border pb-4">
        <summary className="cursor-pointer text-xs font-semibold">جزئیات گزارش هفتگی</summary>
        <div className="mt-5 flex items-end gap-2">
          {weekDays.map((day) => {
            const daily = habitPeriodStats(activities, [day], habits);
            const dayDate = new Date(`${day}T12:00:00Z`);
            const label = new Intl.DateTimeFormat("fa-IR", {
              weekday: "short",
              timeZone: "UTC",
            }).format(dayDate);
            return (
              <div
                key={day}
                className="flex min-w-0 flex-1 flex-col items-center gap-2"
                title={`${formatJalaliDate(dayDate)}، ${toPersianDigits(daily.count)} فعالیت`}
              >
                <span className="text-[11px] text-primary">
                  {toPersianDigits(daily.habitPercent)}٪
                </span>
                <div className="flex h-20 w-full items-end overflow-hidden rounded-lg bg-sage-light/40">
                  <div
                    className="w-full rounded-t-lg bg-primary/80"
                    style={{ height: `${daily.habitPercent}%` }}
                  />
                </div>
                <span className="text-[10px] text-muted-foreground">{label}</span>
              </div>
            );
          })}
        </div>
      </details>
      <details className="border-b border-border pb-4">
        <summary className="cursor-pointer text-xs font-semibold">جزئیات گزارش ماهانه</summary>
        <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <CalendarDays className="size-4 text-gold" />
          {formatJalaliMonthYear(date)}
        </p>
        <div className="mt-3 space-y-4">
          {Array.from({ length: Math.ceil(calendar.length / 7) }, (_, index) => {
            const dates = calendar
              .slice(index * 7, index * 7 + 7)
              .filter((day) => day.date <= today)
              .map((day) => day.date);
            const week = habitPeriodStats(activities, dates, habits);
            return (
              <div key={index}>
                <div className="mb-2 flex flex-wrap justify-between gap-1 text-xs">
                  <span className="text-muted-foreground">
                    روزهای {toPersianDigits(index * 7 + 1)} تا{" "}
                    {toPersianDigits(Math.min((index + 1) * 7, calendar.length))}
                  </span>
                  <span>
                    {dates.length
                      ? `${toPersianDigits(week.count)} فعالیت · ${toPersianDigits(week.habitPercent)}٪`
                      : "هنوز نرسیده"}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-gold-soft">
                  <div
                    className="h-full rounded-full bg-gold"
                    style={{ width: `${week.habitPercent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </details>
    </section>
  );
}
