import { Link, useRouterState } from "@tanstack/react-router";
import { Home, LogIn, Sprout, User } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { toast } from "sonner";
import telmahLogo from "@/assets/telmah-logo.png.asset.json";
import { AccountMigrationDialog } from "@/components/AccountMigrationDialog";
import { GuestDataNotice } from "@/components/GuestDataNotice";
import { NotificationCenter } from "@/components/NotificationCenter";
import { Button } from "@/components/ui/button";
import { useTelmahAuth } from "@/lib/telmah-auth";
import { useTelmah } from "@/lib/telmah-store";

const NAV_ITEMS = [
  { to: "/home", label: "خانه", icon: Home },
  { to: "/progress", label: "مسیر من", icon: Sprout },
] as const;

export function AppShell({
  title,
  subtitle,
  action,
  children,
}: {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user: accountUser } = useTelmahAuth();
  const { storageError, user } = useTelmah();

  useEffect(() => {
    if (storageError) toast.error(storageError);
  }, [storageError]);

  return (
    <div className="min-h-screen bg-background text-foreground [--wizard-bottom:5rem] md:[--wizard-bottom:0px]">
      <div className="mx-auto flex min-h-screen max-w-6xl">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-l border-border bg-sidebar px-5 py-6 md:flex">
          <div className="space-y-8">
            <Link to="/home" className="flex items-center gap-3 px-1">
              <img
                src={telmahLogo.url}
                alt="لوگوی تلما"
                className="h-11 w-11 rounded-2xl object-cover shadow-xs"
              />
              <div>
                <p className="text-lg font-bold tracking-tight text-foreground">تلما</p>
                <p className="text-xs text-muted-foreground">رشد آرام و پیوسته</p>
              </div>
            </Link>

            <nav className="space-y-1.5" aria-label="منوی اصلی">
              {NAV_ITEMS.map((item) => {
                const active =
                  pathname === item.to || (item.to === "/home" && pathname.startsWith("/home/"));
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors ${
                      active
                        ? "bg-sage-light text-foreground font-semibold"
                        : "text-muted-foreground hover:bg-cream hover:text-foreground"
                    }`}
                  >
                    <Icon className={`h-5 w-5 ${active ? "text-primary" : ""}`} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <p className="px-3 text-xs leading-7 text-muted-foreground">
            به خواسته‌هات برس، بدون اینکه در این مسیر خودت رو فراموش کنی.
          </p>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col pb-24 md:pb-10">
          <header className="sticky top-0 z-20 border-b border-border/70 bg-background/90 px-4 py-3.5 backdrop-blur-md md:px-8 md:py-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <Link to="/home" className="shrink-0 md:hidden">
                  <img
                    src={telmahLogo.url}
                    alt="لوگوی تلما"
                    className="h-9 w-9 rounded-xl object-cover"
                  />
                </Link>
                <div className="min-w-0">
                  {title && <h1 className="line-clamp-2 text-base font-bold leading-6 sm:text-lg md:text-xl">{title}</h1>}
                  {subtitle && (
                    <p className="truncate text-xs leading-6 text-muted-foreground md:text-sm">{subtitle}</p>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {action && <div className="hidden md:block">{action}</div>}
                <NotificationCenter />
              {!accountUser && (
                <Button asChild variant="ghost" size="sm" className="h-9 rounded-full px-2.5 text-xs">
                  <Link to="/auth" aria-label="ورود یا ایجاد حساب">
                    <LogIn className="size-4" />
                    <span className="hidden sm:inline">ورود / ایجاد حساب</span>
                  </Link>
                </Button>
              )}
              <Button
                asChild
                variant="ghost"
                size="icon"
                className="rounded-full bg-sage-light/50"
                title={accountUser ? "پروفایل و حساب کاربری" : "پروفایل مهمان"}
              >
                <Link to="/profile" aria-label={accountUser ? "پروفایل و حساب کاربری" : "پروفایل مهمان"}>
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt="" className="size-5 rounded-full object-cover" />
                  ) : (
                    <User />
                  )}
                </Link>
                </Button>
              </div>
            </div>
            {action && <div className="mt-3 flex justify-end md:hidden">{action}</div>}
          </header>

          <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-5 md:px-8 md:py-7">
            {children}
          </main>
        </div>
      </div>

      <GuestDataNotice />
      <AccountMigrationDialog />

      <nav
        aria-label="ناوبری پایین"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 px-2 pb-2 pt-1.5 backdrop-blur-md md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-2 gap-1">
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.to || (item.to === "/home" && pathname.startsWith("/home/"));
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] transition-colors ${
                  active ? "text-primary font-semibold" : "text-muted-foreground"
                }`}
              >
                <span
                  className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                    active ? "bg-sage-light" : ""
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
