import { useState, type FormEvent } from "react";
import { Award, Check, Lock, Plus, SlidersHorizontal, Target } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Goal } from "@/data/telmah-mock";
import { goalStats, linkedHabits } from "@/lib/activity-progress";
import { toPersianDigits } from "@/lib/persian";
import { useTelmah } from "@/lib/telmah-store";

export function GoalCard({ goal }: { goal: Goal }) {
  const {
    habits,
    activities,
    milestones,
    logGoalActivity,
    addMilestone,
    completeMilestone,
    setGoalPlan,
    editGoal,
    pauseGoal,
    deleteGoal,
  } = useTelmah();
  const stats = goalStats(goal, habits, activities, milestones);
  const [mode, setMode] = useState<"activity" | "milestone" | "plan" | null>(null);
  const [goalTitle, setGoalTitle] = useState(goal.title);
  const [goalTarget, setGoalTarget] = useState(goal.targetLabel);
  const [isPrivate, setIsPrivate] = useState(goal.isPrivate);
  const [expanded, setExpanded] = useState(false);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [target, setTarget] = useState(stats.target);
  const [habitIds, setHabitIds] = useState(linkedHabits(goal, habits));
  const open = (next: "activity" | "milestone" | "plan") => {
    setGoalTitle(goal.title);
    setGoalTarget(goal.targetLabel);
    setIsPrivate(goal.isPrivate);
    setTitle("");
    setNote("");
    setTarget(stats.target);
    setHabitIds(linkedHabits(goal, habits));
    setMode(next);
    setConfirmDelete(false);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (mode === "plan") {
      if (!Number.isInteger(target) || target < 1) return;
      setGoalPlan(goal.id, target, habitIds);
      editGoal(goal.id, goalTitle, goalTarget, isPrivate);
    } else if (!title.trim()) return;
    else if (mode === "activity") logGoalActivity(goal.id, title);
    else addMilestone(goal.id, title, note);
    setMode(null);
    toast.success(
      mode === "milestone"
        ? "نقطه عطف به مسیر هدف اضافه شد."
        : mode === "plan"
          ? "برنامه هدف ذخیره شد."
          : "فعالیت موفق ثبت شد.",
    );
  };
  const relatedNames = habits
    .filter((h) => linkedHabits(goal, habits).includes(h.id))
    .map((h) => h.title);
  return (
    <article className="telmah-card flex flex-col p-4" aria-label={goal.title}>
      <div className="flex items-start justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {goal.paused ? "متوقف‌شده · " : ""}
          {goal.targetLabel}
        </span>
        {goal.isPrivate && (
          <span className="inline-flex shrink-0 items-center gap-1">
            <Lock className="size-3" />
            خصوصی
          </span>
        )}
      </div>
      <h3 className="mt-3 min-h-12 text-sm font-bold leading-6">{goal.title}</h3>
      <div className="mt-4 flex items-center justify-between text-xs">
        <span>پیشرفت واقعی</span>
        <strong className="text-primary">{toPersianDigits(stats.progress)}٪</strong>
      </div>
      <div
        role="progressbar"
        aria-label={`پیشرفت ${goal.title}`}
        aria-valuenow={stats.progress}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-2 h-2 overflow-hidden rounded-full bg-sage-light"
      >
        <div
          className="h-full rounded-full bg-primary transition-all"
          style={{ width: `${stats.progress}%` }}
        />
      </div>
      <div className="mt-3 space-y-1 text-xs leading-6 text-muted-foreground">
        <p>
          {toPersianDigits(Math.min(stats.count, stats.target))} از {toPersianDigits(stats.target)}{" "}
          فعالیت · {toPersianDigits(stats.done)} از {toPersianDigits(stats.steps.length)} نقطه عطف
        </p>
        <p>عادت‌های مرتبط: {relatedNames.join("، ") || "هنوز عادتی مرتبط نشده"}</p>
      </div>
      <Button
        variant="link"
        size="sm"
        className="mt-2 justify-start p-0"
        aria-expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
      >
        {expanded ? "بستن جزئیات" : "نقاط عطف و جزئیات"}
      </Button>
      {expanded && (
        <div className="mt-3 space-y-2 border-t border-border pt-3">
          {stats.steps.map((step) => (
            <div key={step.id} className="flex items-start gap-2 text-xs leading-5">
              <Button
                variant="ghost"
                size="icon"
                className="size-6 shrink-0"
                aria-label={`تکمیل ${step.title}`}
                disabled={step.completed !== false || goal.paused}
                onClick={() => completeMilestone(step.id)}
              >
                {step.completed !== false ? (
                  <Check className="text-primary" />
                ) : (
                  <span className="size-4 rounded-full border border-sage" />
                )}
              </Button>
              <span
                className={step.completed !== false ? "text-foreground" : "text-muted-foreground"}
              >
                {step.title}
              </span>
            </div>
          ))}
        </div>
      )}
      <div className="mt-auto flex flex-wrap gap-1 pt-4">
        <Button
          size="sm"
          variant="secondary"
          disabled={goal.paused}
          onClick={() => open("activity")}
        >
          <Plus />
          ثبت فعالیت
        </Button>
        {expanded && (
          <Button
            disabled={goal.paused}
            size="sm"
            variant="ghost"
            onClick={() => open("milestone")}
          >
            <Award />
            نقطه عطف
          </Button>
        )}
        <Button
          size="icon"
          variant="ghost"
          className="size-8"
          title="برنامه هدف و عادت‌های مرتبط"
          aria-label={`برنامه ${goal.title}`}
          onClick={() => open("plan")}
        >
          <SlidersHorizontal />
        </Button>
      </div>
      <Dialog
        open={mode !== null}
        onOpenChange={(value) => {
          if (!value) setMode(null);
        }}
      >
        <DialogContent dir="rtl">
          <DialogTitle className="flex items-center gap-2">
            <Target className="size-5 text-primary" />
            {mode === "milestone"
              ? "نقطه عطف جدید"
              : mode === "plan"
                ? "برنامه هدف"
                : "ثبت فعالیت موفق"}
          </DialogTitle>
          <DialogDescription>{goal.title}</DialogDescription>
          <form onSubmit={submit} className="space-y-4">
            {mode === "plan" ? (
              <>
                <label className="block space-y-2 text-sm">
                  <span>عنوان هدف</span>
                  <input
                    className="telmah-input"
                    required
                    value={goalTitle}
                    onChange={(e) => setGoalTitle(e.target.value)}
                  />
                </label>
                <label className="block space-y-2 text-sm">
                  <span>بازه زمانی</span>
                  <input
                    className="telmah-input"
                    value={goalTarget}
                    onChange={(e) => setGoalTarget(e.target.value)}
                  />
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    className="accent-primary"
                    type="checkbox"
                    checked={isPrivate}
                    onChange={(e) => setIsPrivate(e.target.checked)}
                  />
                  هدف خصوصی (فقط برای خودم)
                </label>
                <label className="block space-y-2 text-sm">
                  <span>تعداد فعالیت هدف‌گذاری‌شده</span>
                  <input
                    className="telmah-input"
                    type="number"
                    min={1}
                    max={10000}
                    required
                    value={target}
                    onChange={(e) => setTarget(Number(e.target.value))}
                  />
                </label>
                <fieldset className="space-y-3">
                  <legend className="mb-2 text-sm font-semibold">عادت‌های مرتبط</legend>
                  {habits
                    .filter((h) => !h.deletedOn)
                    .map((h) => (
                      <label key={h.id} className="flex items-center gap-2 text-sm">
                        <input
                          className="accent-primary"
                          type="checkbox"
                          checked={habitIds.includes(h.id)}
                          onChange={(e) =>
                            setHabitIds((prev) =>
                              e.target.checked ? [...prev, h.id] : prev.filter((id) => id !== h.id),
                            )
                          }
                        />
                        {h.title}
                      </label>
                    ))}
                </fieldset>
                <p className="text-xs leading-6 text-muted-foreground">
                  هر فعالیت مرتبط و هر نقطه عطف تکمیل‌شده یک قدم از برنامه هدف است.
                </p>
              </>
            ) : (
              <>
                <label className="block space-y-2 text-sm">
                  <span>{mode === "milestone" ? "عنوان نقطه عطف" : "چه کاری انجام دادی؟"}</span>
                  <input
                    className="telmah-input"
                    required
                    maxLength={200}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </label>
                {mode === "milestone" && (
                  <label className="block space-y-2 text-sm">
                    <span>یادداشت اختیاری</span>
                    <input
                      className="telmah-input"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                    />
                  </label>
                )}
              </>
            )}
            {mode === "plan" && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  pauseGoal(goal.id);
                  setMode(null);
                }}
              >
                {goal.paused ? "ادامه هدف" : "توقف هدف"}
              </Button>
            )}
            {mode === "plan" && (
              <div className="border-t border-border pt-3">
                {confirmDelete ? (
                  <div className="space-y-2">
                    <p className="text-xs leading-6">
                      هدف از مسیر حذف می‌شود؛ فعالیت‌ها و نقاط عطف قبلی در سوابق می‌مانند.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        deleteGoal(goal.id);
                        setMode(null);
                      }}
                    >
                      تأیید حذف هدف
                    </Button>
                    <Button type="button" variant="ghost" onClick={() => setConfirmDelete(false)}>
                      نگه داشتن
                    </Button>
                  </div>
                ) : (
                  <Button type="button" variant="ghost" onClick={() => setConfirmDelete(true)}>
                    حذف هدف
                  </Button>
                )}
              </div>
            )}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" onClick={() => setMode(null)}>
                انصراف
              </Button>
              <Button type="submit">{mode === "milestone" ? "افزودن نقطه عطف" : "ذخیره"}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </article>
  );
}
