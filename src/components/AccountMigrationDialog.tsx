import { useState } from "react";
import { Cloud, HardDrive } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useTelmah } from "@/lib/telmah-store";

export function AccountMigrationDialog() {
  const { pendingMigration, resolveMigration } = useTelmah();
  const [busy, setBusy] = useState(false);

  const choose = async (transfer: boolean) => {
    setBusy(true);
    const ok = await resolveMigration(transfer);
    setBusy(false);
    if (!ok) {
      toast.error("انتقال انجام نشد؛ اتصال را بررسی کن و دوباره تلاش کن.");
      return;
    }
    toast.success(transfer ? "اطلاعات این دستگاه به حسابت منتقل شد." : "اطلاعات قبلی حسابت حفظ شد.");
  };

  return (
    <Dialog open={Boolean(pendingMigration)} onOpenChange={(open) => !open && !busy && void choose(false)}>
      <DialogContent dir="rtl" className="sm:max-w-md">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-sage-light text-primary"><HardDrive className="size-5" /></span>
          <span className="flex size-11 items-center justify-center rounded-2xl bg-gold-soft text-foreground"><Cloud className="size-5" /></span>
        </div>
        <div className="space-y-2">
          <DialogTitle className="text-base leading-7">اطلاعات این دستگاه را به حسابت منتقل می‌کنی؟</DialogTitle>
          <DialogDescription className="text-xs leading-7">
            هدف، برنامه، پیشرفت، اقدام‌ها، یادداشت‌های خصوصی و اعلان‌های این مرورگر می‌توانند به حسابت منتقل شوند.
          </DialogDescription>
          {pendingMigration?.accountHasData && (
            <p className="rounded-xl bg-gold-soft/70 p-3 text-[11px] leading-6 text-foreground">
              این حساب از قبل اطلاعات دارد. انتقال، اطلاعات فعلی حساب را با اطلاعات این دستگاه جایگزین می‌کند؛ این کار فقط با تأیید تو انجام می‌شود.
            </p>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <Button disabled={busy} onClick={() => void choose(true)}>
            {pendingMigration?.accountHasData ? "تأیید و جایگزینی اطلاعات حساب" : "انتقال اطلاعات و ادامه"}
          </Button>
          <Button variant="outline" disabled={busy} onClick={() => void choose(false)}>
            {pendingMigration?.accountHasData ? "ادامه با اطلاعات قبلی حساب" : "فعلاً انتقال نده"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
