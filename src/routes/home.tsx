import { createFileRoute, Link } from "@tanstack/react-router";
import { Award, Check, ChevronLeft, Plus, Sparkles, Users, Sprout } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { habitPeriodStats, isHabitScheduled, recentDays } from "@/lib/activity-progress";
import { formatJalaliDate, toPersianDigits } from "@/lib/persian";
import { useTelmah } from "@/lib/telmah-store";

export const Route = createFileRoute("/home")({
  head: () => ({
    meta: [
      { title: "خانه | تلماه" },
      {
        name: "description",
        content: "خلاصه عادت‌های امروز، پیشرفت هفتگی و الهام روزانه از همراهان تلماه.",
      },
      { property: "og:title", content: "خانه | تلماه" },
      { property: "og:description", content: "پیشرفت روزانه و الهام از کامیونیتی تلماه." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const {
    user,
    habits,
    milestones,
    posts,
    groups,
    goals,
    library,
    activities,
    today,
    blockedAuthors,
    hiddenPostIds,
    toggleHabitToday,
  } = useTelmah();
  const [feedback, setFeedback] = useState("");
  const todayHabits = habits.filter((h) => isHabitScheduled(h, today) || h.completedToday);
  const firstName = user.name.split(" ")[0] ?? user.name;
  const completedToday = todayHabits.filter((h) => h.completedToday).length;
  const totalHabits = todayHabits.length;
  const todayPercent = totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0;

  const weekly = habitPeriodStats(activities, recentDays(today), habits);
  const previousWeek = habitPeriodStats(
    activities,
    recentDays(recentDays(today, 14)[6] ?? today),
    habits,
  );
  const weeklyPercent = weekly.habitPercent;
  const visiblePosts = posts.filter(
    (p) => !blockedAuthors.includes(p.authorName) && !hiddenPostIds.includes(p.id),
  );
  const inspirationPost = visiblePosts.find((p) => p.isInspiration) ?? visiblePosts[0];
  const recentMilestone = milestones.find((m) => m.completed !== false);
  const joinedGroups = groups.filter((g) => g.joined);
  const focus = goals.find((g) => !g.paused)?.category ?? user.interests[0] ?? "mindfulness";
  const suggestions = {
    mindfulness: "امروز دو دقیقه مکث کن و فقط به نفس‌هایت توجه کن.",
    reading: "یک صفحه از کتابت بخوان؛ همان یک صفحه هم یک قدم است.",
    fitness: "اگر دوست داشتی، پنج دقیقه قدم بزن یا بدنت را آرام بکش.",
    nutrition: "یک لیوان آب کنار دستت بگذار و با آرامش بنوش.",
    "self-growth": "یک جمله درباره چیزی که امروز بهت حس خوبی داد بنویس.",
    organization: "فقط یک کار کوچک از برنامه امروزت را انتخاب کن.",
  };
  const selectedReading = library.find((item) =>
    focus === "reading"
      ? item.category === "کتاب و یادگیری"
      : focus === "mindfulness"
        ? item.category === "مدیتیشن و آرامش ذهن"
        : item.category === "عادت‌سازی",
  );

  const handleToggle = (id: string, title: string, wasDone: boolean) => {
    toggleHabitToday(id);
    if (!wasDone) {
      const days = new Set([
        ...activities.filter((a) => recentDays(today).includes(a.date)).map((a) => a.date),
        today,
      ]).size;
      const message = `«${title}» ثبت شد. این هفته ${toPersianDigits(days)} روز برای خودت وقت گذاشتی.`;
      setFeedback(message);
      toast.success(message);
    } else setFeedback("ثبت امروز برداشته شد؛ هر وقت آماده بودی می‌تونی دوباره ثبتش کنی.");
  };

  return (
    <AppShell
      title={`سلام ${firstName} جان`}
      subtitle={formatJalaliDate()}
      action={
        <Link
          to="/progress"
          className="inline-flex items-center gap-1.5 rounded-full bg-sage-light px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-sage/40"
        >
          <Plus className="h-3.5 w-3.5 text-primary" />
          <span>ثبت فعالیت</span>
        </Link>
      }
    >
      <div className="space-y-6">
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">عادت‌های امروز</h2>
            <Link
              to="/progress"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary"
            >
              <span>افزودن عادت</span>
              <ChevronLeft className="h-3.5 w-3.5" />
            </Link>
          </div>

          {todayHabits.length === 0 && (
            <div className="border-s-2 border-s-sage py-3 ps-4">
              <p className="text-sm">
                {habits.some((h) => !h.paused)
                  ? "امروز روز آزاد برنامه توست؛ استراحت هم بخشی از مسیر است."
                  : "از یک عادت کوچک شروع کن؛ چند دقیقه برای خودت."}
              </p>
              <Button asChild variant="link" className="mt-2 p-0">
                <Link to="/progress">ساختن عادت اول</Link>
              </Button>
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {todayHabits.map((habit) => (
              <Button
                variant="ghost"
                key={habit.id}
                type="button"
                aria-pressed={habit.completedToday}
                onClick={() => handleToggle(habit.id, habit.title, habit.completedToday)}
                className={`telmah-card h-auto min-h-24 whitespace-normal flex items-center justify-between gap-3 p-4 text-right transition-colors ${
                  habit.completedToday ? "border-primary/40 bg-sage-light/45" : "hover:bg-cream/60"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      habit.completedToday
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-sage bg-background"
                    }`}
                  >
                    {habit.completedToday && <Check className="h-4 w-4" />}
                  </span>
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-semibold ${
                        habit.completedToday ? "text-foreground" : "text-foreground"
                      }`}
                    >
                      {habit.title}
                    </p>
                    <p className="text-xs text-muted-foreground">{habit.frequencyLabel}</p>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-cream px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                  {toPersianDigits(habit.streakDays)} روز
                </span>
              </Button>
            ))}
          </div>
        </section>

        {feedback && (
          <p role="status" className="border-s-2 border-s-primary ps-4 text-sm leading-7">
            {feedback}
          </p>
        )}
        <section className="border-y border-border py-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-sm font-bold">پیشرفت روزانه</p>
              <p className="mt-2 text-xs text-muted-foreground">
                {toPersianDigits(completedToday)} از {toPersianDigits(totalHabits)} عادت امروز انجام
                شد
              </p>
              <div className="mt-3 flex items-center gap-3">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-sage-light">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${todayPercent}%` }}
                  />
                </div>
                <strong className="text-sm text-primary">{toPersianDigits(todayPercent)}٪</strong>
              </div>
            </div>
            <div>
              <p className="text-sm font-bold">استمرار هفتگی</p>
              <p className="mt-2 text-xs text-muted-foreground">
                {toPersianDigits(weekly.activeDays)} روز فعال در ۷ روز اخیر
              </p>
              <div className="mt-3 flex items-center gap-3">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-gold-soft">
                  <div
                    className="h-full rounded-full bg-gold"
                    style={{ width: `${weeklyPercent}%` }}
                  />
                </div>
                <strong className="text-sm text-foreground">
                  {toPersianDigits(weeklyPercent)}٪
                </strong>
              </div>
            </div>
          </div>
          <p className="mt-5 text-xs leading-6 text-muted-foreground">
            {weekly.count === 0
              ? "هنوز فعالیتی ثبت نشده؛ نتیجه اولین قدمت همین‌جا دیده می‌شود."
              : `این هفته ${toPersianDigits(weekly.count)} فعالیت ثبت کردی${previousWeek.count ? `؛ هفته قبل ${toPersianDigits(previousWeek.count)} فعالیت` : ""}. با ریتم خودت ادامه بده.`}
          </p>
        </section>

        <div className="space-y-5">
          {recentMilestone && (
            <section className="telmah-card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gold-soft text-gold">
                    <Award className="h-4 w-4" />
                  </span>
                  <span>دستاورد اخیر تو</span>
                </div>
                <h3 className="mt-3 text-base font-bold">{recentMilestone.title}</h3>
                <p className="mt-1 text-xs leading-6 text-muted-foreground">
                  {recentMilestone.subtitle}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                <span>ثبت‌شده در {recentMilestone.dateLabel}</span>
                <Link to="/progress" className="font-medium text-primary">
                  مشاهده همه
                </Link>
              </div>
            </section>
          )}
        </div>
        <section className="border-s-2 border-s-sage ps-5 py-2">
          <h2 className="flex items-center gap-2 text-sm font-bold">
            <Sprout className="size-4 text-primary" />
            پیشنهاد امروز
          </h2>
          <p className="mt-3 text-sm leading-7">{suggestions[focus]}</p>
          {selectedReading && (
            <Link
              to="/library"
              className="mt-2 inline-flex items-center gap-1 text-xs text-primary"
            >
              {selectedReading.title}
              <ChevronLeft className="size-3" />
            </Link>
          )}
        </section>
        <details className="border-t border-border pt-4">
          <summary className="cursor-pointer text-sm text-muted-foreground">
            الهام امروز از همراهان · اگر دوست داشتی
          </summary>
          <div className="mt-4 space-y-4">
            {inspirationPost && (
              <section className="telmah-card flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-card text-primary">
                      <Sparkles className="h-4 w-4" />
                    </span>
                    <span>الهام امروز از همراهان</span>
                  </div>
                  <p className="mt-3 text-sm leading-7 text-foreground">
                    «{inspirationPost.content}»
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    {inspirationPost.authorName} · {inspirationPost.createdAt}
                  </span>
                  <Link to="/community" className="font-semibold text-primary">
                    واکنش و همراهی
                  </Link>
                </div>
              </section>
            )}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold">تازه‌های گروه‌های تو</h2>
                <Link
                  to="/community"
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary"
                >
                  <span>همه گروه‌ها</span>
                  <ChevronLeft className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {joinedGroups.map((group) => (
                  <Link
                    key={group.id}
                    to="/community"
                    className="telmah-card flex items-start gap-3 p-4 transition-colors hover:bg-cream/50"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sage-light text-primary">
                      <Users className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold">{group.name}</p>
                      <p className="mt-1 text-xs leading-6 text-muted-foreground">
                        {group.recentActivity}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </details>
      </div>
    </AppShell>
  );
}
