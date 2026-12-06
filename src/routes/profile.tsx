import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { useTelmah } from "@/lib/telmah-store";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "پروفایل من | تلماه" },
      {
        name: "description",
        content: "اطلاعات پروفایل، حوزه‌های مورد علاقه، دستاوردها و تنظیمات حریم خصوصی در تلماه.",
      },
      { property: "og:title", content: "پروفایل من | تلماه" },
      { property: "og:description", content: "مدیریت پروفایل و حریم خصوصی در تلماه." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user, updateProfileBio } = useTelmah();
  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState(user.name);
  const [bioDraft, setBioDraft] = useState(user.bio);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileBio(nameDraft, bioDraft);
    setEditing(false);
    toast.success("اطلاعات پروفایل ذخیره شد.");
  };

  return (
    <AppShell
      title="پروفایل من"
      subtitle="فضای شخصی و امن تو در تلماه"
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
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-sage-light text-lg font-bold text-foreground">
                {user.avatarInitials}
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
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-bold">حریم خصوصی در این نسخه</h3>
          </div>
          <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
            در این نسخه ساده، همه اطلاعات هدف، اقدامات روزانه و یادداشت‌های تو فقط روی همین مرورگر
            ذخیره می‌شوند و هیچ بخش عمومی یا اشتراک‌گذاری اجتماعی فعال نیست.
          </p>
        </section>
      </div>
    </AppShell>
  );
}
