import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TELMAH_ILLUSTRATIONS } from "@/lib/telmah-illustrations";
import {
  buildInitialPlan,
  detectGoalDomain,
  discoveryPromptsForDomain,
  domainLabel,
  SAMPLE_GOAL_PROMPTS,
  type GoalDiscoveryAnswers,
  type JourneyPlan,
} from "@/lib/telmah-journey";
import { toPersianDigits } from "@/lib/persian";

export function GoalJourneyWizard({
  onConfirm,
  onCancel,
  initialGoalText = "",
}: {
  onConfirm: (answers: GoalDiscoveryAnswers, plan: JourneyPlan) => void;
  onCancel?: () => void;
  initialGoalText?: string;
}) {
  const [step, setStep] = useState(1);
  const [goalText, setGoalText] = useState(initialGoalText);
  const [showAllSamples, setShowAllSamples] = useState(false);
  const [desiredOutcome, setDesiredOutcome] = useState("");
  const [whyImportant, setWhyImportant] = useState("");
  const [currentState, setCurrentState] = useState("");
  const [timeframe, setTimeframe] = useState("۳ ماه آینده");
  const [timeAndEnergy, setTimeAndEnergy] = useState("روزی ۱۵ تا ۲۰ دقیقه با انرژی متوسط");
  const [constraints, setConstraints] = useState("");
  const [concernsOrBeliefs, setConcernsOrBeliefs] = useState("");
  const [customFeedback, setCustomFeedback] = useState("");
  const [plan, setPlan] = useState<JourneyPlan | null>(null);

  const domain = detectGoalDomain(goalText);
  const hints = discoveryPromptsForDomain(domain);

  const currentAnswers = (): GoalDiscoveryAnswers => ({
    goalText: goalText.trim(),
    domain,
    desiredOutcome: desiredOutcome.trim(),
    whyImportant: whyImportant.trim(),
    timeframe: timeframe.trim() || "در بازه دلخواه من",
    currentState: currentState.trim(),
    timeAndEnergy: timeAndEnergy.trim(),
    constraints: constraints.trim(),
    concernsOrBeliefs: concernsOrBeliefs.trim(),
  });

  const goNext = () => {
    if (step === 5) {
      setPlan(buildInitialPlan(currentAnswers()));
      setStep(6);
      return;
    }
    setStep((s) => s + 1);
  };

  const refinePlan = (mode: "lighter" | "shorter" | "custom") => {
    setPlan(buildInitialPlan(currentAnswers(), mode, customFeedback));
    if (mode === "custom") setCustomFeedback("");
  };

  return (
    <div className="telmah-card space-y-5 p-4 sm:p-5 md:p-7">
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          {step < 6
            ? `شناخت مسیر · قدم ${toPersianDigits(step)} از ${toPersianDigits(5)}`
            : "پیشنهاد برنامه کلی تو"}
        </span>
        {goalText.trim() && (
          <span className="rounded-full bg-sage-light px-2.5 py-0.5 text-[11px] text-foreground">
            {domainLabel(domain)}
          </span>
        )}
      </div>

      <div className="flex gap-1.5">
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div
            key={n}
            className={`h-1.5 flex-1 rounded-full ${n <= step ? "bg-primary" : "bg-sage-light"}`}
          />
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold leading-8">این روزها چه هدفی داری؟</h2>
          <p className="text-xs leading-6 text-muted-foreground">
            به زبان خودت بنویس؛ فعلاً روی یک هدف تمرکز می‌کنیم.
          </p>
          <textarea
            aria-label="هدف من"
            rows={2}
            value={goalText}
            onChange={(e) => setGoalText(e.target.value)}
            placeholder="مثلاً: می‌خواهم زبان انگلیسی‌ام را تقویت کنم."
            className="telmah-input resize-none leading-7"
          />
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">برای الهام گرفتن:</p>
            <div id="goal-samples" className="grid max-h-48 gap-2 overflow-y-auto overscroll-contain p-0.5" role="group" aria-label="نمونه‌های هدف">
              {(showAllSamples ? SAMPLE_GOAL_PROMPTS : SAMPLE_GOAL_PROMPTS.slice(0, 2)).map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setGoalText(sample)}
                  aria-pressed={goalText === sample}
                  className={`flex min-h-11 items-center justify-between gap-2 rounded-xl border px-3 py-2 text-right text-xs leading-6 transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring ${goalText === sample ? "border-primary bg-sage-light text-foreground" : "border-border bg-cream/70 hover:bg-sage-light"}`}
                >
                  <span>{sample}</span>
                  {goalText === sample && <Check className="size-4 shrink-0 text-primary" />}
                </button>
              ))}
            </div>
            <Button type="button" variant="ghost" size="sm" className="min-h-11 text-xs text-primary" aria-expanded={showAllSamples} aria-controls="goal-samples" onClick={() => setShowAllSamples((shown) => !shown)}>
              {showAllSamples ? "نمونه‌های کمتر" : "نمونه‌های بیشتر"}
              {showAllSamples ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
            </Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold">دقیقاً چه نتیجه‌ای می‌خواهی و چرا برایت مهم است؟</h2>
          <label className="block space-y-1.5 text-xs">
            <span className="text-muted-foreground">نتیجه دلخواه تو</span>
            <input
              className="telmah-input"
              value={desiredOutcome}
              onChange={(e) => setDesiredOutcome(e.target.value)}
              placeholder={hints.outcomeHint}
            />
          </label>
          <label className="block space-y-1.5 text-xs">
            <span className="text-muted-foreground">چرا این هدف برایت ارزشمند است؟</span>
            <input
              className="telmah-input"
              value={whyImportant}
              onChange={(e) => setWhyImportant(e.target.value)}
              placeholder="مثلاً چون باعث حس آرامش، اعتمادبه‌نفس یا پیشرفت در زندگی‌ام می‌شود"
            />
          </label>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold">الان در چه وضعیتی هستی و چه بازه‌ای واقع‌بینانه است؟</h2>
          <label className="block space-y-1.5 text-xs">
            <span className="text-muted-foreground">وضعیت فعلی تو</span>
            <input
              className="telmah-input"
              value={currentState}
              onChange={(e) => setCurrentState(e.target.value)}
              placeholder={hints.currentStateHint}
            />
          </label>
          <label className="block space-y-1.5 text-xs">
            <span className="text-muted-foreground">بازه زمانی واقع‌بینانه</span>
            <input
              className="telmah-input"
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              placeholder="مثلاً ۳ ماه آینده"
            />
          </label>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold">روزانه چقدر زمان و انرژی داری؟</h2>
          <label className="block space-y-1.5 text-xs">
            <span className="text-muted-foreground">زمان و انرژی در دسترس</span>
            <input
              className="telmah-input"
              value={timeAndEnergy}
              onChange={(e) => setTimeAndEnergy(e.target.value)}
              placeholder="مثلاً روزی ۱۵ دقیقه در عصر"
            />
          </label>
          <label className="block space-y-1.5 text-xs">
            <span className="text-muted-foreground">محدودیت‌ها یا امکاناتت (اختیاری)</span>
            <input
              className="telmah-input"
              value={constraints}
              onChange={(e) => setConstraints(e.target.value)}
              placeholder="مثلاً مشغله کاری زیاد، یا دسترسی به پارک نزدیک خانه"
            />
          </label>
        </div>
      )}

      {step === 5 && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold">چه نگرانی یا باوری ممکن است در مسیر کنارت باشد؟</h2>
          <p className="text-xs leading-6 text-muted-foreground">
            این پاسخ کمک می‌کند تمرین کوتاه خودآگاهی و آرام‌سازی را متناسب با حس و حال تو انتخاب کنیم.
          </p>
          <textarea
            aria-label="نگرانی‌ها و باورها"
            rows={2}
            value={concernsOrBeliefs}
            onChange={(e) => setConcernsOrBeliefs(e.target.value)}
            placeholder={hints.concernsHint}
            className="telmah-input resize-none leading-7"
          />
        </div>
      )}

      {step === 6 && plan && (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-2xl bg-cream/70 p-4">
            <img
              src={TELMAH_ILLUSTRATIONS[plan.illustration].src}
              alt={TELMAH_ILLUSTRATIONS[plan.illustration].alt}
              className="size-16 shrink-0 rounded-2xl object-cover"
            />
            <div className="space-y-1">
              <p className="text-[11px] text-muted-foreground">
                پیشنهاد نمونه · بدون اتصال به هوش مصنوعی واقعی
              </p>
              <h2 className="text-base font-bold">{goalText}</h2>
              <p className="text-xs leading-6 text-muted-foreground">{plan.summary}</p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-primary">
              اقدام‌های کوچک روزانه ({plan.phaseLabel})
            </p>
            {plan.actions.map((action) => (
              <div key={action.id} className="rounded-xl border border-border bg-background p-3">
                <p className="text-sm font-semibold">{action.title}</p>
                <p className="mt-1 text-xs leading-6 text-muted-foreground">{action.description}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-xl bg-sage-light/45 p-3">
              <img
                src={TELMAH_ILLUSTRATIONS[plan.mindfulness.illustration].src}
                alt={TELMAH_ILLUSTRATIONS[plan.mindfulness.illustration].alt}
                className="size-12 shrink-0 rounded-xl object-cover"
              />
              <div>
                <p className="text-[11px] font-semibold text-primary">خودآگاهی و سلامت روان</p>
                <p className="mt-0.5 text-xs font-semibold">{plan.mindfulness.title}</p>
                <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                  {plan.mindfulness.description}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl bg-gold-soft/55 p-3">
              <img
                src={TELMAH_ILLUSTRATIONS[plan.lifestyle.illustration].src}
                alt={TELMAH_ILLUSTRATIONS[plan.lifestyle.illustration].alt}
                className="size-12 shrink-0 rounded-xl object-cover"
              />
              <div>
                <p className="text-[11px] font-semibold text-foreground">مراقبت ساده از جسم</p>
                <p className="mt-0.5 text-xs font-semibold">{plan.lifestyle.title}</p>
                <p className="mt-1 text-[11px] leading-5 text-muted-foreground">
                  {plan.lifestyle.description}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2 border-t border-border pt-3">
            <p className="text-xs text-muted-foreground">
              قبل از شروع، می‌خواهی برنامه را تغییر دهی؟
            </p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="outline" onClick={() => refinePlan("lighter")}>
                سبک‌ترش کن
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => refinePlan("shorter")}>
                زمانش کمتر بشه
              </Button>
            </div>
            <div className="flex gap-2">
              <input
                className="telmah-input flex-1 text-xs"
                value={customFeedback}
                onChange={(e) => setCustomFeedback(e.target.value)}
                placeholder="یا بازخوردت را بنویس..."
              />
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={!customFeedback.trim()}
                onClick={() => refinePlan("custom")}
              >
                اعمال بازخورد
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="sticky bottom-[var(--wizard-bottom,0px)] z-10 -mx-4 -mb-4 flex items-center justify-between gap-3 rounded-b-2xl border-t border-border bg-card px-4 py-3 sm:-mx-5 sm:-mb-5 sm:px-5 md:-mx-7 md:-mb-7 md:px-7">
        {step > 1 ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => setStep((s) => s - 1)}>
            <ArrowRight className="size-4" />
            قبلی
          </Button>
        ) : onCancel ? (
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            انصراف
          </Button>
        ) : (
          <span />
        )}

        {step < 6 ? (
          <Button type="button" className="min-h-12 flex-1 text-sm sm:max-w-xs" disabled={step === 1 && !goalText.trim()} onClick={goNext}>
            {step === 5 ? (
              <>
                <Sparkles className="size-4" />
                دیدن برنامه پیشنهادی
              </>
            ) : (
              <>
                ادامه
                <ArrowLeft className="size-4" />
              </>
            )}
          </Button>
        ) : (
          <Button
            type="button"
            className="min-h-12 flex-1 text-sm sm:max-w-xs"
            onClick={() => plan && onConfirm(currentAnswers(), plan)}
          >
            <Check className="size-4" />
            تأیید و شروع مسیر
          </Button>
        )}
      </div>
    </div>
  );
}