import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, Award, CheckCircle2, Feather, Pause, Play, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { GoalJourneyWizard } from "@/components/GoalJourneyWizard";
import { FutureGoals } from "@/components/FutureGoals";
import { ProgressReports } from "@/components/ProgressReports";
import { Button } from "@/components/ui/button";
import type { Habit, InterestId } from "@/data/telmah-mock";
import type { ActivityRecord } from "@/lib/activity-progress";
import { TELMAH_ILLUSTRATIONS } from "@/lib/telmah-illustrations";
import { journeyProgress, type GoalDomain } from "@/lib/telmah-journey";
import { formatJalaliDate, toPersianDigits } from "@/lib/persian";
import { useTelmah } from "@/lib/telmah-store";

const DOMAIN_TO_INTEREST: Record<GoalDomain, InterestId> = {
  health: "fitness",
  exam: "reading",
  career: "organization",
  language: "reading",
  general: "self-growth",
};

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "مسیر من | تلما" },
      {
        name: "description",
        content: "وضعیت هدف فعال، پیشرفت واقعی، تنظیم برنامه و تاریخچه مسیرهای تکمیل‌شده در تلما.",
      },
      { property: "og:title", content: "مسیر من | تلما" },
      { property: "og:description", content: "پیگیری پیشرفت واقعی یک هدف فعال بدون فشار." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProgressPage,
});

