import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, HeartHandshake, Sparkles, Sprout } from "lucide-react";
import telmahLogo from "@/assets/telmah-logo.png.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "به تلماه خوش اومدی | رشد شخصی" },
      {
        name: "description",
        content: "هدف‌های کوچک بساز و نتیجه تلاش‌های خودت را ببین؛ با آرامش و بدون رقابت.",
      },
      { property: "og:title", content: "به تلماه خوش اومدی | تلماه" },
      {
        property: "og:description",
        content:
          "رشد خودت رو ببین، از نتیجه تلاش‌هات انگیزه بگیر و اگر خواستی، الهام‌بخش دیگران باش..",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const VALUES = [
  {
    icon: Sprout,
    title: "پیشرفت تدریجی، نه کمال‌گرایی",
    desc: "عادت‌های کوچک بساز و هر روز رشد واقعی خودت را بدون فشار و قضاوت ببین.",
  },
  {
    icon: Sparkles,
    title: "الهام از مسیرهای واقعی",
    desc: "اینجا خبری از رقابت و عدد فالوئر نیست؛ فقط تجربه‌های اصیل و انگیزه‌بخش.",
  },
  {
    icon: HeartHandshake,
    title: "همراهی در یک فضای امن",
    desc: "کنار آدم‌هایی با هدف‌های مشترک قدم بردار و از موفقیت‌های کوچک هم خوشحال شوید.",
  },
];

function Index() {
  return (
    <div className="telmah-surface flex min-h-screen flex-col justify-between px-5 py-8 md:px-10 md:py-12">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img
            src={telmahLogo.url}
            alt="لوگوی تلماه"
            className="h-10 w-10 rounded-2xl object-cover shadow-xs"
          />
          <span className="text-lg font-bold text-foreground">تلماه</span>
        </div>
        <Link
          to="/home"
          className="rounded-full border border-border bg-card/80 px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-sage-light/60"
        >
          ورود به حساب
        </Link>
      </header>

      <main className="mx-auto my-auto flex w-full max-w-3xl flex-col items-center py-10 text-center">
        <div className="mb-7 rounded-[2rem] bg-card p-3 ring-1 ring-gold/25">
          <img
            src={telmahLogo.url}
            alt="لوگوی تلماه"
            className="h-24 w-24 rounded-[1.5rem] object-cover md:h-28 md:w-28"
          />
        </div>

        <p className="mb-3 rounded-full bg-gold-soft px-4 py-1 text-xs font-medium text-foreground">
          رشد خودت رو ببین، از نتیجه تلاش‌هات انگیزه بگیر و اگر خواستی، الهام‌بخش دیگران باش.
        </p>

        <h1 className="text-4xl font-extrabold tracking-tight text-foreground md:text-6xl">
          به تلماه خوش اومدی
        </h1>
        <p className="mt-4 max-w-lg text-base leading-8 text-muted-foreground md:text-lg">
          اینجا برای خودت قدم برمی‌داری؛ با هدف‌های کوچک، عادت‌های مثبت و دیدن نتیجه تلاش‌هایت.
          همراهی دیگران هم هست، هر وقت خودت خواستی.
        </p>

        <div className="mt-8 flex w-full max-w-sm flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            to="/onboarding"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-95"
          >
            <span>شروع مسیر من</span>
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <Link
            to="/home"
            className="inline-flex flex-1 items-center justify-center rounded-2xl border border-border bg-card px-6 py-3.5 text-sm font-semibold text-foreground transition-colors hover:bg-cream"
          >
            ورود سریع (نسخه نمایشی)
          </Link>
        </div>

        <section className="mt-14 grid w-full gap-4 text-right sm:grid-cols-3">
          {VALUES.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="telmah-card p-5">
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-sage-light text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="text-sm font-bold text-foreground">{item.title}</h2>
                <p className="mt-1.5 text-xs leading-6 text-muted-foreground">{item.desc}</p>
              </div>
            );
          })}
        </section>
      </main>

      <footer className="mx-auto w-full max-w-4xl text-center text-xs text-muted-foreground">
        تلماه — جشن گرفتن پیشرفت، نه کمال‌گرایی
      </footer>
    </div>
  );
}
