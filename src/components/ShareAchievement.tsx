import { useNavigate } from "@tanstack/react-router";
import { Lock, Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useTelmah } from "@/lib/telmah-store";

export function ShareAchievement() {
  const { shareSuggestion, dismissShareSuggestion } = useTelmah();
  const navigate = useNavigate();
  return (
    <Dialog
      open={Boolean(shareSuggestion)}
      onOpenChange={(open) => {
        if (!open) dismissShareSuggestion();
      }}
    >
      <DialogContent dir="rtl">
        <Sprout className="size-9 text-primary" />
        <DialogTitle>یک قدم کوچک، یک حس خوب</DialogTitle>
        <DialogDescription className="text-sm leading-7">
          این پیشرفت کوچیک می‌تونه به یک همراه دیگه انگیزه بده. دوست داری به اشتراک بذاری؟
        </DialogDescription>
        {shareSuggestion?.isPrivate && (
          <p className="flex items-center gap-2 text-xs text-muted-foreground">
            <Lock className="size-4 shrink-0" />
            نام هدف و جزئیات خصوصی در متن پیشنهادی نمی‌آیند.
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="ghost" onClick={dismissShareSuggestion}>
            فعلاً نه
          </Button>
          <Button
            onClick={() => {
              if (!shareSuggestion) return;
              const draft = shareSuggestion.draft;
              dismissShareSuggestion();
              void navigate({ to: "/create-post", search: { draft } });
            }}
          >
            بررسی متن پیشنهادی
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