function ProgressPage() {
  const {
    today,
    activeJourney,
    completedJourneys,
    startJourney,
    editActiveJourney,
    togglePauseJourney,
    lightenActiveJourney,
    stepUpActiveJourney,
    completeActiveJourney,
    clearCompletedJourney,
    deleteActiveJourney,
    futureGoals,
    startFutureGoal,
  } = useTelmah();

  const [editing, setEditing] = useState(false);
  const [titleDraft, setTitleDraft] = useState(activeJourney?.title ?? "");
  const [timeframeDraft, setTimeframeDraft] = useState(activeJourney?.timeframe ?? "");
  const [whyDraft, setWhyDraft] = useState(activeJourney?.whyImportant ?? "");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [showPlanner, setShowPlanner] = useState(false);
  const [selectedFutureId, setSelectedFutureId] = useState<string | null>(null);

  const stats = activeJourney ? journeyProgress(activeJourney) : null;
  const reportHabits: Habit[] = activeJourney
    ? activeJourney.plan.actions.map((action) => ({
        id: action.id,
        title: action.title,
        category: DOMAIN_TO_INTEREST[activeJourney.domain],
        frequencyLabel: "روزانه",
        completedToday: activeJourney.logs.some(
          (log) => log.actionId === action.id && log.date === today,
        ),
        weeklyHistory: [],
        streakDays: 0,
        scheduledDays: [0, 1, 2, 3, 4, 5, 6],
        paused: activeJourney.status === "paused",
        createdOn: activeJourney.createdOn,
      }))
    : [];
  const reportActivities: ActivityRecord[] = activeJourney
    ? activeJourney.logs.map((log) => ({
        id: log.id,
        date: log.date,
        title: log.actionTitle,
        habitId: log.actionId,
      }))
    : [];

  const openEdit = () => {
    if (!activeJourney) return;
    setTitleDraft(activeJourney.title);
    setTimeframeDraft(activeJourney.timeframe);
    setWhyDraft(activeJourney.whyImportant);
    setEditing(true);
  };

  const saveEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!titleDraft.trim()) return;
    editActiveJourney(titleDraft, timeframeDraft, whyDraft);
    setEditing(false);
    toast.success("تغییرات هدف ذخیره شد.");
  };

  return (
    <AppShell title="مسیر من" subtitle="پیشرفت واقعی بر اساس قدم‌های ثبت‌شده تو">
      <div className="mx-auto max-w-2xl space-y-6">
        {showPlanner && (!activeJourney || activeJourney.status === "completed") ? (
            <GoalJourneyWizard
              initialGoalText={futureGoals.find((goal) => goal.id === selectedFutureId)?.title ?? ""}
              onCancel={() => { setShowPlanner(false); setSelectedFutureId(null); }}
              onConfirm={(answers, plan) => {
                const created = selectedFutureId
                  ? startFutureGoal(selectedFutureId, answers, plan)
                  : startJourney(answers, plan);
                if (!created) { toast.error("هدف فعلی حفظ شد؛ ابتدا آن را تکمیل کن."); return; }
                setShowPlanner(false);
                setSelectedFutureId(null);
                toast.success("هدف فعال جدید ساخته شد.");
              }}
            />
        ) : !activeJourney ? (
            <section className="flex min-h-[58svh] flex-col items-center justify-center py-8 text-center" aria-labelledby="empty-path-title">
              <img
                src={TELMAH_ILLUSTRATIONS.journaling.src}
                alt={TELMAH_ILLUSTRATIONS.journaling.alt}
                className="mb-6 size-36 rounded-2xl object-cover md:size-44"
              />
              <h2 id="empty-path-title" className="text-xl font-bold leading-9">
                {completedJourneys.length > 0 ? "جا برای یک مسیر تازه هست" : "مسیرت از یک هدف شروع می‌شود"}
              </h2>
              <p className="mt-3 max-w-xs text-sm leading-7 text-muted-foreground">
                {completedJourneys.length > 0
                  ? "هر وقت آماده‌ای، هدف بعدی‌ات را انتخاب کن."
                  : "هنوز هدفی ثبت نکردی؛ هر وقت آماده‌ای، اولین قدم را بردار."}
              </p>
              <Button className="mt-6" onClick={() => setShowPlanner(true)}>
                <Plus className="size-4" />
                {completedJourneys.length > 0 ? "ثبت هدف جدید" : "ثبت اولین هدف"}
                <ArrowLeft className="size-4" />
              </Button>
            </section>
        ) : (
          <section className="telmah-card space-y-5 p-5">
            <div className="flex items-start gap-4">
              <img
                src={TELMAH_ILLUSTRATIONS[activeJourney.plan.illustration].src}
                alt={TELMAH_ILLUSTRATIONS[activeJourney.plan.illustration].alt}
                className="size-16 shrink-0 rounded-2xl object-cover"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-xs text-muted-foreground">
                  {activeJourney.status === "completed"
                    ? "تکمیل‌شده"
                    : activeJourney.status === "paused"
                      ? "متوقف‌شده (استراحت)"
                      : "هدف فعال"}
                  {" · "}
                  {activeJourney.timeframe}
                </p>
                <h2 className="text-base font-bold">{activeJourney.title}</h2>
                {activeJourney.whyImportant && (
                  <p className="text-xs leading-6 text-muted-foreground">
                    چرایی من: {activeJourney.whyImportant}
                  </p>
                )}
              </div>
            </div>

            {stats && (
              <div className="space-y-2 rounded-2xl bg-cream/70 p-4">
                <div className="flex items-center justify-between text-xs">
                  <span>
                    {toPersianDigits(stats.completedSteps)} از {toPersianDigits(stats.targetSteps)}{" "}
                    اقدام ثبت‌شده · {toPersianDigits(stats.activeDays)} روز فعال
                  </span>
                  <strong className="text-primary">{toPersianDigits(stats.percent)}٪</strong>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-sage-light">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${stats.percent}%` }}
                  />
                </div>
              </div>
            )}

            {editing ? (
              <form onSubmit={saveEdit} className="space-y-3 border-t border-border pt-4">
                <input
                  className="telmah-input"
                  required
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  placeholder="عنوان هدف"
                />
                <input
                  className="telmah-input"
                  value={timeframeDraft}
                  onChange={(e) => setTimeframeDraft(e.target.value)}
                  placeholder="بازه زمانی"
                />
                <input
                  className="telmah-input"
                  value={whyDraft}
                  onChange={(e) => setWhyDraft(e.target.value)}
                  placeholder="چرا این هدف برایت مهم است؟"
                />
                <div className="flex gap-2">
                  <Button type="submit" size="sm">
                    ذخیره
                  </Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(false)}>
                    انصراف
                  </Button>
                </div>
              </form>
            ) : activeJourney.status === "completed" ? (
              <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                <Button size="sm" onClick={clearCompletedJourney}>
                  شروع یک هدف جدید
                </Button>
              </div>
            ) : (
              <div className="space-y-3 border-t border-border pt-4">
                <p className="text-xs text-muted-foreground">
                  در تلما هر بار فقط یک هدف فعال داریم تا با تمرکز و آرامش پیش بروی.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={openEdit}>
                    ویرایش هدف
                  </Button>
                  <Button size="sm" variant="outline" onClick={togglePauseJourney}>
                    {activeJourney.status === "paused" ? (
                      <>
                        <Play className="size-3.5" />
                        ادامه مسیر
                      </>
                    ) : (
                      <>
                        <Pause className="size-3.5" />
                        توقف و استراحت
                      </>
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      lightenActiveJourney();
                      toast.success("برنامه سبک‌تر شد.");
                    }}
                  >
                    <Feather className="size-3.5" />
                    سبک‌تر کردن برنامه
                  </Button>
                  {activeJourney.plan.actions.length < 3 && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        stepUpActiveJourney();
                        toast.success("یک قدم کوچک جدید به برنامه اضافه شد.");
                      }}
                    >
                      <Plus className="size-3.5" />
                      آماده‌ام یک قدم بیشتر بردارم
                    </Button>
                  )}
                  <Button
                    size="sm"
                    onClick={() => {
                      completeActiveJourney();
                      toast.success("تبریک! هدفت با موفقیت تکمیل شد.");
                    }}
                  >
                    <CheckCircle2 className="size-3.5" />
                    تکمیل هدف
                  </Button>
                </div>

                <div className="pt-2">
                  {confirmDelete ? (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span>هدف فعال حذف شود تا بتوانی مسیر تازه‌ای شروع کنی؟</span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          deleteActiveJourney();
                          setConfirmDelete(false);
                          toast.success("هدف فعال حذف شد.");
                        }}
                      >
                        تأیید حذف
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(false)}>
                        نگه داشتن
                      </Button>
                    </div>
                  ) : (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-xs text-muted-foreground"
                      onClick={() => setConfirmDelete(true)}
                    >
                      <Trash2 className="size-3.5" />
                      حذف هدف فعال
                    </Button>
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {!showPlanner && <FutureGoals onSelect={(id) => { setSelectedFutureId(id); setShowPlanner(true); window.scrollTo({ top: 0, behavior: "smooth" }); }} />}

        {activeJourney && activeJourney.logs.length > 0 && (
          <section className="space-y-3">
            <h3 className="text-sm font-bold">قدم‌های ثبت‌شده اخیر</h3>
            <div className="divide-y divide-border rounded-2xl border border-border bg-card px-4">
              {activeJourney.logs.slice(0, 8).map((log) => (
                <div key={log.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                  <span>{log.actionTitle}</span>
                  <span className="shrink-0 text-muted-foreground">
                    {formatJalaliDate(new Date(`${log.date}T12:00:00Z`))}
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeJourney && (
          <ProgressReports habits={reportHabits} activities={reportActivities} today={today} />
        )}

        {completedJourneys.length > 0 && (
          <section className="space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-bold">
              <Award className="size-4 text-gold" />
              هدف‌های تکمیل‌شده من
            </h3>
            <div className="space-y-2">
              {completedJourneys.map((item) => (
                <div key={item.id} className="telmah-card flex items-center justify-between p-4 text-xs">
                  <span className="font-semibold">{item.title}</span>
                  <span className="text-muted-foreground">
                    {toPersianDigits(item.logs.length)} اقدام ثبت‌شده
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
