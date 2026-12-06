import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";

export function AIFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-sage/50 bg-sage-light/25 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-bold">
          <Sparkles className="size-4 text-primary" />
          {title}
        </h2>
        <span className="text-[10px] text-muted-foreground">
          پاسخ نمونه · بدون اتصال به هوش مصنوعی
        </span>
      </div>
      <div className="mt-3 space-y-3 text-sm leading-7">{children}</div>
    </section>
  );
}
