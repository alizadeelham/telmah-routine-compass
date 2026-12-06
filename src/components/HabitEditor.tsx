import { useState, type FormEvent } from "react";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { INTEREST_OPTIONS, type Habit, type InterestId } from "@/data/telmah-mock";
import { ALL_WEEK_DAYS } from "@/lib/activity-progress";
import { PERSIAN_WEEKDAYS } from "@/lib/persian";
import { useTelmah } from "@/lib/telmah-store";

export function HabitEditor({
  habit,
  firstHabit = false,
  onSaved,
}: {
  habit?: Habit;
  firstHabit?: boolean;
  onSaved?: () => void;
}) {
  const { editHabit, createScheduledHabit, deleteHabit } = useTelmah();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<InterestId>("mindfulness");
  const [days, setDays] = useState<number[]>(ALL_WEEK_DAYS);
  const begin = () => {
    setTitle(habit?.title ?? "");
    setDescription(habit?.description ?? "");
    setCategory(habit?.category ?? "mindfulness");
    setDays(habit?.scheduledDays ?? ALL_WEEK_DAYS);
    setOpen(true);
    setConfirmDelete(false);
  };
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !days.length) return;
    if (habit) editHabit(habit.id, { title, description, category, scheduledDays: days });
    else createScheduledHabit({ title, description, category, scheduledDays: days });
    setOpen(false);
    onSaved?.();
    toast.success(
      habit
        ? "عادت و برنامه‌اش ویرایش شد؛ سوابق قبلی محفوظ‌اند."
        : "عادت کوچک تو به مسیر اضافه شد.",
    );
  };
  return (
    <>
      <Button
        variant={habit ? "ghost" : firstHabit ? "default" : "secondary"}
        size={habit ? "icon" : firstHabit ? "default" : "sm"}
        title={habit ? "ویرایش عادت" : undefined}
        aria-label={
          habit ? `ویرایش ${habit.title}` : firstHabit ? "ساخت اولین عادت" : "افزودن عادت"
        }
        onClick={begin}
      >
        {habit ? (
          <Pencil />
        ) : (
          <>
            <Plus />
            {firstHabit ? "ساخت اولین عادت" : "افزودن عادت"}
          </>
        )}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent dir="rtl">
          <DialogTitle>{habit ? "ویرایش عادت" : "یک عادت کوچک تازه"}</DialogTitle>
          <DialogDescription>
            {habit ? "با ریتم امروزت هماهنگش کن." : "برای خودت، با قدم‌های قابل انجام."}
          </DialogDescription>
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block space-y-2 text-sm">
              <span>عنوان عادت</span>
              <input
                className="telmah-input"
                required
                maxLength={200}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <label className="block space-y-2 text-sm">
              <span>توضیح اختیاری</span>
              <textarea
                className="telmah-input"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>
            <label className="block space-y-2 text-sm">
              <span>حوزه عادت</span>
              <select
                className="telmah-input"
                value={category}
                onChange={(e) => setCategory(e.target.value as InterestId)}
              >
                {INTEREST_OPTIONS.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <fieldset>
              <legend className="mb-3 text-sm font-semibold">روزهای برنامه‌ریزی‌شده</legend>
              <div className="grid grid-cols-4 gap-2">
                {PERSIAN_WEEKDAYS.map((day, index) => (
                  <label key={day} className="flex items-center gap-1.5 text-xs">
                    <input
                      type="checkbox"
                      className="accent-primary"
                      checked={days.includes(index)}
                      onChange={(e) =>
                        setDays((prev) =>
                          e.target.checked
                            ? [...prev, index].sort()
                            : prev.filter((d) => d !== index),
                        )
                      }
                    />
                    {day}
                  </label>
                ))}
              </div>
            </fieldset>
            {!days.length && (
              <p className="text-xs text-muted-foreground">حداقل یک روز انتخاب کن.</p>
            )}
            {habit && (
              <div className="border-t border-border pt-3">
                {confirmDelete ? (
                  <div className="space-y-2">
                    <p className="text-xs leading-6">
                      این عادت از برنامه حذف می‌شود؛ فعالیت‌ها و گزارش‌های قبلی حفظ می‌شوند.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        deleteHabit(habit.id);
                        setOpen(false);
                      }}
                    >
                      تأیید حذف عادت
                    </Button>
                    <Button type="button" variant="ghost" onClick={() => setConfirmDelete(false)}>
                      نگه داشتن
                    </Button>
                  </div>
                ) : (
                  <Button type="button" variant="ghost" onClick={() => setConfirmDelete(true)}>
                    حذف عادت
                  </Button>
                )}
              </div>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="ghost" type="button" onClick={() => setOpen(false)}>
                انصراف
              </Button>
              <Button disabled={!days.length} type="submit">
                ذخیره عادت
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
