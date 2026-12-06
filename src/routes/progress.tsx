import { createFileRoute } from "@tanstack/react-router";
import { Award, CalendarDays, Check, Plus, Target } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { HabitEditor } from "@/components/HabitEditor";
import { GoalCard } from "@/components/GoalCard";
import { AIGoalSetter } from "@/components/AIGoalSetter";
import { AIProgressAnalyst } from "@/components/AIProgressAnalyst";
import { HabitDetails } from "@/components/HabitDetails";
import { Button } from "@/components/ui/button";
import { INTEREST_OPTIONS, type InterestId } from "@/data/telmah-mock";
import {
  habitPeriodStats,
  isHabitScheduled,
  persianMonthDays,
  recentDays,
} from "@/lib/activity-progress";
import {
  formatJalaliDate,
  formatJalaliMonthYear,
  PERSIAN_WEEKDAYS_SHORT,
  PERSIAN_WEEKDAYS,
  toPersianDigits,
} from "@/lib/persian";
import { useTelmah } from "@/lib/telmah-store";

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "مسیر من | تلماه" },
      {
        name: "description",
        content: "اهداف شخصی، عادت‌های من، تقویم فعالیت‌ها و گزارش رشد در تلماه.",
      },
      { property: "og:title", content: "مسیر من | تلماه" },
      { property: "og:description", content: "ثبت و مشاهده رشد شخصی بدون قضاوت و مقایسه." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProgressPage,
});

