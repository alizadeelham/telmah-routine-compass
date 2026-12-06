import { createFileRoute, Link } from "@tanstack/react-router";
import { Award, Check, ChevronLeft, Plus, Sparkles, Users } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { periodStats, recentDays } from "@/lib/activity-progress";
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
    activities,
    today,
    blockedAuthors,
    hiddenPostIds,
    toggleHabitToday,
  } = useTelmah();
  const firstName = user.name.split(" ")[0] ?? user.name;
  const completedToday = habits.filter((h) => h.completedToday).length;
  const totalHabits = habits.length;
  const todayPercent = totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0;

  const weeklyPercent = periodStats(activities, recentDays(today), habits.length).habitPercent;
  const visiblePosts = posts.filter(
    (p) => !blockedAuthors.includes(p.authorName) && !hiddenPostIds.includes(p.id),
  );
  const inspirationPost = visiblePosts.find((p) => p.isInspiration) ?? visiblePosts[0];
  const recentMilestone = milestones.find((m) => m.completed !== false);
  const joinedGroups = groups.filter((g) => g.joined);

  const handleToggle = (id: string, title: string, wasDone: boolean) => {
    toggleHabitToday(id);
    if (!wasDone) {
      toast.success(`آفرین! «${title}» برای امروز ثبت شد.`);
    }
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

          <div className="grid gap-3 sm:grid-cols-2">
            {habits.map((habit) => (
              <Button
                variant="ghost"
                key={habit.id}
                type="button"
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
              <p className="mt-2 text-xs text-muted-foreground">همراهی با عادت‌ها در ۷ روز اخیر</p>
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
            لازم نیست امروز همه چیز را کامل انجام دهی؛ یک قدم کوچک هم کافی است.
          </p>
        </section>

        <div className="grid gap-4 md:grid-cols-2">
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

          {inspirationPost && (
            <section className="telmah-card relative flex flex-col justify-between overflow-hidden border-gold/40 bg-gold-soft/60 p-5">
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
        </div>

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
    </AppShell>
  );
}
