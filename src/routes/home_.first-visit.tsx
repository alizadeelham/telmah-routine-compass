import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { HomeEmptyState } from "@/components/HomeEmptyState";
import { formatJalaliDate } from "@/lib/persian";
import { useTelmah } from "@/lib/telmah-store";

export const Route = createFileRoute("/home_/first-visit")({
  head: () => ({
    meta: [
      { title: "اولین قدم در خانه | تلماه" },
      {
        name: "description",
        content: "خانه تلماه در آغاز مسیر؛ اولین هدف خودت را ثبت کن و با قدم‌های کوچک پیش برو.",
      },
      { property: "og:title", content: "اولین قدم در خانه | تلماه" },
      { property: "og:description", content: "شروع آرام مسیر شخصی با ثبت اولین هدف در تلماه." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FirstVisitHome,
});

function FirstVisitHome() {
  const navigate = useNavigate();
  const { startJourney } = useTelmah();
  return (
    <AppShell title="به خانه تلماه خوش اومدی" subtitle={formatJalaliDate()}>
      <HomeEmptyState
        onGoalConfirmed={(answers, plan) => {
          const created = startJourney(answers, plan);
          toast.success(
            created
              ? "اولین هدفت با قدم‌های سبک ثبت شد."
              : "هدف فعال قبلی تو حفظ شده است.",
          );
          void navigate({ to: "/home" });
        }}
      />
    </AppShell>
  );
}
