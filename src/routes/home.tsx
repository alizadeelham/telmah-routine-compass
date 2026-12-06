import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, ChevronLeft, Feather, PauseCircle, Sparkles } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { GoalJourneyWizard } from "@/components/GoalJourneyWizard";
import { Button } from "@/components/ui/button";
import { TELMAH_ILLUSTRATIONS } from "@/lib/telmah-illustrations";
import { journeyProgress } from "@/lib/telmah-journey";
import { formatJalaliDate, toPersianDigits } from "@/lib/persian";
import { useTelmah } from "@/lib/telmah-store";

export const Route = createFileRoute("/home")({
  head: () => ({
    meta: [
      { title: "خانه | تلماه" },
      {
        name: "description",
        content: "هدف فعال تو، اقدام‌های کوچک امروز و پیشنهاد آرام مراقبت از روان و جسم.",
      },
      { property: "og:title", content: "خانه | تلماه" },
      { property: "og:description", content: "پیشرفت آرام و روزانه در مسیر یک هدف فعال." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const {
    user,
    today,
    isDemo,
    activeJourney,
    startJourney,
    toggleJourneyActionToday,
    togglePauseJourney,
    lightenActiveJourney,
    clearCompletedJourney,
  } = useTelmah();
  const [showLightenFeedback, setShowLightenFeedback] = useState(false);
  const [difficultyNote, setDifficultyNote] = useState("");

  const firstName = user.name.split(" ")[0] ?? user.name;
  const stats = activeJourney ? journeyProgress(activeJourney) : null;

  return (
    <AppShell title={`سلام ${firstName} جان`} subtitle={formatJalaliDate()}>
      {!activeJourney ? (
        <div className="mx-auto max-w-xl space-y-5">
          <p className="text-sm leading-7 text-muted-foreground">
            هنوز هدف فعالی نداری. هر وقت آماده بودی، با یک هدف مشخص و قدم‌های کوچک شروع کن.
          </p>
          <GoalJourneyWizard
            onConfirm={(answers, plan) => {
              startJourney(answers, plan);
              toast.success("مسیر جدیدت با قدم‌های سبک ساخته شد.");
            }}
          />
        </div>
      ) : activeJourney.status === "completed" && stats ? (
        <div className="mx-auto max-w-xl">
          <section className="telmah-card space-y-5 p-6 text-center">
            <img
              src={TELMAH_ILLUSTRATIONS[activeJourney.plan.illustration].src}
              alt={TELMAH_ILLUSTRATIONS[activeJourney.plan.illustration].alt}
              className="mx-auto size-24 rounded-3xl object-cover"
            />
            <div className="space-y-2">
              <p className="inline-flex items-center gap-1.5 rounded-full bg-gold-soft px-3 py-1 text-xs font-medium">
                <Sparkles className="size-3.5 text-gold" />
                تبریک به تو برای این مسیر
              </p>
              <h2 className="text-xl font-bold">{activeJourney.title}</h2>
              <p className="text-sm leading-7 text-muted-foreground">
                با {toPersianDigits(stats.completedSteps)} اقدام ثبت‌شده در{" "}
                {toPersianDigits(stats.activeDays)} روز به این نقطه رسیدی. برای شروع هدف بعدی هیچ
                عجله‌ای نیست؛ کمی از این دستاورد لذت ببر.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              <Button onClick={clearCompletedJourney}>شروع یک هدف جدید</Button>
              <Button asChild variant="outline">
                <Link to="/progress">دیدن خلاصه مسیر</Link>
              </Button>
            </div>
          </section>
        </div>
      ) : (
        <div className="mx-auto max-w-2xl space-y-6">
          <section className="telmah-card p-5">
            <div className="flex items-start gap-4">
              <img
                src={TELMAH_ILLUSTRATIONS[activeJourney.plan.illustration].src}
                alt={TELMAH_ILLUSTRATIONS[activeJourney.plan.illustration].alt}
                className="size-16 shrink-0 rounded-2xl object-cover sm:size-20"
              />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span>
                    هدف فعال من · {activeJourney.plan.phaseLabel}
                    {isDemo ? " · نمونه نمایشی" : ""}
                  </span>
                  <span>{activeJourney.timeframe}</span>
                </div>
                <h2 className="text-base font-bold leading-7 sm:text-lg">{activeJourney.title}</h2>
                {stats && (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">
                        {toPersianDigits(stats.completedSteps)} از{" "}
                        {toPersianDigits(stats.targetSteps)} قدم ثبت‌شده
                      </span>
                      <strong className="text-primary">{toPersianDigits(stats.percent)}٪</strong>
                    </div>
                    <div
                      role="progressbar"
                      aria-label={`پیشرفت ${activeJourney.title}`}
                      aria-valuenow={stats.percent}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className="h-2 overflow-hidden rounded-full bg-sage-light"
                    >
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${stats.percent}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
              <span className="text-muted-foreground">{activeJourney.plan.summary}</span>
              <Button asChild variant="link" size="sm" className="h-auto p-0">
                <Link to="/progress">
                  مدیریت مسیر
                  <ChevronLeft className="size-4" />
                </Link>
              </Button>
            </div>
          </section>

          {activeJourney.status === "paused" && (
            <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-cream/80 p-4 text-sm">
              <p className="flex items-center gap-2 text-xs leading-6 text-foreground">
                <PauseCircle className="size-4 shrink-0 text-primary" />
                در حال استراحت هستی؛ اشکالی نداره. هر وقت آماده بودی بدون عجله ادامه بده.
              </p>
              <Button size="sm" variant="secondary" onClick={togglePauseJourney}>
                ادامه مسیر
              </Button>
            </section>
          )}

          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold">اقدام‌های کوچک امروز</h2>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-xs text-muted-foreground"
                onClick={() => setShowLightenFeedback((v) => !v)}
              >
                <Feather className="size-3.5" />
                امروز سخت بود؟
              </Button>
            </div>

            {showLightenFeedback && (
              <div className="rounded-2xl border border-border bg-cream/70 p-4 space-y-3">
                <p className="text-xs leading-6 text-foreground">
                  اگر امروز فرصت یا انرژی کافی نداری، اشکالی نداره. می‌تونیم برنامه رو سبک‌تر کنیم و
                  هر وقت آماده بودی ادامه بدیم.
                </p>
                <div className="flex flex-wrap gap-2">
                  <input
                    className="telmah-input flex-1 text-xs"
                    value={difficultyNote}
                    onChange={(e) => setDifficultyNote(e.target.value)}
                    placeholder="اگر دوست داشتی بنویس چه چیزی سخت بود (اختیاری)"
                  />
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      lightenActiveJourney(difficultyNote);
                      setDifficultyNote("");
                      setShowLightenFeedback(false);
                      toast.success("برنامه امروز سبک‌تر شد؛ با ریتم راحت خودت پیش برو.");
                    }}
                  >
                    سبک‌ترش کن
                  </Button>
                </div>
              </div>
            )}

            <div className="divide-y divide-border rounded-2xl border border-border bg-card px-4">
              {activeJourney.plan.actions.map((action) => {
                const doneToday = activeJourney.logs.some(
                  (l) => l.actionId === action.id && l.date === today,
                );
                return (
                  <button
                    key={action.id}
                    type="button"
                    disabled={activeJourney.status !== "active"}
                    aria-pressed={doneToday}
                    onClick={() => {
                      toggleJourneyActionToday(action.id);
                      if (!doneToday) toast.success(`«${action.title}» ثبت شد.`);
                    }}
                    className="flex w-full items-start gap-3 py-4 text-right transition-opacity disabled:opacity-50"
                  >
                    <span
                      className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border ${
                        doneToday
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-sage"
                      }`}
                    >
                      {doneToday && <Check className="size-3.5" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">{action.title}</span>
                      <span className="mt-1 block text-xs leading-6 text-muted-foreground">
                        {action.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="grid gap-3 sm:grid-cols-2">
            <div className="telmah-card flex items-start gap-3 p-4">
              <img
                src={TELMAH_ILLUSTRATIONS[activeJourney.plan.mindfulness.illustration].src}
                alt={TELMAH_ILLUSTRATIONS[activeJourney.plan.mindfulness.illustration].alt}
                className="size-14 shrink-0 rounded-2xl object-cover"
              />
              <div className="min-w-0 space-y-1">
                <p className="text-[11px] font-semibold text-primary">خودآگاهی و سلامت روان</p>
                <h3 className="text-sm font-bold">{activeJourney.plan.mindfulness.title}</h3>
                <p className="text-xs leading-6 text-muted-foreground">
                  {activeJourney.plan.mindfulness.description}
                </p>
              </div>
            </div>

            <div className="telmah-card flex items-start gap-3 p-4">
              <img
                src={TELMAH_ILLUSTRATIONS[activeJourney.plan.lifestyle.illustration].src}
                alt={TELMAH_ILLUSTRATIONS[activeJourney.plan.lifestyle.illustration].alt}
                className="size-14 shrink-0 rounded-2xl object-cover"
              />
              <div className="min-w-0 space-y-1">
                <p className="text-[11px] font-semibold text-foreground">مراقبت ساده از جسم</p>
                <h3 className="text-sm font-bold">{activeJourney.plan.lifestyle.title}</h3>
                <p className="text-xs leading-6 text-muted-foreground">
                  {activeJourney.plan.lifestyle.description}
                </p>
                {activeJourney.plan.lifestyle.disclaimer && (
                  <p className="text-[10px] leading-5 text-muted-foreground">
                    {activeJourney.plan.lifestyle.disclaimer}
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>
      )}
    </AppShell>
  );
}
