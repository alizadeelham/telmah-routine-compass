import { useState } from "react";
import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { AIHabitCoach } from "@/components/AIHabitCoach";
import { HabitEditor } from "@/components/HabitEditor";
import type { Habit } from "@/data/telmah-mock";
import { formatJalaliDate } from "@/lib/persian";
import { useTelmah } from "@/lib/telmah-store";

export function HabitDetails({ habit }: { habit: Habit }) {
  const { activities } = useTelmah();
  const [open, setOpen] = useState(false);
  const history = activities
    .filter((a) => a.habitId === habit.id)
    .sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="size-9 shrink-0"
        title="جزئیات و سوابق عادت"
        aria-label={`جزئیات ${habit.title}`}
        onClick={() => setOpen(true)}
      >
        <Info />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent dir="rtl" className="max-h-[85dvh] overflow-y-auto">
          <DialogTitle>{habit.title}</DialogTitle>
          <DialogDescription>{habit.description || habit.frequencyLabel}</DialogDescription>
          <AIHabitCoach
            title="همراه عادت تو"
            message="قرار نیست همیشه همه‌چیز طبق برنامه پیش بره؛ اگر نیاز داری، می‌تونی برنامه این عادت را با شرایط امروزت هماهنگ کنی."
            allowConversation
            editAction={<HabitEditor habit={habit} />}
          />
          <details open>
            <summary className="cursor-pointer text-sm font-bold">سوابق این عادت</summary>
            <div className="mt-3 space-y-2 text-xs text-muted-foreground">
              {history.length ? (
                history.map((a) => (
                  <p key={a.id}>
                    {formatJalaliDate(new Date(`${a.date}T12:00:00Z`))} · انجام شد
                    {a.legacy ? " · سابقه نسخه قبلی" : ""}
                  </p>
                ))
              ) : (
                <p>هنوز فعالیتی برای این عادت ثبت نشده.</p>
              )}
            </div>
          </details>
        </DialogContent>
      </Dialog>
    </>
  );
}
