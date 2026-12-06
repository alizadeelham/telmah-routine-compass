import { createFileRoute, useNavigate } from "@tanstack/react-router";
import telmahLogo from "@/assets/telmah-logo.png.asset.json";
import { GoalJourneyWizard } from "@/components/GoalJourneyWizard";
import { useTelmah } from "@/lib/telmah-store";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "شروع مسیر | تلماه" },
      {
        name: "description",
        content: "هدفت را به زبان خودت بنویس و با چند سؤال کوتاه یک برنامه سبک و قابل انجام بساز.",
      },
      { property: "og:title", content: "شروع مسیر | تلماه" },
      { property: "og:description", content: "طراحی مسیر یک هدف فعال در تلماه." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OnboardingPage,
});

function OnboardingPage() {
  const navigate = useNavigate();
  const { startJourney } = useTelmah();

  return (
    <div className="telmah-surface flex min-h-screen flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src={telmahLogo.url} alt="تلماه" className="h-9 w-9 rounded-xl object-cover" />
            <span className="text-base font-bold">تلماه</span>
          </div>
        </div>
        <GoalJourneyWizard
          onConfirm={(answers, plan) => {
            startJourney(answers, plan);
            void navigate({ to: "/home" });
          }}
        />
      </div>
    </div>
  );
}
