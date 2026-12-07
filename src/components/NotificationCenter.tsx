import { Bell, BellRing, Check, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toPersianDigits } from "@/lib/persian";
import type { TelmaNotificationType } from "@/lib/telmah-notifications";
import { useTelmah } from "@/lib/telmah-store";

const TYPE_LABELS: Record<TelmaNotificationType, string> = {
  product: "اطلاعات تلما",
  plan: "برنامه مسیر",
  progress: "پیشرفت",
  guidance: "راهنما",
};

function notificationDate(value: string): string {
  try {
    return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      day: "numeric",
      month: "long",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(value));
  } catch {
    return "اخیراً";
  }
}

export function NotificationCenter() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useTelmah();
  const unreadCount = notifications.filter((item) => !item.read).length;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative rounded-full"
          aria-label={`اعلان‌ها${unreadCount ? `، ${toPersianDigits(unreadCount)} خوانده‌نشده` : ""}`}
        >
          <Bell />
          {unreadCount > 0 && (
            <span className="absolute -left-0.5 -top-0.5 flex min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[9px] font-bold leading-4 text-foreground">
              {toPersianDigits(unreadCount)}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        dir="rtl"
        align="end"
        sideOffset={8}
        collisionPadding={12}
        className="w-[calc(100vw-1.5rem)] max-w-sm p-0"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div>
            <h2 className="text-sm font-bold">اعلان‌ها</h2>
            <p className="mt-0.5 text-[10px] text-muted-foreground">فقط نکات مرتبط با مسیر خودت</p>
          </div>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" className="h-8 px-2 text-[11px]" onClick={markAllNotificationsRead}>
              <CheckCheck className="size-3.5" />
              خواندن همه
            </Button>
          )}
        </div>
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-9 text-center">
            <span className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-sage-light text-primary">
              <BellRing className="size-5" />
            </span>
            <p className="text-sm font-semibold">فعلاً اعلانی نداری</p>
            <p className="mt-1 text-xs leading-6 text-muted-foreground">
              اگر اتفاق مهمی در مسیرت بیفتد، اینجا به آرامی خبرت می‌کنیم.
            </p>
          </div>
        ) : (
          <div className="max-h-[24rem] divide-y divide-border overflow-y-auto">
            {notifications.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => markNotificationRead(item.id)}
                className={`flex w-full items-start gap-3 px-4 py-3 text-right transition-colors hover:bg-cream/70 ${item.read ? "bg-card" : "bg-sage-light/35"}`}
              >
                <span className={`mt-1.5 size-2 shrink-0 rounded-full ${item.read ? "bg-border" : "bg-primary"}`} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold">{item.title}</span>
                    {!item.read && <Check className="size-3.5 shrink-0 text-primary" />}
                  </span>
                  <span className="mt-1 block text-xs leading-6 text-muted-foreground">{item.message}</span>
                  <span className="mt-1.5 block text-[10px] text-muted-foreground">
                    {TYPE_LABELS[item.type]} · {notificationDate(item.createdAt)}
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
