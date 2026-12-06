import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, ChevronLeft } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { HabitEditor } from "@/components/HabitEditor";
import { HomeEmptyState } from "@/components/HomeEmptyState";
import { HabitDetails } from "@/components/HabitDetails";
import { AIHabitCoach } from "@/components/AIHabitCoach";
import { dailyCoach } from "@/lib/telmah-ai-mock";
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
    activities,
    today,
    posts,
    blockedAuthors,
    hiddenPostIds,
    toggleHabitToday,
    isDemo,
  } = useTelmah();
  const [feedback, setFeedback] = useState("");
  const todayHabits = habits.filter(
    (h) => !h.deletedOn && (isHabitScheduled(h, today) || h.completedToday),
  );
  const done = todayHabits.filter((h) => h.completedToday).length;
  const weekly = habitPeriodStats(activities, recentDays(today), habits);
  const coach = dailyCoach({ habits, activities, today });
  const inspiration = posts.find(
    (p) => !blockedAuthors.includes(p.authorName) && !hiddenPostIds.includes(p.id),
  );
  const isFirstVisit = !habits.length && !activities.length;
  return (
    <AppShell
      title={`سلام ${user.name.split(" ")[0] ?? user.name} جان`}
      subtitle={formatJalaliDate()}
    >
      {isFirstVisit ? (
        <HomeEmptyState />
      ) : (
        <div className="mx-auto max-w-2xl space-y-6">
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold">عادت‌های امروز</h2>
              <HabitEditor />
            </div>
            <p className="text-xs text-muted-foreground">
              {toPersianDigits(done)} از {toPersianDigits(todayHabits.length)} انجام شده
              {isDemo ? " · داده‌های نمایشی" : ""}
            </p>
            {!todayHabits.length && (
              <p className="py-4 text-sm text-muted-foreground">
                {habits.some((h) => !h.paused && !h.deletedOn)
                  ? "امروز روز آزاد برنامه توست؛ استراحت هم بخشی از مسیر است."
                  : "از یک عادت کوچک شروع کن؛ چند دقیقه برای خودت."}
              </p>
            )}
            <div className="divide-y divide-border rounded-lg border border-border bg-card px-3">
              {todayHabits.map((habit) => (
                <div key={habit.id} className="flex items-center gap-2 py-2">
                  <Button
                    variant="ghost"
                    className="h-auto min-h-14 min-w-0 flex-1 justify-start whitespace-normal px-1 text-right"
                    aria-label={`ثبت ${habit.title}`}
                    aria-pressed={habit.completedToday}
                    onClick={() => {
                      toggleHabitToday(habit.id);
                      const message = habit.completedToday
                        ? "ثبت امروز برداشته شد؛ هر وقت آماده بودی دوباره ثبتش کن."
                        : `«${habit.title}» ثبت شد.`;
                      setFeedback(message);
                      if (!habit.completedToday) toast.success(message);
                    }}
                  >
                    <span
                      className={`flex size-7 shrink-0 items-center justify-center rounded-full border ${habit.completedToday ? "border-primary bg-primary text-primary-foreground" : "border-sage"}`}
                    >
                      {habit.completedToday && <Check className="size-4" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{habit.title}</span>
                      <span className="block text-xs font-normal leading-6 text-muted-foreground">
                        {habit.description || habit.frequencyLabel}
                      </span>
                    </span>
                  </Button>
                  <HabitDetails habit={habit} />
                </div>
              ))}
            </div>
            {feedback && (
              <p role="status" className="text-xs leading-6 text-primary">
                {feedback}
              </p>
            )}
          </section>
          <AIHabitCoach message={coach.message} allowConversation={coach.state === "restart"} />
          <section className="flex flex-wrap items-center justify-between gap-3 border-y border-border py-4">
            <div>
              <h2 className="text-sm font-bold">قدم‌های این هفته</h2>
              <p className="mt-1 text-xs leading-6 text-muted-foreground">
                {toPersianDigits(weekly.count)} فعالیت ثبت‌شده در{" "}
                {toPersianDigits(weekly.activeDays)} روز از ۷ روز اخیر
              </p>
            </div>
            <Button asChild variant="link" size="sm" className="px-0">
              <Link to="/progress">
                دیدن مسیر من
                <ChevronLeft />
              </Link>
            </Button>
          </section>
          {inspiration && (
            <details className="text-sm">
              <summary className="cursor-pointer text-muted-foreground">
                یک تجربه از همراهان · اگر دوست داشتی
              </summary>
              <blockquote className="mt-3 border-s-2 border-s-sage ps-4 text-sm leading-8">
                <p>{inspiration.content}</p>
                <footer className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
                  <span>{inspiration.authorName}</span>
                  <Link to="/community" className="text-primary">
                    دیدن تجربه و همراهی
                  </Link>
                </footer>
              </blockquote>
            </details>
          )}
        </div>
      )}
    </AppShell>
  );
}
