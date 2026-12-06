import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Clock, Sparkles } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import type { LibraryItem } from "@/data/telmah-mock";
import { useTelmah } from "@/lib/telmah-store";

export const Route = createFileRoute("/library")({
  head: () => ({
    meta: [
      { title: "کتابخانه رشد | تلماه" },
      {
        name: "description",
        content: "مقالات و تمرین‌های کوتاه فارسی برای آرامش ذهن، عادت‌سازی و سبک زندگی سالم.",
      },
      { property: "og:title", content: "کتابخانه رشد | تلماه" },
      { property: "og:description", content: "مطالب و تمرین‌های کوتاه و کاربردی برای رشد فردی." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LibraryPage,
});

const CATEGORIES = [
  "همه",
  "مدیتیشن و آرامش ذهن",
  "خودشناسی",
  "سبک زندگی سالم",
  "عادت‌سازی",
  "کتاب و یادگیری",
] as const;

function LibraryPage() {
  const { library } = useTelmah();
  const [selectedCategory, setSelectedCategory] = useState<string>("همه");
  const [activeItem, setActiveItem] = useState<LibraryItem | null>(null);

  const visibleItems =
    selectedCategory === "همه"
      ? library
      : library.filter((item) => item.category === selectedCategory);

  return (
    <AppShell title="کتابخانه رشد" subtitle="مطالب و تمرین‌های کوتاه برای همراهی روزانه">
      {activeItem ? (
        <article className="mx-auto max-w-2xl space-y-6">
          <Button
            variant="ghost"
            type="button"
            onClick={() => setActiveItem(null)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            <ArrowRight className="h-4 w-4" />
            <span>بازگشت به کتابخانه</span>
          </Button>

          <div className="telmah-card overflow-hidden">
            <div
              className={`flex min-h-36 flex-col justify-between gap-4 p-6 ${
                activeItem.coverTint === "sage"
                  ? "bg-sage-light"
                  : activeItem.coverTint === "gold"
                    ? "bg-gold-soft"
                    : "bg-cream"
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="rounded-full bg-card/90 px-3 py-1 font-medium">
                  {activeItem.category}
                </span>
                <span className="inline-flex items-center gap-1 text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  {activeItem.duration}
                </span>
              </div>
              <h2 className="text-xl font-bold text-foreground">{activeItem.title}</h2>
            </div>

            <div className="space-y-4 p-6">
              {activeItem.body.map((paragraph, idx) => (
                <p key={idx} className="text-sm leading-8 text-foreground">
                  {paragraph}
                </p>
              ))}
              <div className="rounded-2xl bg-sage-light/60 p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold text-primary">
                  <Sparkles className="h-4 w-4" />
                  <span>نکته کلیدی برای امروز</span>
                </p>
                <p className="mt-1.5 text-sm leading-7 text-foreground">{activeItem.takeaway}</p>
              </div>
            </div>
          </div>
        </article>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <Button
                variant="ghost"
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  selectedCategory === cat
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-card text-muted-foreground hover:bg-cream"
                }`}
              >
                {cat}
              </Button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {visibleItems.map((item) => (
              <Button
                variant="ghost"
                key={item.id}
                type="button"
                onClick={() => setActiveItem(item)}
                className="telmah-card h-auto whitespace-normal flex flex-col items-stretch justify-between overflow-hidden p-0 text-right transition-colors hover:border-primary/40"
              >
                <div>
                  <div
                    className={`flex h-28 items-end justify-between p-4 ${
                      item.coverTint === "sage"
                        ? "bg-sage-light"
                        : item.coverTint === "gold"
                          ? "bg-gold-soft"
                          : "bg-cream"
                    }`}
                  >
                    <span className="rounded-full bg-card/90 px-2.5 py-1 text-[11px] font-medium">
                      {item.category}
                    </span>
                    <BookOpen className="h-5 w-5 text-primary/70" />
                  </div>
                  <div className="p-4">
                    <h3 className="text-sm font-bold leading-6 text-foreground">{item.title}</h3>
                    <p className="mt-1.5 text-xs leading-6 text-muted-foreground">{item.summary}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-border/60 px-4 py-3 text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {item.duration}
                  </span>
                  <span className="font-semibold text-primary">مشاهده</span>
                </div>
              </Button>
            ))}
          </div>
        </div>
      )}
    </AppShell>
  );
}
