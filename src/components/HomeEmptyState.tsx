import { useState } from "react";
import telmahLogo from "@/assets/telmah-logo.png.asset.json";
import { GoalJourneyWizard } from "@/components/GoalJourneyWizard";
import { Button } from "@/components/ui/button";
import type { GoalDiscoveryAnswers, JourneyPlan } from "@/lib/telmah-journey";

export function HomeEmptyState({
  onGoalConfirmed,
}: {
  onGoalConfirmed: (answers: GoalDiscoveryAnswers, plan: JourneyPlan) => void;
}) {
  const [showWizard, setShowWizard] = useState(false);

  if (showWizard) {
    return (
      <div className="mx-auto max-w-xl">
        <GoalJourneyWizard onConfirm={onGoalConfirmed} />
      </div>
    );
  }

  return (
    <section className="mx-auto flex min-h-[60svh] max-w-sm flex-col items-center justify-center px-2 py-10 text-center">
      <img src={telmahLogo.url} alt="تلماه" className="mb-6 size-16 rounded-2xl object-cover" />
      <h2 className="text-xl font-bold leading-9">از یک هدف مشخص شروع کن</h2>
      <p className="mt-2 text-sm leading-7 text-muted-foreground">
        هنوز هدفی ثبت نکردی؛ هر وقت آماده‌ای اولین هدفت را ثبت کن.
      </p>
      <div className="mt-7">
        <Button onClick={() => setShowWizard(true)}>ثبت اولین هدف</Button>
      </div>
    </section>
  );
}
