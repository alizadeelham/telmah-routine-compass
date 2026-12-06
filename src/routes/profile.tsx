import { createFileRoute, Link } from "@tanstack/react-router";
import { Award, ShieldCheck, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { INTEREST_OPTIONS, POST_TYPE_META } from "@/data/telmah-mock";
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
  const {
    user,
    groups,
    milestones,
    posts,
    blockedAuthors,
    unblockAuthor,
    updatePrivacy,
    updateProfileBio,
  } = useTelmah();
  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState(user.name);
  const [bioDraft, setBioDraft] = useState(user.bio);

  const joinedGroups = groups.filter((g) => g.joined);
  const myPosts = posts.filter((p) => p.authorName === user.name);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileBio(nameDraft, bioDraft);
    setEditing(false);
    toast.success("اطلاعات پروفایل ذخیره شد.");
  };

  return (
    <AppShell
      title="پروفایل من"
      subtitle="کنترل کامل روی آنچه با دیگران به اشتراک می‌گذاری"
      action={
        <Link
          to="/"
          className="rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-cream"
        >
          صفحه خوشامدگویی
        </Link>
      }
    >
      <div className="space-y-6">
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

          <div className="mt-5 flex flex-wrap gap-2">
            {user.interests.map((id) => {
              const label = INTEREST_OPTIONS.find((opt) => opt.id === id)?.label ?? id;
              return (
                <span
                  key={id}
                  className="rounded-full bg-sage-light/70 px-3 py-1 text-xs font-medium text-foreground"
                >
                  {label}
                </span>
              );
            })}
          </div>
        </section>

        <div className="grid gap-4 md:grid-cols-2">
          <section className="telmah-card p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold">
              <Users className="h-4 w-4 text-primary" />
              <span>گروه‌های عضو شده</span>
            </h3>
            <div className="mt-3 space-y-2">
              {joinedGroups.map((g) => (
                <div key={g.id} className="rounded-2xl bg-cream/70 px-4 py-3 text-xs font-semibold">
                  {g.name}
                </div>
              ))}
            </div>
          </section>

          <section className="telmah-card p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold">
              <Award className="h-4 w-4 text-gold" />
              <span>دستاوردهای من</span>
            </h3>
            <div className="mt-3 space-y-2">
              {milestones
                .filter((m) => m.completed !== false)
                .map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-2xl bg-cream/70 px-4 py-3 text-xs"
                  >
                    <span className="font-semibold">{m.title}</span>
                    <span className="text-muted-foreground">{m.dateLabel}</span>
                  </div>
                ))}
            </div>
          </section>
        </div>

        <section className="telmah-card p-5">
          <h3 className="text-sm font-bold">پست‌های منتشرشده من</h3>
          <div className="mt-3 space-y-3">
            {myPosts.length === 0 ? (
              <p className="text-xs text-muted-foreground">هنوز پستی منتشر نکرده‌ای.</p>
            ) : (
              myPosts.map((post) => (
                <div key={post.id} className="rounded-2xl bg-cream/60 p-4">
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>{POST_TYPE_META[post.type].label}</span>
                    <span>{post.createdAt}</span>
                  </div>
                  <p className="mt-2 text-sm leading-7">{post.content}</p>
                </div>
              ))
            )}
          </div>
        </section>

        {blockedAuthors.length > 0 && (
          <section className="space-y-3">
            <h3 className="text-sm font-bold">نویسندگان مسدودشده</h3>
            {blockedAuthors.map((name) => (
              <div
                key={name}
                className="flex items-center justify-between border-b border-border py-2 text-xs"
              >
                <span>{name}</span>
                <Button variant="outline" size="sm" onClick={() => unblockAuthor(name)}>
                  رفع مسدودسازی
                </Button>
              </div>
            ))}
          </section>
        )}

        <section className="telmah-card p-5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-bold">تنظیمات حساب و حریم خصوصی</h3>
          </div>
          <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
            یادداشت‌های شخصی، وضعیت روحی و اهداف خصوصی تو همیشه محرمانه می‌مانند و هرگز به‌صورت
            عمومی نمایش داده نمی‌شوند.
          </p>

          <div className="mt-4 space-y-3">
            {(
              [
                { key: "showAchievements", label: "نمایش دستاوردها در پروفایل عمومی" },
                { key: "showGroups", label: "نمایش گروه‌های عضو شده" },
                { key: "hidePrivateGoals", label: "مخفی ماندن اهداف خصوصی از دیگران" },
                { key: "hideMoodNotes", label: "محرمانه ماندن یادداشت‌ها و وضعیت روحی" },
              ] as const
            ).map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between gap-3 rounded-2xl bg-cream/60 px-4 py-3 text-xs font-medium"
              >
                <span>{item.label}</span>
                <input
                  type="checkbox"
                  checked={user.privacy[item.key]}
                  onChange={(e) => updatePrivacy(item.key, e.target.checked)}
                  className="h-4 w-4 accent-primary"
                />
              </label>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
