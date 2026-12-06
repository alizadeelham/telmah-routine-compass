import { Link } from "@tanstack/react-router";
import { ArrowLeft, Footprints, LockKeyhole, Sprout } from "lucide-react";
import telmahLogo from "@/assets/telmah-logo.png.asset.json";
import { HabitEditor } from "@/components/HabitEditor";
import { Button } from "@/components/ui/button";

export function HomeEmptyState({ onHabitSaved }: { onHabitSaved?: () => void }) {
  return (
    <div className="mx-auto max-w-2xl space-y-7">
      <section className="flex flex-col items-center border-b border-border pb-8 pt-5 text-center md:pt-8">
        <div className="relative mb-6 flex size-32 items-center justify-center rounded-full border border-sage/50 bg-sage-light/40">
          <img src={telmahLogo.url} alt="تلماه" className="size-20 rounded-2xl object-cover" />
          <span
            aria-hidden="true"
            className="absolute bottom-0 left-0 flex size-10 items-center justify-center rounded-full border-4 border-background bg-gold-soft text-primary"
          >
            <Sprout className="size-5" />
          </span>
        </div>
        <p className="mb-3 text-xs font-medium text-primary">آغاز یک مسیر، به ریتم خودت</p>
        <h2 className="text-2xl font-bold leading-10 md:text-3xl">اولین قدمت در تلماه</h2>
        <p className="mt-3 max-w-sm text-sm leading-8 text-muted-foreground">
          هنوز عادتی نساختی؛ اینجا شروع مسیر توست.
          <br />
          از یک کار کوچک که برایت مهم است شروع کن.
        </p>
        <div className="mt-6">
          <HabitEditor firstHabit {...(onHabitSaved ? { onSaved: onHabitSaved } : {})} />
        </div>
        <p className="mt-4 flex items-center gap-1.5 text-xs leading-6 text-muted-foreground">
          <LockKeyhole className="size-3.5" />
          این قدم برای خودت است؛ اشتراک‌گذاری فقط با انتخاب تو.
        </p>
      </section>

      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Footprints className="size-5 text-primary" />
          <h2 className="text-sm font-bold">مسیر تو از همین‌جا شروع می‌شود</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="border-s-2 border-s-sage ps-4">
            <h3 className="text-sm font-semibold">عادت‌های امروز</h3>
            <p className="mt-2 text-xs leading-7 text-muted-foreground">
              جای اولین عادتت اینجاست؛ بدون عجله و بدون نیاز به کامل بودن.
            </p>
          </div>
          <div className="border-s-2 border-s-gold ps-4">
            <h3 className="text-sm font-semibold">قدم‌های این هفته</h3>
            <p className="mt-2 text-xs leading-7 text-muted-foreground">
              هنوز قدمی ثبت نشده؛ هر بار انجام دادن، بخشی از مسیرت می‌شود.
            </p>
          </div>
        </div>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
        <div>
          <h2 className="text-sm font-semibold">اگر دوست داشتی، تنها نیستی</h2>
          <p className="mt-1 text-xs leading-7 text-muted-foreground">
            تجربه‌های کوچک همراهان هم منتظرت هستند.
          </p>
        </div>
        <Button asChild variant="link" size="sm" className="px-0">
          <Link to="/community">
            دیدن همراهان
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
      </section>
    </div>
  );
}
