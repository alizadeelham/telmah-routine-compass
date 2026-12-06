import { createFileRoute } from "@tanstack/react-router";
import { Award, CalendarDays, Check, Lock, Plus, Target } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { INTEREST_OPTIONS, type InterestId } from "@/data/telmah-mock";
import { formatJalaliMonthYear, PERSIAN_WEEKDAYS_SHORT, toPersianDigits } from "@/lib/persian";
import { useTelmah } from "@/lib/telmah-store";

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "پیشرفت من | تلماه" },
      { name: "description", content: "اهداف شخصی، عادت‌های فعال، تقویم فعالیت‌ها و گزارش رشد در تلماه." },
      { property: "og:title", content: "پیشرفت من | تلماه" },
      { property: "og:description", content: "ثبت و مشاهده رشد شخصی بدون قضاوت و مقایسه." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProgressPage,
});

const MONTHLY_WEEKS = [
  { label: "هفته ۱", value: 62 },
  { label: "هفته ۲", value: 74 },
  { label: "هفته ۳", value: 68 },
  { label: "هفته ۴", value: 82 },
];

function ProgressPage() {
  const { habits, goals, milestones, toggleHabitToday, addHabit, addGoal, updateGoalProgress } =
    useTelmah();

  const [showHabitForm, setShowHabitForm] = useState(false);
  const [habitTitle, setHabitTitle] = useState("");
  const [habitFreq, setHabitFreq] = useState("هر روز");
  const [habitCat, setHabitCat] = useState<InterestId>("mindfulness");

  const [showGoalForm, setShowGoalForm] = useState(false);
  const [goalTitle, setGoalTitle] = useState("");
  const [goalTarget, setGoalTarget] = useState("تا پایان ماه");
  const [goalPrivate, setGoalPrivate] = useState(false);

  const handleCreateHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitTitle.trim()) return;
    addHabit(habitTitle, habitCat, habitFreq);
    setHabitTitle("");
    setShowHabitForm(false);
    toast.success("عادت جدید به مسیرت اضافه شد.");
  };

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    addGoal(goalTitle, "self-growth", goalTarget, goalPrivate);
    setGoalTitle("");
    setGoalPrivate(false);
    setShowGoalForm(false);
    toast.success("هدف جدید با موفقیت ثبت شد.");
  };

  const weeklyRates = PERSIAN_WEEKDAYS_SHORT.map((day, idx) => {
    const doneCount = habits.filter((h) => h.weeklyHistory[idx]).length;
    const pct = habits.length > 0 ? Math.round((doneCount / habits.length) * 100) : 0;
    return { day, pct };
  });

  const calendarDays = Array.from({ length: 28 }, (_, i) => {
    const dayNum = i + 1;
    const level = dayNum % 5 === 0 ? 0 : dayNum % 3 === 0 ? 1 : 2;
    return { dayNum, level };
  });

  return (
    <AppShell title="پیشرفت من" subtitle="هر قدم کوچک، بخشی از مسیر رشد توست">
      <div className="space-y-7">
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Target className="h-4 w-4 text-primary" />
              <span>اهداف من</span>
            </h2>
            <button
              type="button"
              onClick={() => setShowGoalForm((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full bg-sage-light px-3.5 py-1.5 text-xs font-semibold text-foreground"
            >
              <Plus className="h-3.5 w-3.5 text-primary" />
              <span>هدف جدید</span>
            </button>
          </div>

          {showGoalForm && (
            <form onSubmit={handleCreateGoal} className="telmah-card space-y-3 p-4">
              <input
                type="text"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="عنوان هدف (مثلاً مطالعه ۲ کتاب در ماه)"
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
              />
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  value={goalTarget}
                  onChange={(e) => setGoalTarget(e.target.value)}
                  placeholder="بازه زمانی"
                  className="flex-1 rounded-xl border border-input bg-background px-3.5 py-2 text-xs outline-none focus:border-primary"
                />
                <label className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={goalPrivate}
                    onChange={(e) => setGoalPrivate(e.target.checked)}
                    className="accent-primary"
                  />
                  <span>هدف خصوصی (فقط برای خودم)</span>
                </label>
                <button
                  type="submit"
                  className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
                >
                  ثبت هدف
                </button>
              </div>
            </form>
          )}

          <div className="grid gap-3 md:grid-cols-3">
            {goals.map((goal) => (
              <div key={goal.id} className="telmah-card flex flex-col justify-between p-4">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                    <span>{goal.targetLabel}</span>
                    {goal.isPrivate && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-cream px-2 py-0.5">
                        <Lock className="h-3 w-3" />
                        خصوصی
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 text-sm font-bold leading-6">{goal.title}</h3>
                </div>
                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">پیشرفت</span>
                    <span className="font-semibold text-primary">
                      {toPersianDigits(goal.progress)}٪
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-sage-light">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => updateGoalProgress(goal.id, goal.progress + 10)}
                    className="mt-1 text-[11px] font-medium text-primary hover:underline"
                  >
                    + ثبت ۱۰٪ پیشرفت بیشتر
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">عادت‌های فعال</h2>
            <button
              type="button"
              onClick={() => setShowHabitForm((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full bg-sage-light px-3.5 py-1.5 text-xs font-semibold text-foreground"
            >
              <Plus className="h-3.5 w-3.5 text-primary" />
              <span>افزودن عادت</span>
            </button>
          </div>

          {showHabitForm && (
            <form onSubmit={handleCreateHabit} className="telmah-card space-y-3 p-4">
              <input
                type="text"
                value={habitTitle}
                onChange={(e) => setHabitTitle(e.target.value)}
                placeholder="نام عادت (مثلاً ۱۰ دقیقه کشش صبحگاهی)"
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
              />
              <div className="flex flex-wrap gap-2.5">
                <select
                  value={habitCat}
                  onChange={(e) => setHabitCat(e.target.value as InterestId)}
                  className="rounded-xl border border-input bg-background px-3 py-2 text-xs outline-none"
                >
                  {INTEREST_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={habitFreq}
                  onChange={(e) => setHabitFreq(e.target.value)}
                  placeholder="زمان انجام"
                  className="flex-1 rounded-xl border border-input bg-background px-3 py-2 text-xs outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
                >
                  ذخیره عادت
                </button>
              </div>
            </form>
          )}

          <div className="space-y-2.5">
            {habits.map((habit) => (
              <div
                key={habit.id}
                className="telmah-card flex flex-wrap items-center justify-between gap-3 p-4"
              >
                <button
                  type="button"
                  onClick={() => toggleHabitToday(habit.id)}
                  className="flex items-center gap-3 text-right"
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full border transition-colors ${
                      habit.completedToday
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-sage bg-background"
                    }`}
                  >
                    {habit.completedToday && <Check className="h-4 w-4" />}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{habit.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {habit.completedToday
                        ? "امروز با موفقیت انجام شد"
                        : "هر وقت آماده بودی انجامش بده — بدون عجله"}
                    </p>
                  </div>
                </button>
                <div className="flex items-center gap-1.5">
                  {habit.weeklyHistory.map((done, i) => (
                    <span
                      key={i}
                      title={PERSIAN_WEEKDAYS_SHORT[i]}
                      className={`flex h-6 w-6 items-center justify-center rounded-lg text-[10px] font-medium ${
                        done
                          ? "bg-primary text-primary-foreground"
                          : "bg-cream text-muted-foreground"
                      }`}
                    >
                      {PERSIAN_WEEKDAYS_SHORT[i]}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="grid gap-4 md:grid-cols-2">
          <section className="telmah-card p-5">
            <h2 className="text-sm font-bold">گزارش پیشرفت هفتگی</h2>
            <p className="mt-1 text-xs text-muted-foreground">درصد همراهی با عادت‌ها در ۷ روز اخیر</p>
            <div className="mt-5 flex h-36 items-end justify-between gap-2">
              {weeklyRates.map((item) => (
                <div key={item.day} className="flex flex-1 flex-col items-center gap-2">
                  <div className="flex h-28 w-full items-end justify-center rounded-xl bg-cream/80 p-1">
                    <div
                      className="w-full rounded-lg bg-primary/80 transition-all"
                      style={{ height: `${Math.max(12, item.pct)}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-muted-foreground">{item.day}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="telmah-card p-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold">گزارش ماهانه</h2>
                <p className="mt-1 text-xs text-muted-foreground">{formatJalaliMonthYear()}</p>
              </div>
              <CalendarDays className="h-4 w-4 text-gold" />
            </div>
            <div className="mt-4 space-y-3">
              {MONTHLY_WEEKS.map((w) => (
                <div key={w.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">{w.label}</span>
                    <span className="font-semibold">{toPersianDigits(w.value)}٪</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-cream">
                    <div className="h-full rounded-full bg-gold" style={{ width: `${w.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <section className="telmah-card p-5">
            <h2 className="text-sm font-bold">تقویم فعالیت‌های {formatJalaliMonthYear()}</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              روزهای آرام و بدون فعالیت با رنگ ملایم نشان داده می‌شوند، نه هشدار.
            </p>
            <div className="mt-4 grid grid-cols-7 gap-2">
              {calendarDays.map((d) => (
                <div
                  key={d.dayNum}
                  className={`flex h-9 items-center justify-center rounded-xl text-xs font-medium ${
                    d.level === 2
                      ? "bg-primary/85 text-primary-foreground"
                      : d.level === 1
                        ? "bg-sage-light text-foreground"
                        : "bg-cream text-muted-foreground"
                  }`}
                >
                  {toPersianDigits(d.dayNum)}
                </div>
              ))}
            </div>
          </section>

          <section className="telmah-card p-5">
            <h2 className="flex items-center gap-2 text-sm font-bold">
              <Award className="h-4 w-4 text-gold" />
              <span>دستاوردها و نقاط عطف</span>
            </h2>
            <div className="mt-4 space-y-3">
              {milestones.map((m) => (
                <div key={m.id} className="flex items-start justify-between gap-3 rounded-2xl bg-cream/70 p-3.5">
                  <div>
                    <p className="text-sm font-semibold">{m.title}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{m.subtitle}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-gold-soft px-2.5 py-1 text-[11px] font-medium">
                    {m.dateLabel}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}