import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import telmahLogo from "@/assets/telmah-logo.png.asset.json";
import { Button } from "@/components/ui/button";
import { INTEREST_OPTIONS, type InterestId } from "@/data/telmah-mock";
import { toPersianDigits } from "@/lib/persian";
import { useTelmah } from "@/lib/telmah-store";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "شروع مسیر | تلماه" },
      {
        name: "description",
        content: "پروفایل کوتاهت را بساز و اولین عادت کوچک مسیرت را انتخاب کن.",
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
  const [name, setName] = useState(user.name);
  const [interests, setInterests] = useState<InterestId[]>(user.interests);
  const [initialGoal, setInitialGoal] = useState("ساختن یک روتین صبحگاهی آرام و منظم");
  const [initialHabit, setInitialHabit] = useState(
    SUGGESTED_HABITS[0] ?? "۱۰ دقیقه مدیتیشن صبحگاهی",
  );

  const toggleInterest = (id: InterestId) => {
    setInterests((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleFinish = () => {
    completeOnboarding({ name, interests, initialGoal, initialHabit });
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
            قدم {toPersianDigits(step)} از {toPersianDigits(4)}
          </span>
        </div>

        <div className="mb-6 flex gap-2">
          {[1, 2, 3, 4].map((num) => (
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
              <h1 className="text-2xl font-bold">دوست داری با چه نامی صدات کنیم؟</h1>
              <p className="text-sm text-muted-foreground">
                این نام نمایشی تو در فضای همراهان است. هر زمان بخواهی می‌توانی تغییرش دهی.
              </p>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثلاً سارا رادمنش"
                className="w-full rounded-2xl border border-input bg-background px-4 py-3.5 text-sm outline-none focus:border-primary"
              />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h1 className="text-2xl font-bold">کدام حوزه‌ها برایت مهم‌ترند؟</h1>
              <p className="text-sm text-muted-foreground">
                چند مورد را انتخاب کن تا محتوا و گروه‌های مرتبط‌تری به تو نشان دهیم.
              </p>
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

          {step === 3 && (
            <div className="space-y-4">
              <h1 className="text-2xl font-bold">هدف اولیه تو در این فصل چیست؟</h1>
              <p className="text-sm text-muted-foreground">
                یک هدف ساده و واقع‌بینانه بنویس؛ لازم نیست بزرگ یا بی‌نقص باشد.
              </p>
              <textarea
                rows={3}
                value={initialGoal}
                onChange={(e) => setInitialGoal(e.target.value)}
                placeholder="مثلاً آرام‌تر شروع کردن صبح‌ها و خواب منظم‌تر"
                className="w-full resize-none rounded-2xl border border-input bg-background px-4 py-3 text-sm leading-7 outline-none focus:border-primary"
              />
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h1 className="text-2xl font-bold">یک عادت کوچک برای شروع انتخاب کن</h1>
              <p className="text-sm text-muted-foreground">
                بهترین عادت‌ها آن‌هایی هستند که انجام دادنشان ساده و دلپذیر باشد.
              </p>
              <div className="space-y-2">
                {SUGGESTED_HABITS.map((habit) => {
                  const active = initialHabit === habit;
                  return (
                    <Button
                      variant="ghost"
                      key={habit}
                      type="button"
                      onClick={() => setInitialHabit(habit)}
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

            {step < 4 ? (
              <Button
                variant="ghost"
                type="button"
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
