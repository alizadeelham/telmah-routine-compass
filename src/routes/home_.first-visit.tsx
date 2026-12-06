import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { HomeEmptyState } from "@/components/HomeEmptyState";
import { formatJalaliDate } from "@/lib/persian";

export const Route = createFileRoute("/home_/first-visit")({
  head: () => ({
    meta: [
      { title: "اولین قدم در خانه | تلماه" },
      {
        name: "description",
        content: "خانه تلماه در آغاز مسیر؛ اولین عادت کوچک خودت را بساز و به ریتم خودت پیش برو.",
      },
      { property: "og:title", content: "اولین قدم در خانه | تلماه" },
      { property: "og:description", content: "شروع آرام مسیر شخصی با ساخت اولین عادت در تلماه." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FirstVisitHome,
});

function FirstVisitHome() {
  const navigate = useNavigate();
  return (
    <AppShell title="به خانه تلماه خوش اومدی" subtitle={formatJalaliDate()}>
      <HomeEmptyState
        onHabitSaved={() => {
          void navigate({ to: "/home" });
        }}
      />
    </AppShell>
  );
}
