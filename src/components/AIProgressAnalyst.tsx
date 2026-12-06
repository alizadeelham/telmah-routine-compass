import { AIFrame } from "@/components/AIFrame";
import { analyzeProgress } from "@/lib/telmah-ai-mock";
import { toPersianDigits } from "@/lib/persian";
import { useTelmah } from "@/lib/telmah-store";

export function AIProgressAnalyst() {
  const { habits, activities, today, isDemo } = useTelmah();
  const insight = analyzeProgress({ habits, activities, today });
  return (
    <AIFrame title="بینش هوشمند من">
      <p className="text-[11px] text-muted-foreground">
        {isDemo ? "آمار از داده‌های نمایشی این نسخه" : "آمار از فعالیت‌های ثبت‌شده تو"} · ۷ روز اخیر
        در مقایسه با ۷ روز قبل
      </p>
      <p>
        این هفته {toPersianDigits(insight.currentCount)} فعالیت در{" "}
        {toPersianDigits(insight.activeDays)} روز ثبت شده؛ هفته قبل{" "}
        {toPersianDigits(insight.previousCount)} فعالیت.
      </p>
      <p className="text-xs text-muted-foreground">پیشنهاد نمونه: {insight.suggestion}</p>
      <details>
        <summary className="cursor-pointer text-xs font-medium text-primary">جزئیات بینش</summary>
        <div className="mt-3 space-y-2 text-xs">
          <p>برداشت نمونه، نه نتیجه قطعی: {insight.pattern}</p>
          <p>
            همراهی با برنامه هفتگی: {toPersianDigits(insight.habitPercent)}٪؛ فقط فعالیت‌های ثبت‌شده
            در روزهای برنامه محاسبه می‌شوند.
          </p>
          <p>این پیشنهاد درباره وضعیت سلامت یا احساسات تو قضاوتی نمی‌کند.</p>
        </div>
      </details>
    </AIFrame>
  );
}
