import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import telmahLogo from "@/assets/telmah-logo.png.asset.json";
import { Button } from "@/components/ui/button";
import { AIGoalSetter } from "@/components/AIGoalSetter";
import type { GoalSuggestion } from "@/lib/telmah-ai-mock";
import { INTEREST_OPTIONS, type InterestId } from "@/data/telmah-mock";
import { toPersianDigits } from "@/lib/persian";
import { useTelmah } from "@/lib/telmah-store";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "شروع مسیر | تلماه" },
      {
        name: "description",
        content: "با یک حوزه، یک هدف و یک عادت کوچک مسیر رشد خودت را شروع کن.",
      },
      { property: "og:title", content: "شروع مسیر | تلماه" },
      { property: "og:description", content: "شروع مسیر رشد فردی در تلماه." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OnboardingPage,
});

const SUGGESTED_HABITS = [
  "۱۰ دقیقه مدیتیشن صبحگاهی",
  "۱۵ دقیقه مطالعه قبل از خواب",
  "۲۰ دقیقه پیاده‌روی روزانه",
  "نوشیدن ۸ لیوان آب",
  "نوشتن ۳ خط شکرگزاری",
];

function OnboardingPage() {
  const navigate = useNavigate();
  const { user, completeOnboarding } = useTelmah();
  const [step, setStep] = useState(1);
  const [acceptedPlan, setAcceptedPlan] = useState<GoalSuggestion | null>(null);

  const [interests, setInterests] = useState<InterestId[]>([user.interests[0] ?? "mindfulness"]);
  const [initialGoal, setInitialGoal] = useState("ساختن یک روتین صبحگاهی آرام و منظم");
  const [initialHabit, setInitialHabit] = useState(
    SUGGESTED_HABITS[0] ?? "۱۰ دقیقه مدیتیشن صبحگاهی",
  );

  const toggleInterest = (id: InterestId) => setInterests([id]);

  const handleFinish = () => {
    completeOnboarding({
      name: user.name,
      interests,
      initialGoal,
      initialHabit,
      ...(acceptedPlan
        ? { scheduledDays: acceptedPlan.scheduledDays, habitDescription: acceptedPlan.description }
        : {}),
    });
    void navigate({ to: "/home" });
  };

  return (
    <div className="telmah-surface flex min-h-screen flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src={telmahLogo.url} alt="تلماه" className="h-9 w-9 rounded-xl object-cover" />
            <span className="text-base font-bold">تلماه</span>
          </div>
          <span className="rounded-full bg-card px-3 py-1 text-xs text-muted-foreground border border-border">
            قدم {toPersianDigits(step)} از {toPersianDigits(3)}
          </span>
        </div>

        <div className="mb-6 flex gap-2">
          {[1, 2, 3].map((num) => (
            <div
              key={num}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                num <= step ? "bg-primary" : "bg-sage-light"
              }`}
            />
          ))}
        </div>

        <div className="telmah-card p-6 md:p-8">
          {step === 1 && (
            <div className="space-y-4">
              <h1 className="text-2xl font-bold">کدام حوزه برایت مهم‌تر است؟</h1>
              <p className="text-sm text-muted-foreground">یک حوزه را برای شروع مسیرت انتخاب کن.</p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {INTEREST_OPTIONS.map((opt) => {
                  const selected = interests.includes(opt.id);
                  return (
                    <Button
                      variant="ghost"
                      key={opt.id}
                      type="button"
                      onClick={() => toggleInterest(opt.id)}
                      className={`h-auto whitespace-normal flex items-center justify-between rounded-2xl border px-4 py-3 text-right text-sm transition-colors ${
                        selected
                          ? "border-primary bg-sage-light font-semibold text-foreground"
                          : "border-border bg-background text-muted-foreground hover:bg-cream"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {selected && <Check className="h-4 w-4 text-primary" />}
                    </Button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h1 className="text-2xl font-bold">هدف اولیه تو در این فصل چیست؟</h1>
              <p className="text-sm text-muted-foreground">
                یک هدف ساده و واقع‌بینانه بنویس؛ لازم نیست بزرگ یا بی‌نقص باشد.
              </p>
              <textarea
                aria-label="هدف اولیه"
                rows={3}
                value={initialGoal}
                onChange={(e) => setInitialGoal(e.target.value)}
                placeholder="مثلاً آرام‌تر شروع کردن صبح‌ها و خواب منظم‌تر"
                className="w-full resize-none rounded-2xl border border-input bg-background px-4 py-3 text-sm leading-7 outline-none focus:border-primary"
              />
              <AIGoalSetter
                initialAspiration={initialGoal}
                category={interests[0] ?? "mindfulness"}
                onAccept={(plan) => {
                  setAcceptedPlan(plan);
                  setInitialGoal(plan.title);
                  setInitialHabit(plan.habitTitle);
                  setStep(3);
                }}
              />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h1 className="text-2xl font-bold">یک عادت کوچک برای شروع انتخاب کن</h1>
              <p className="text-sm text-muted-foreground">
                بهترین عادت‌ها آن‌هایی هستند که انجام دادنشان ساده و دلپذیر باشد.
              </p>
              <div className="space-y-2">
                {acceptedPlan && (
                  <p className="border-s-2 border-s-sage ps-3 text-sm leading-7">
                    عادت انتخابی: {initialHabit} · {acceptedPlan.description}
                  </p>
                )}
                {SUGGESTED_HABITS.map((habit) => {
                  const active = initialHabit === habit;
                  return (
                    <Button
                      variant="ghost"
                      key={habit}
                      type="button"
                      onClick={() => {
                        setInitialHabit(habit);
                        setAcceptedPlan(null);
                      }}
                      className={`h-auto whitespace-normal flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-sm transition-colors ${
                        active
                          ? "border-primary bg-sage-light font-semibold"
                          : "border-border bg-background hover:bg-cream"
                      }`}
                    >
                      <span>{habit}</span>
                      {active && <Check className="h-4 w-4 text-primary" />}
                    </Button>
                  );
                })}
              </div>
              <label className="block space-y-2 text-sm">
                <span>یا عادت دلخواه خودت را بنویس</span>
                <input
                  className="telmah-input"
                  value={initialHabit}
                  onChange={(e) => {
                    setInitialHabit(e.target.value);
                    setAcceptedPlan(null);
                  }}
                />
              </label>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between gap-3">
            {step > 1 ? (
              <Button
                variant="ghost"
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="h-auto inline-flex items-center gap-1.5 rounded-2xl border border-border px-4 py-2.5 text-sm text-muted-foreground hover:bg-cream"
              >
                <ArrowRight className="h-4 w-4" />
                <span>قبلی</span>
              </Button>
            ) : (
              <span />
            )}

            {step < 3 ? (
              <Button
                variant="ghost"
                type="button"
                disabled={step === 2 && !initialGoal.trim()}
                onClick={() => setStep((s) => s + 1)}
                className="h-auto inline-flex items-center gap-1.5 rounded-2xl bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-95"
              >
                <span>ادامه</span>
                <ArrowLeft className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                variant="ghost"
                type="button"
                onClick={handleFinish}
                disabled={!initialHabit.trim()}
                className="h-auto inline-flex items-center gap-1.5 rounded-2xl bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-95"
              >
                <span>ورود به خانه تلماه</span>
                <ArrowLeft className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
