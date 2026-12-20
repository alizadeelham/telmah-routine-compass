import { Bookmark, Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useTelmah } from "@/lib/telmah-store";

export function FutureGoals({ onSelect }: { onSelect: (id: string) => void }) {
  const { futureGoals, activeJourney, saveFutureGoal, removeFutureGoal } = useTelmah();
  const [editing, setEditing] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [removing, setRemoving] = useState<string | null>(null);
  const canStart = !activeJourney || activeJourney.status === "completed";
  const save = (event: FormEvent) => {
    event.preventDefault();
    if (!saveFutureGoal(title, editing ?? undefined)) return;
    setTitle("");
    setAdding(false);
    setEditing(null);
    toast.success("هدف برای بعد ذخیره شد.");
  };

  return (
    <section className="telmah-card space-y-4 p-4 sm:p-5" aria-labelledby="future-goals-title">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <h2 id="future-goals-title" className="flex items-center gap-2 text-sm font-bold">
          <Bookmark className="size-4 shrink-0 text-primary" /> هدف‌های بعدی
        </h2>
        <Button size="sm" variant="ghost" className="min-h-11 text-primary" onClick={() => { setAdding(true); setEditing(null); setTitle(""); }}>
          <Plus className="size-4" /> افزودن هدف
        </Button>
      </div>
      <p className="text-xs leading-6 text-muted-foreground">
        اینجا فقط برای نگه‌داشتن هدف‌هاست، نه شروع هم‌زمان آن‌ها.
        {!canStart && " بعد از تکمیل هدف فعلی، یکی را برای شروع انتخاب کن."}
      </p>
      {(adding || editing) && (
        <form onSubmit={save} className="space-y-3 rounded-2xl bg-cream/70 p-3">
          <label className="block space-y-2 text-xs">
            <span>عنوان هدف آینده</span>
            <input className="telmah-input" maxLength={300} required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="مثلاً یادگیری عکاسی" />
          </label>
          <div className="flex gap-2">
            <Button type="submit" size="sm" className="min-h-11" disabled={!title.trim()}>ذخیره برای بعد</Button>
            <Button type="button" size="sm" variant="ghost" className="min-h-11" onClick={() => { setAdding(false); setEditing(null); }}>انصراف</Button>
          </div>
        </form>
      )}
      {futureGoals.length === 0 ? (
        <p className="py-2 text-xs leading-6 text-muted-foreground">هر هدفی که برای بعد در ذهن داری، اینجا یادداشت کن.</p>
      ) : (
        <ul className="max-h-80 space-y-2 overflow-y-auto overscroll-contain">
          {futureGoals.map((goal) => (
            <li key={goal.id} className="space-y-2 rounded-2xl border border-border p-3">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                <p className="min-w-0 break-words text-sm leading-7">{goal.title}</p>
                <div className="flex shrink-0">
                  <Button size="icon" variant="ghost" className="size-11" aria-label={`ویرایش ${goal.title}`} onClick={() => { setEditing(goal.id); setAdding(false); setTitle(goal.title); }}><Pencil className="size-4" /></Button>
                  <Button size="icon" variant="ghost" className="size-11 text-muted-foreground" aria-label={`حذف ${goal.title}`} onClick={() => setRemoving(goal.id)}><Trash2 className="size-4" /></Button>
                </div>
              </div>
              {removing === goal.id ? (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span>از فهرست حذف شود؟</span>
                  <Button size="sm" variant="outline" className="min-h-11" onClick={() => { removeFutureGoal(goal.id); setRemoving(null); if (editing === goal.id) setEditing(null); }}>تأیید حذف</Button>
                  <Button size="sm" variant="ghost" className="min-h-11" onClick={() => setRemoving(null)}>نگه داشتن</Button>
                </div>
              ) : canStart ? (
                <Button size="sm" variant="secondary" className="min-h-11" onClick={() => onSelect(goal.id)} aria-label={`انتخاب و برنامه‌ریزی ${goal.title}`}>انتخاب و برنامه‌ریزی</Button>
              ) : <p className="text-[11px] text-muted-foreground">برای بعد · هنوز فعال نشده</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}