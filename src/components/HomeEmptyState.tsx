import telmahLogo from "@/assets/telmah-logo.png.asset.json";
import { HabitEditor } from "@/components/HabitEditor";

export function HomeEmptyState({ onHabitSaved }: { onHabitSaved?: () => void }) {
  return (
    <section className="mx-auto flex min-h-[60svh] max-w-sm flex-col items-center justify-center px-2 py-10 text-center">
      <img src={telmahLogo.url} alt="تلماه" className="mb-6 size-16 rounded-2xl object-cover" />
      <h2 className="text-xl font-bold leading-9">از یک قدم کوچک شروع کن</h2>
      <p className="mt-2 text-sm leading-7 text-muted-foreground">
        هنوز عادتی نساختی؛ هر وقت آماده‌ای.
      </p>
      <div className="mt-7">
        <HabitEditor firstHabit {...(onHabitSaved ? { onSaved: onHabitSaved } : {})} />
      </div>
    </section>
  );
}
