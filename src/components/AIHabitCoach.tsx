import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AIFrame } from "@/components/AIFrame";
import { coachForReason, type CoachReason } from "@/lib/telmah-ai-mock";

const REASONS: { id: CoachReason; label: string }[] = [
  { id: "time", label: "زمان کافی نداشتم" },
  { id: "energy", label: "انرژی یا انگیزه نداشتم" },
  { id: "difficulty", label: "برنامه‌ام سخت بود" },
  { id: "priorities", label: "اولویت‌هام تغییر کرده" },
  { id: "other", label: "دلیل دیگه‌ای دارم" },
];
export function AIHabitCoach({
  message,
  title = "پیشنهاد امروز تلماه",
  allowConversation = false,
  editAction,
}: {
  message: string;
  title?: string;
  allowConversation?: boolean;
  editAction?: React.ReactNode;
}) {
  const [dismissed, setDismissed] = useState(false);
  const [conversation, setConversation] = useState(false);
  const [reason, setReason] = useState<CoachReason | null>(null);
  const [note, setNote] = useState("");
  if (dismissed)
    return (
      <Button
        variant="link"
        size="sm"
        className="p-0 text-muted-foreground"
        onClick={() => setDismissed(false)}
      >
        دیدن پیشنهاد تلماه
      </Button>
    );
  return (
    <AIFrame title={title}>
      <p>{message}</p>
      {allowConversation && !conversation && (
        <Button variant="link" className="h-auto p-0" onClick={() => setConversation(true)}>
          می‌خوام درباره برنامه‌ام فکر کنم
        </Button>
      )}
      {conversation && (
        <div className="space-y-3">
          <p>فکر می‌کنی چه چیزی باعث شده ادامه‌دادنش سخت بشه؟</p>
          <div className="flex flex-wrap gap-2">
            {REASONS.map((r) => (
              <Button
                key={r.id}
                size="sm"
                variant={reason === r.id ? "secondary" : "outline"}
                aria-pressed={reason === r.id}
                onClick={() => setReason(r.id)}
              >
                {r.label}
              </Button>
            ))}
          </div>
          {reason === "other" && (
            <textarea
              className="telmah-input"
              aria-label="دلیل دلخواه"
              placeholder="اگر دوست داشتی بنویس؛ این نوشته منتشر نمی‌شود"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          )}
          {reason && (
            <p role="status" className="border-s-2 border-s-sage ps-3">
              {coachForReason(reason, note)}
            </p>
          )}
          {reason && editAction}
        </div>
      )}
      <Button
        variant="ghost"
        size="sm"
        className="h-auto px-0 text-xs text-muted-foreground"
        onClick={() => setDismissed(true)}
      >
        فعلاً نه
      </Button>
    </AIFrame>
  );
}
