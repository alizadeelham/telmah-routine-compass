import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AIFrame } from "@/components/AIFrame";
import { INTEREST_OPTIONS, type InterestId } from "@/data/telmah-mock";
import { PERSIAN_WEEKDAYS } from "@/lib/persian";
import { suggestGoal, type GoalSuggestion } from "@/lib/telmah-ai-mock";

export function AIGoalSetter({
  onAccept,
  initialAspiration = "",
  category = "mindfulness",
}: {
  onAccept: (suggestion: GoalSuggestion) => void;
  initialAspiration?: string;
  category?: InterestId;
}) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [aspiration, setAspiration] = useState(initialAspiration);
  const [area, setArea] = useState(category);
  const [minutes, setMinutes] = useState(5);
  const [plan, setPlan] = useState<GoalSuggestion | null>(null);
  const [editing, setEditing] = useState(false);
  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          setAspiration(initialAspiration);
          setArea(category);
          setStep(1);
          setPlan(null);
          setEditing(false);
          setOpen(true);
        }}
      >
        <Sparkles />
        کمک تلماه برای هدف‌گذاری
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent dir="rtl" className="max-h-[85dvh] overflow-y-auto">
          <DialogTitle>یک هدف کوچک، با کمک تلماه</DialogTitle>
          <DialogDescription>پیشنهاد نمونه است؛ انتخاب و تأیید نهایی با توست.</DialogDescription>
          {step === 1 && (
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (aspiration.trim()) setStep(2);
              }}
            >
              <label className="block space-y-2 text-sm">
                <span>دوست داری چه چیزی را بهتر کنی؟</span>
                <textarea
                  className="telmah-input"
                  required
                  rows={3}
                  value={aspiration}
                  onChange={(e) => setAspiration(e.target.value)}
                  placeholder="می‌خوام آرامش ذهنی بیشتری داشته باشم"
                />
              </label>
              <label className="block space-y-2 text-sm">
                <span>حوزه مورد علاقه</span>
                <select
                  className="telmah-input"
                  value={area}
                  onChange={(e) => setArea(e.target.value as InterestId)}
                >
                  {INTEREST_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
              <Button type="submit" disabled={!aspiration.trim()}>
                ادامه
              </Button>
            </form>
          )}
          {step === 2 && (
            <div className="space-y-4">
              <p className="text-sm leading-7">
                برای «{aspiration}»، چند دقیقه در یک روز معمولی برات قابل انجامه؟
              </p>
              <div className="flex gap-2">
                {[2, 5, 10].map((n) => (
                  <Button
                    key={n}
                    variant={minutes === n ? "secondary" : "outline"}
                    aria-pressed={minutes === n}
                    onClick={() => setMinutes(n)}
                  >
                    {new Intl.NumberFormat("fa-IR").format(n)} دقیقه
                  </Button>
                ))}
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setStep(1)}>
                  قبلی
                </Button>
                <Button
                  onClick={() => {
                    setPlan(suggestGoal({ aspiration, category: area, minutes }));
                    setStep(3);
                  }}
                >
                  دیدن پیشنهاد
                </Button>
              </div>
            </div>
          )}
          {step === 3 && plan && (
            <div className="space-y-4">
              <AIFrame title="پیشنهاد هدف و عادت">
                {editing ? (
                  <div className="space-y-3">
                    <label className="block text-xs">
                      عنوان هدف
                      <input
                        className="telmah-input mt-1"
                        value={plan.title}
                        onChange={(e) => setPlan({ ...plan, title: e.target.value })}
                      />
                    </label>
                    <label className="block text-xs">
                      عادت کوچک
                      <input
                        className="telmah-input mt-1"
                        value={plan.habitTitle}
                        onChange={(e) => setPlan({ ...plan, habitTitle: e.target.value })}
                      />
                    </label>
                    <label className="block text-xs">
                      زمان دلخواه
                      <input
                        className="telmah-input mt-1"
                        value={plan.description}
                        onChange={(e) => setPlan({ ...plan, description: e.target.value })}
                      />
                    </label>
                    <fieldset>
                      <legend className="mb-2 text-xs">روزهای هفته</legend>
                      <div className="grid grid-cols-2 gap-2">
                        {PERSIAN_WEEKDAYS.map((day, index) => (
                          <label key={day} className="flex items-center gap-2 text-xs">
                            <input
                              type="checkbox"
                              className="accent-primary"
                              checked={plan.scheduledDays.includes(index)}
                              onChange={(e) =>
                                setPlan({
                                  ...plan,
                                  scheduledDays: e.target.checked
                                    ? [...plan.scheduledDays, index].sort()
                                    : plan.scheduledDays.filter((d) => d !== index),
                                })
                              }
                            />
                            {day}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  </div>
                ) : (
                  <>
                    <p className="font-semibold">{plan.title}</p>
                    <p>{plan.habitTitle}</p>
                    <p className="text-xs text-muted-foreground">
                      {plan.scheduledDays.map((d) => PERSIAN_WEEKDAYS[d]).join("، ")} ·{" "}
                      {plan.description}
                    </p>
                  </>
                )}
              </AIFrame>
              <div className="flex flex-wrap gap-2">
                <Button
                  disabled={
                    !plan.title.trim() || !plan.habitTitle.trim() || !plan.scheduledDays.length
                  }
                  onClick={() => {
                    onAccept(plan);
                    setOpen(false);
                  }}
                >
                  تأیید و شروع
                </Button>
                <Button variant="outline" onClick={() => setEditing((v) => !v)}>
                  {editing ? "پایان ویرایش" : "ویرایش پیشنهاد"}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setPlan(
                      suggestGoal({ aspiration, category: area, minutes, alternative: true }),
                    );
                    setEditing(false);
                  }}
                >
                  پیشنهاد جدید
                </Button>
              </div>
            </div>
          )}
          <Button variant="link" className="justify-start p-0" onClick={() => setOpen(false)}>
            بدون پیشنهاد ادامه می‌دهم
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
