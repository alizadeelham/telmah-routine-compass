import { Link } from "@tanstack/react-router";
import { HardDrive, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useTelmah } from "@/lib/telmah-store";

export function GuestDataNotice() {
  const { guestStorageNoticeOpen, dismissGuestStorageNotice, storageError } = useTelmah();

  return (
    <Dialog open={guestStorageNoticeOpen} onOpenChange={(open) => !open && dismissGuestStorageNotice()}>
      <DialogContent dir="rtl" className="sm:max-w-md">
        <div className="flex size-11 items-center justify-center rounded-2xl bg-sage-light text-primary">
          <HardDrive className="size-5" />
        </div>
        <div className="space-y-2">
          <DialogTitle className="text-base leading-7">اطلاعات مسیرت کجا ذخیره می‌شه؟</DialogTitle>
          <DialogDescription className="text-xs leading-7">
            {storageError
              ? "مرورگر اجازه ذخیره اطلاعات را نداد؛ این مسیر ممکن است بعد از بستن صفحه باقی نماند. تنظیمات ذخیره‌سازی مرورگر را بررسی کن."
              : "اطلاعات مسیر تو فعلاً روی همین دستگاه و مرورگر ذخیره می‌شه. اگر داده‌های مرورگرت رو پاک کنی یا دستگاهت رو تغییر بدی، ممکنه اطلاعاتت رو از دست بدی."}
          </DialogDescription>
          <p className="flex items-start gap-2 rounded-xl bg-cream/70 p-3 text-[11px] leading-6 text-muted-foreground">
            <ShieldCheck className="mt-1 size-3.5 shrink-0 text-primary" />
            برای نگهداری مطمئن‌تر اطلاعاتت، می‌تونی در تلما حساب کاربری بسازی؛ ادامه بدون حساب هم آزاده.
          </p>
        </div>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" onClick={dismissGuestStorageNotice}>متوجه شدم</Button>
          <Button asChild>
            <Link to="/auth" onClick={dismissGuestStorageNotice}>ایجاد حساب کاربری</Link>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
