import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Cloud, HardDrive, LogOut, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { useTelmah } from "@/lib/telmah-store";
import { useTelmahAuth } from "@/lib/telmah-auth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "پروفایل من | تلما" },
      {
        name: "description",
        content: "اطلاعات پروفایل، حوزه‌های مورد علاقه، دستاوردها و تنظیمات حریم خصوصی در تلما.",
      },
      { property: "og:title", content: "پروفایل من | تلما" },
      { property: "og:description", content: "مدیریت پروفایل و حریم خصوصی در تلما." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user: accountUser } = useTelmahAuth();
  const { user, updateProfileBio, cloudStatus, storageError } = useTelmah();
  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState(user.name);
  const [bioDraft, setBioDraft] = useState(user.bio);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileBio(nameDraft, bioDraft);
    setEditing(false);
    toast.success("تغییرات پروفایل اعمال شد.");
  };

  const handleSignOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  };

  const cloudLabel = {
    local: "هنوز تغییری برای ذخیره ابری نیست",
    loading: "در حال دریافت اطلاعات حساب",
    saving: "در حال ذخیره در حساب",
    saved: "اطلاعات در حساب تو ذخیره شده است",
    error: "ذخیره ابری انجام نشد؛ پس از برقراری اتصال، صفحه را دوباره بارگذاری کن",
  }[cloudStatus];

  return (
    <AppShell
      title="پروفایل من"
      subtitle="فضای شخصی و امن تو در تلما"
      action={
        <Link
          to="/"
          className="rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-cream"
        >
          صفحه خوشامدگویی
        </Link>
      }
    >
      <div className="mx-auto max-w-2xl space-y-6">
        <section className="telmah-card p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-3xl bg-sage-light text-lg font-bold text-foreground">
                {user.avatarUrl ? <img src={user.avatarUrl} alt="تصویر پروفایل" className="size-full object-cover" /> : user.avatarInitials}
              </div>
              <div>
                <h2 className="text-lg font-bold">{user.name}</h2>
                <p className="mt-1 max-w-md text-xs leading-6 text-muted-foreground">{user.bio}</p>
              </div>
            </div>
            <Button
              variant="ghost"
              type="button"
              onClick={() => setEditing((v) => !v)}
              className="rounded-xl border border-border bg-cream px-4 py-2 text-xs font-semibold"
            >
              {editing ? "بستن ویرایش" : "ویرایش معرفی"}
            </Button>
          </div>

          {editing && (
            <form onSubmit={handleSave} className="mt-5 space-y-3 border-t border-border pt-4">
              <input
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
              />
              <textarea
                rows={2}
                value={bioDraft}
                onChange={(e) => setBioDraft(e.target.value)}
                className="w-full resize-none rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
              />
              <Button
                variant="ghost"
                type="submit"
                className="rounded-xl bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground"
              >
                ذخیره تغییرات
              </Button>
            </form>
          )}
        </section>

        <section className="telmah-card p-5">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-sage-light text-primary">
              {accountUser ? <Cloud className="size-4" /> : <HardDrive className="size-4" />}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold">{accountUser ? "حساب و ذخیره‌سازی" : "در حالت مهمان هستی"}</h3>
              <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
                {accountUser
                  ? `${accountUser.email ?? "حساب شخصی تو"} · ${cloudLabel}`
                  : "اطلاعات مسیر و یادداشت‌ها فقط روی همین دستگاه و مرورگر ذخیره می‌شوند و پشتیبان ابری ندارند."}
              </p>
              {storageError && <p role="alert" className="mt-2 text-xs leading-6 text-destructive">{storageError}</p>}
              <div className="mt-3">
                {accountUser ? (
                  <Button type="button" variant="outline" size="sm" onClick={() => void handleSignOut()}>
                    <LogOut className="size-4" /> خروج از حساب
                  </Button>
                ) : (
                  <Button asChild size="sm"><Link to="/auth">ورود / ایجاد حساب</Link></Button>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="telmah-card p-5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-bold">حریم خصوصی در این نسخه</h3>
          </div>
          <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
            هدف، اقدامات روزانه و یادداشت‌های تو خصوصی هستند و هیچ بخش عمومی یا اشتراک‌گذاری اجتماعی فعال نیست.
            {accountUser ? " فقط از طریق حساب شخصی خودت به آن‌ها دسترسی داری." : " با پاک‌کردن داده مرورگر ممکن است حذف شوند."}
          </p>
        </section>
      </div>
    </AppShell>
  );
}
