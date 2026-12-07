import { Lock, Pencil, PenLine, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  type GoalDomain,
  type MindfulnessReflectionNote,
  mindfulnessReflectionPrompt,
} from "@/lib/telmah-journey";
import { formatJalaliDate, toPersianDigits } from "@/lib/persian";
import { useTelmahAuth } from "@/lib/telmah-auth";

export function MindfulnessReflection({
  domain,
  notes,
  onSave,
  onDelete,
}: {
  domain: GoalDomain;
  notes: MindfulnessReflectionNote[];
  onSave: (text: string, promptTitle: string, noteId?: string) => boolean;
  onDelete: (noteId: string) => void;
}) {
  const { user: accountUser } = useTelmahAuth();
  const prompt = mindfulnessReflectionPrompt(domain);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showNotes, setShowNotes] = useState(false);

  const handleSave = () => {
    if (!draft.trim()) return;
    const ok = onSave(draft, prompt.heading, editingId ?? undefined);
    if (ok) {
      toast.success(editingId ? "ویرایش نوشته اعمال شد." : "نوشته‌ات به فضای شخصی این مسیر اضافه شد.");
      setDraft("");
      setEditingId(null);
      setShowNotes(true);
    }
  };

  return (
    <div className="mt-3 border-t border-border/70 pt-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-auto px-2 py-1 text-xs text-primary"
          onClick={() => setOpen((v) => !v)}
        >
          <PenLine className="size-3.5" />
          {open ? "بستن فضای نوشتن" : "نوشتن افکار و نگرانی‌ها (اختیاری)"}
        </Button>
        {notes.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setOpen(true);
              setShowNotes((v) => !v);
            }}
            className="text-[11px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            {showNotes
              ? "پنهان‌کردن نوشته‌ها"
              : `نوشته‌های قبلی (${toPersianDigits(notes.length)})`}
          </button>
        )}
      </div>

      {open && (
        <div className="mt-3 space-y-3 rounded-2xl bg-cream/60 p-3.5">
          <div className="space-y-1">
            <p className="text-xs font-bold text-foreground">{prompt.heading}</p>
            <p className="text-xs leading-6 text-muted-foreground">{prompt.description}</p>
          </div>

          <textarea
            rows={3}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={prompt.placeholder}
            aria-label={prompt.heading}
            className="telmah-input w-full resize-none text-xs leading-6"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Lock className="size-3 shrink-0" />
              {accountUser
                ? "کاملاً خصوصی و فقط در حساب شخصی خودت ذخیره می‌شود."
                : "کاملاً خصوصی و فقط در دستگاه خودت ذخیره می‌شود."}
            </p>
            <div className="flex items-center gap-1.5">
              {editingId ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-8 text-xs"
                  onClick={() => {
                    setEditingId(null);
                    setDraft("");
                  }}
                >
                  انصراف
                </Button>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-8 text-xs text-muted-foreground"
                  onClick={() => setOpen(false)}
                >
                  الان نه
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                className="h-8 text-xs"
                disabled={!draft.trim()}
                onClick={handleSave}
              >
                {editingId ? "ذخیره ویرایش" : "ذخیره نوشته"}
              </Button>
            </div>
          </div>

          {showNotes && notes.length > 0 && (
            <div className="space-y-2 border-t border-border/60 pt-3">
              <p className="text-[11px] font-semibold text-muted-foreground">نوشته‌های خصوصی تو</p>
              {notes.map((note) => (
                <div
                  key={note.id}
                  className="rounded-xl border border-border/70 bg-card/80 p-2.5 text-xs"
                >
                  <p className="whitespace-pre-wrap leading-6 text-foreground">{note.text}</p>
                  <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-muted-foreground">
                    <span>{formatJalaliDate(new Date(`${note.updatedOn}T12:00:00Z`))}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(note.id);
                          setDraft(note.text);
                        }}
                        className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 hover:bg-sage-light/60 hover:text-foreground"
                      >
                        <Pencil className="size-3" />
                        ویرایش
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDelete(note.id);
                          if (editingId === note.id) {
                            setEditingId(null);
                            setDraft("");
                          }
                          toast.success("نوشته حذف شد.");
                        }}
                        className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-3" />
                        حذف
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}