function ProgressPage() {
  const {
    habits,
    goals,
    milestones,
    activities,
    today,
    toggleHabitToday,
    pauseHabit,
    addGoal,
    acceptGoalSuggestion,
  } = useTelmah();
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [goalTitle, setGoalTitle] = useState("");
  const [goalTarget, setGoalTarget] = useState("تا پایان ماه");
  const [goalCat, setGoalCat] = useState<InterestId>("self-growth");
  const [goalPrivate, setGoalPrivate] = useState(true);
  const [goalHabitIds, setGoalHabitIds] = useState<string[]>([]);
  const createGoal = (e: FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    addGoal(goalTitle, goalCat, goalTarget, goalPrivate, goalHabitIds);
    setGoalTitle("");
    setGoalPrivate(true);
    setGoalHabitIds([]);
    setShowGoalForm(false);
    toast.success("هدف جدید ثبت شد.");
  };
  const days = recentDays(today);
  const weekly = habitPeriodStats(activities, days, habits);
  const calendar = persianMonthDays(today);
  const monthDays = calendar.filter((d) => d.date <= today).map((d) => d.date);
  const monthly = habitPeriodStats(activities, monthDays, habits);
  const firstDate = calendar[0]?.date;
  const calendarOffset = firstDate ? (new Date(`${firstDate}T12:00:00Z`).getUTCDay() + 1) % 7 : 0;
  const weeks = Array.from({ length: Math.ceil(calendar.length / 7) }, (_, index) => {
    const dates = calendar
      .slice(index * 7, index * 7 + 7)
      .filter((d) => d.date <= today)
      .map((d) => d.date);
    return { index, dates, ...habitPeriodStats(activities, dates, habits) };
  });
  return (
    <AppShell title="مسیر من" subtitle="هر قدم کوچک، بخشی از مسیر رشد توست">
      <div className="space-y-7">
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Target className="size-4 text-primary" />
              اهداف من
            </h2>
            <Button variant="secondary" size="sm" onClick={() => setShowGoalForm((v) => !v)}>
              <Plus />
              هدف جدید
            </Button>
          </div>
          <AIGoalSetter
            onAccept={(plan) => {
              acceptGoalSuggestion(plan);
              toast.success("هدف خصوصی و عادت پیشنهادی به مسیرت اضافه شدند.");
            }}
          />
          {showGoalForm && (
            <form onSubmit={createGoal} className="telmah-card space-y-4 p-4">
              <label className="block space-y-2 text-sm">
                <span>عنوان هدف</span>
                <input
                  className="telmah-input"
                  required
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  placeholder="مثلاً مطالعه ۲ کتاب در ماه"
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="space-y-2 text-xs">
                  <span>حوزه هدف</span>
                  <select
                    className="telmah-input"
                    value={goalCat}
                    onChange={(e) => setGoalCat(e.target.value as InterestId)}
                  >
                    {INTEREST_OPTIONS.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-2 text-xs">
                  <span>بازه زمانی</span>
                  <input
                    className="telmah-input"
                    value={goalTarget}
                    onChange={(e) => setGoalTarget(e.target.value)}
                  />
                </label>
              </div>
              <fieldset className="flex flex-wrap gap-3">
                <legend className="mb-2 text-xs font-semibold">عادت‌های مرتبط</legend>
                {habits
                  .filter((h) => !h.deletedOn)
                  .map((h) => (
                    <label key={h.id} className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        className="accent-primary"
                        checked={goalHabitIds.includes(h.id)}
                        onChange={(e) =>
                          setGoalHabitIds((prev) =>
                            e.target.checked ? [...prev, h.id] : prev.filter((id) => id !== h.id),
                          )
                        }
                      />
                      {h.title}
                    </label>
                  ))}
              </fieldset>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    className="accent-primary"
                    checked={goalPrivate}
                    onChange={(e) => setGoalPrivate(e.target.checked)}
                  />
                  هدف خصوصی (فقط برای خودم)
                </label>
                <Button type="submit" size="sm">
                  ثبت هدف
                </Button>
              </div>
            </form>
          )}
          {goals.filter((g) => !g.deletedOn).length === 0 && (
            <p className="py-4 text-sm text-muted-foreground">
              مسیرت از یک هدف کوچک شروع می‌شود؛ هدف اولت را بساز.
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {goals
              .filter((g) => !g.deletedOn)
              .map((goal) => (
                <GoalCard key={goal.id} goal={goal} />
              ))}
          </div>
        </section>
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">عادت‌های من</h2>
            <HabitEditor />
          </div>
          {habits.filter((h) => !h.deletedOn).length === 0 && (
            <p className="py-4 text-sm text-muted-foreground">
              یک عادت کوچک و قابل انجام به مسیرت اضافه کن.
            </p>
          )}
          <div className="space-y-2.5">
            {habits
              .filter((h) => !h.deletedOn)
              .map((habit) => (
                <div
                  key={habit.id}
                  className="telmah-card flex flex-wrap items-center justify-between gap-3 p-4"
                >
                  <Button
                    variant="ghost"
                    className="h-auto min-w-0 justify-start whitespace-normal p-0 text-right hover:bg-transparent"
                    aria-pressed={habit.completedToday}
                    disabled={!isHabitScheduled(habit, today) && !habit.completedToday}
                    onClick={() => {
                      toggleHabitToday(habit.id);
                      if (!habit.completedToday)
                        toast.success(
                          `«${habit.title}» ثبت شد؛ نتیجه‌اش در گزارش مسیر دیده می‌شود.`,
                        );
                    }}
                  >
                    <span
                      className={`flex size-7 shrink-0 items-center justify-center rounded-full border ${habit.completedToday ? "border-primary bg-primary text-primary-foreground" : "border-sage"}`}
                    >
                      {habit.completedToday && <Check />}
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">{habit.title}</span>
                      <span className="block text-xs leading-6 text-muted-foreground">
                        {habit.completedToday
                          ? "امروز با موفقیت انجام شد"
                          : habit.paused
                            ? "متوقف‌شده؛ سوابق قبلی محفوظ‌اند"
                            : isHabitScheduled(habit, today)
                              ? "هر وقت آماده بودی — بدون عجله"
                              : "امروز در برنامه نیست"}
                      </span>
                      {habit.description && (
                        <span className="block text-xs leading-6 text-muted-foreground">
                          {habit.description}
                        </span>
                      )}
                      {habit.scheduledDays && (
                        <span className="block text-[11px] leading-6 text-muted-foreground">
                          {habit.scheduledDays.length === 7
                            ? "هر روز"
                            : habit.scheduledDays
                                .map((day) => PERSIAN_WEEKDAYS[day])
                                .filter(Boolean)
                                .join("، ")}
                        </span>
                      )}
                    </span>
                  </Button>
                  <div className="flex items-center gap-1.5">
                    <HabitDetails habit={habit} />
                    <HabitEditor habit={habit} />
                    <Button variant="ghost" size="sm" onClick={() => pauseHabit(habit.id)}>
                      {habit.paused ? "ادامه عادت" : "توقف"}
                    </Button>
                  </div>
                  <div className="flex gap-1.5">
                    {habit.weeklyHistory.map((done, index) => {
                      const date = days[index];
                      const label = date
                        ? new Intl.DateTimeFormat("fa-IR", {
                            weekday: "short",
                            timeZone: "UTC",
                          }).format(new Date(`${date}T12:00:00Z`))
                        : "";
                      return (
                        <span
                          key={index}
                          title={date ? formatJalaliDate(new Date(`${date}T12:00:00Z`)) : ""}
                          className={`flex size-7 items-center justify-center rounded-lg text-[10px] ${done ? "bg-primary text-primary-foreground" : "bg-cream text-muted-foreground"}`}
                        >
                          {label.slice(0, 1)}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
          </div>
        </section>
        <AIProgressAnalyst />
        <div className="grid gap-6 md:grid-cols-2">
          <section className="py-2">
            <h2 className="text-sm font-bold">گزارش پیشرفت هفتگی</h2>
            <p className="mt-1 text-xs leading-6 text-muted-foreground">
              ۷ روز اخیر · {toPersianDigits(weekly.count)} فعالیت موفق ·{" "}
              {toPersianDigits(weekly.activeDays)} روز فعال
            </p>
            <p className="text-xs leading-6 text-muted-foreground">
              همراهی با عادت‌ها: {toPersianDigits(weekly.habitPercent)}٪
            </p>
            <div className="mt-4 flex h-40 items-end gap-2">
              {days.map((date) => {
                const stats = habitPeriodStats(activities, [date], habits);
                const label = new Intl.DateTimeFormat("fa-IR", {
                  weekday: "short",
                  timeZone: "UTC",
                }).format(new Date(`${date}T12:00:00Z`));
                return (
                  <div
                    key={date}
                    className="flex min-w-0 flex-1 flex-col items-center gap-2"
                    title={`${formatJalaliDate(new Date(`${date}T12:00:00Z`))}، ${toPersianDigits(stats.count)} فعالیت`}
                  >
                    <span className="text-[11px] text-primary">
                      {toPersianDigits(stats.habitPercent)}٪
                    </span>
                    <div className="flex h-24 w-full items-end overflow-hidden rounded-lg bg-cream">
                      <div
                        className="w-full rounded-t-lg bg-primary/80"
                        style={{ height: `${stats.habitPercent}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-muted-foreground">{label.slice(0, 2)}</span>
                  </div>
                );
              })}
            </div>
          </section>
          <details className="py-2">
            <summary className="cursor-pointer text-sm font-semibold">جزئیات گزارش ماهانه</summary>
            <div className="flex justify-between">
              <div>
                <h2 className="text-sm font-bold">گزارش ماهانه</h2>
                <p className="mt-1 text-xs leading-6 text-muted-foreground">
                  {formatJalaliMonthYear()} · {toPersianDigits(monthly.count)} فعالیت موفق
                </p>
              </div>
              <CalendarDays className="size-4 text-gold" />
            </div>
            <div className="mt-4 space-y-3">
              {weeks.map((week) => (
                <div key={week.index}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-muted-foreground">
                      روزهای {toPersianDigits(week.index * 7 + 1)} تا{" "}
                      {toPersianDigits(Math.min((week.index + 1) * 7, calendar.length))}
                    </span>
                    <span>
                      {week.dates.length
                        ? `${toPersianDigits(week.count)} فعالیت · ${toPersianDigits(week.habitPercent)}٪`
                        : "هنوز نرسیده"}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-cream">
                    <div
                      className="h-full rounded-full bg-gold"
                      style={{ width: `${week.habitPercent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </details>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <section className="py-2">
            <h2 className="text-sm font-bold">تقویم فعالیت‌های {formatJalaliMonthYear()}</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {toPersianDigits(monthly.activeDays)} روز فعال در این ماه
            </p>
            <div className="mt-4 grid grid-cols-7 gap-2">
              {PERSIAN_WEEKDAYS_SHORT.map((day, index) => (
                <span key={index} className="text-center text-xs text-muted-foreground">
                  {day}
                </span>
              ))}
              {Array.from({ length: calendarOffset }, (_, index) => (
                <span key={`blank-${index}`} />
              ))}
              {calendar.map(({ date, day }) => {
                const count = activities.filter((a) => a.date === date).length;
                return (
                  <div
                    key={date}
                    title={`${toPersianDigits(count)} فعالیت`}
                    className={`flex h-9 items-center justify-center rounded-lg text-xs ${count > 1 ? "bg-primary/85 text-primary-foreground" : count ? "bg-sage-light" : "bg-cream text-muted-foreground"} ${date === today ? "ring-1 ring-primary ring-offset-2 ring-offset-background" : ""}`}
                  >
                    {toPersianDigits(day)}
                  </div>
                );
              })}
            </div>
          </section>
          <section className="py-2">
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <Award className="size-4 text-gold" />
              دستاوردها و نقاط عطف
            </h2>
            <div className="mt-4 space-y-3">
              {milestones.map((milestone) => (
                <div
                  key={milestone.id}
                  className="flex items-start justify-between gap-3 border-b border-border pb-3"
                >
                  <div>
                    <p className="text-sm font-semibold">{milestone.title}</p>
                    <p className="mt-1 text-xs leading-6 text-muted-foreground">
                      {milestone.subtitle}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-1 text-[10px] ${milestone.completed !== false ? "bg-gold-soft" : "bg-muted text-muted-foreground"}`}
                  >
                    {milestone.dateLabel}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
        <details className="border-t border-border pt-4">
          <summary className="cursor-pointer text-sm font-semibold">فعالیت‌های اخیر</summary>

          <div className="mt-3 space-y-2">
            {activities
              .filter((a) => !a.legacy)
              .slice(0, 8)
              .map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start justify-between gap-3 text-xs leading-6"
                >
                  <span>{activity.title}</span>
                  <span className="shrink-0 text-muted-foreground">
                    {formatJalaliDate(new Date(`${activity.date}T12:00:00Z`))}
                  </span>
                </div>
              ))}
            {activities.every((a) => a.legacy) && (
              <p className="text-xs text-muted-foreground">هنوز فعالیت تاریخ‌دار جدیدی ثبت نشده.</p>
            )}
          </div>
          <p className="mt-4 text-[11px] leading-6 text-muted-foreground">
            سوابق عادت‌های نسخه قبلی در ۷ روز آغاز این نسخه نگه داشته شده‌اند؛ ثبت‌های جدید با تاریخ
            روز ذخیره می‌شوند.
          </p>
        </details>
      </div>
    </AppShell>
  );
}
