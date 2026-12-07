import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Heart, Sparkles, Sprout } from "lucide-react";
import telmahLogo from "@/assets/telmah-logo.png.asset.json";
import { useTelmahAuth } from "@/lib/telmah-auth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "به تلما خوش اومدی | رشد شخصی" },
      {
        name: "description",
        content: "به خواسته‌هات برس، بدون اینکه در این مسیر خودت رو فراموش کنی.",
      },
      { property: "og:title", content: "به تلما خوش اومدی | تلما" },
      {
        property: "og:description",
        content:
          "همراهی آرام و هوشمند برای رسیدن به یک هدف مشخص با قدم‌های کوچک و توجه به سلامت روان و جسم.",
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
    title: "فقط یک هدف فعال، با قدم‌های کوچک",
    desc: "به‌جای فهرست‌های شلوغ، روی یک هدف مشخص تمرکز کن و با اقدامات سبک و قابل انجام پیش برو.",
  },
  {
    icon: Sparkles,
    title: "برنامه‌ای متناسب با شرایط تو",
    desc: "با چند سؤال کوتاه و مرحله‌به‌مرحله، برنامه‌ای واقع‌بینانه و قابل تغییر برای خودت بساز.",
  },
  {
    icon: Heart,
    title: "مراقبت از روان و جسم در کنار هدف",
    desc: "در کنار قدم‌های اصلی، تمرین‌های کوتاه خودآگاهی و توصیه‌های ساده برای آرامش و انرژی کنارت هستند.",
  },
];

function Index() {
  const { user } = useTelmahAuth();
  return (
    <div className="telmah-surface flex min-h-screen flex-col justify-between px-5 py-8 md:px-10 md:py-12">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img
            src={telmahLogo.url}
            alt="لوگوی تلما"
            className="h-10 w-10 rounded-2xl object-cover shadow-xs"
          />
          <span className="text-lg font-bold text-foreground">تلما</span>
        </div>
        <Link
          to={user ? "/home" : "/auth"}
          className="rounded-full border border-border bg-card/80 px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-sage-light/60"
        >
          {user ? "ادامه به حساب" : "ورود / ایجاد حساب"}
        </Link>
      </header>

      <main className="mx-auto my-auto flex w-full max-w-3xl flex-col items-center py-10 text-center">
        <div className="mb-7 rounded-[2rem] bg-card p-3 ring-1 ring-gold/25">
          <img
            src={telmahLogo.url}
            alt="لوگوی تلما"
            className="h-24 w-24 rounded-[1.5rem] object-cover md:h-28 md:w-28"
          />
        </div>

        <p className="mb-3 rounded-full bg-gold-soft px-4 py-1 text-xs font-medium text-foreground">
          به خواسته‌هات برس، بدون اینکه در این مسیر خودت رو فراموش کنی.
        </p>

        <h1 className="text-4xl font-extrabold tracking-tight text-foreground md:text-6xl">
          به تلما خوش اومدی
        </h1>
        <p className="mt-4 max-w-lg text-base leading-8 text-muted-foreground md:text-lg">
          تلما همراه آرام تو برای رسیدن به یک هدف مشخص است؛ با شروع سبک، اقدامات کوچک روزانه و
          توجه به سلامت روان و جسم، بدون فشار و سرزنش.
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
            to="/home/first-visit"
            className="inline-flex flex-1 items-center justify-center rounded-2xl border border-border bg-card px-6 py-3.5 text-sm font-semibold text-foreground transition-colors hover:bg-cream"
          >
            ورود بدون حساب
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
        تلما — همراهی آرام برای پیشرفت واقعی
      </footer>
    </div>
  );
}
