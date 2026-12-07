import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Camera, Cloud, HardDrive, LoaderCircle, LogOut, ShieldCheck, Trash2, UserRound } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { useTelmah } from "@/lib/telmah-store";
import { useTelmahAuth } from "@/lib/telmah-auth";
import { DEFAULT_AVATARS, findDefaultAvatar } from "@/lib/default-avatars";
import { supabase } from "@/integrations/supabase/client";
import {
  PROFILE_PHOTO_ACCEPT,
  PROFILE_PHOTO_MAX_BYTES,
  validateProfilePhoto,
} from "@/lib/profile-image";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "پروفایل من | تلما" },
      {
        name: "description",
        content: "انتخاب نام دلخواه و عکس پروفایل و مدیریت حریم خصوصی در تلما.",
      },
      { property: "og:title", content: "پروفایل من | تلما" },
      { property: "og:description", content: "مدیریت نام دلخواه، عکس پروفایل و حریم خصوصی در تلما." },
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
  const { user, updateProfile, cloudStatus, storageError } = useTelmah();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [nameDraft, setNameDraft] = useState(user.name);
  const [bioDraft, setBioDraft] = useState(user.bio);
  const [photoDraft, setPhotoDraft] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [defaultAvatarDraft, setDefaultAvatarDraft] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!photoDraft) {
      setPhotoPreview(null);
      return;
    }
    const objectUrl = URL.createObjectURL(photoDraft);
    setPhotoPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [photoDraft]);

  const toggleEditing = () => {
    if (editing) {
      setEditing(false);
      setPhotoDraft(null);
      setRemovePhoto(false);
      setDefaultAvatarDraft(null);
      return;
    }
    setNameDraft(user.name);
    setBioDraft(user.bio);
    setPhotoDraft(null);
    setRemovePhoto(false);
    setDefaultAvatarDraft(null);
    setEditing(true);
  };

  const chooseDefaultAvatar = (avatarSrc: string) => {
    setDefaultAvatarDraft(avatarSrc);
    setPhotoDraft(null);
    setRemovePhoto(false);
  };

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const validationError = validateProfilePhoto(file);
    if (validationError) {
      toast.error(validationError);
      return;
    }
    setPhotoDraft(file);
    setRemovePhoto(false);
    setDefaultAvatarDraft(null);
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (photoDraft) {
      const validationError = validateProfilePhoto(photoDraft);
      if (validationError) {
        toast.error(validationError);
        return;
      }
    }

    setSaving(true);
    const saved = await updateProfile(
      nameDraft,
      bioDraft,
      photoDraft,
      removePhoto,
      defaultAvatarDraft,
    );
    setSaving(false);
    if (!saved) {
      toast.error("ذخیره عکس انجام نشد؛ اتصال را بررسی کن یا عکس دیگری انتخاب کن.");
      return;
    }

    setEditing(false);
    setPhotoDraft(null);
    setRemovePhoto(false);
    setDefaultAvatarDraft(null);
    toast.success("تغییرات پروفایل ذخیره شد.");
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

  const selectedDefaultAvatar = defaultAvatarDraft ?? (user.avatarIsDefault ? user.avatarUrl : undefined);
  const displayedAvatar =
    photoPreview ??
    defaultAvatarDraft ??
    (!removePhoto ? (user.avatarIsDefault ? user.avatarUrl : undefined) : undefined);
  const hasRemovablePhoto = Boolean(displayedAvatar) || (!removePhoto && Boolean(user.avatarUrl));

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
        <section className="telmah-card p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={toggleEditing}
                aria-label="انتخاب عکس پروفایل"
                className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-3xl bg-sage-light text-lg font-bold text-foreground transition-colors hover:bg-sage-light/70"
              >
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt="تصویر پروفایل" className="size-full object-cover" />
                ) : user.name ? (
                  user.avatarInitials
                ) : (
                  <UserRound className="size-7 text-primary" aria-hidden="true" />
                )}
              </button>
              <div>
                <h2 className="text-lg font-bold">{user.name || "همراه تلما"}</h2>
                <p className="mt-1 max-w-md text-xs leading-6 text-muted-foreground">
                  {user.bio || "نام و معرفی هر دو اختیاری‌اند؛ فقط آنچه دوست داری بنویس."}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              type="button"
              onClick={toggleEditing}
              className="rounded-xl border border-border bg-cream px-4 py-2 text-xs font-semibold"
            >
              {editing ? "انصراف" : "ویرایش پروفایل"}
            </Button>
          </div>

          {editing && (
            <form onSubmit={handleSave} className="mt-5 space-y-5 border-t border-border pt-5">
              <div className="flex flex-col items-center gap-4 rounded-2xl bg-cream/60 p-4 text-center sm:flex-row sm:text-right">
                <div className="relative shrink-0">
                  <div className="flex size-24 items-center justify-center overflow-hidden rounded-full border-4 border-card bg-sage-light text-xl font-bold">
                    {displayedAvatar ? (
                      <img src={displayedAvatar} alt="پیش‌نمایش عکس پروفایل" className="size-full object-cover" />
                    ) : (
                      <UserRound className="size-9 text-primary" aria-hidden="true" />
                    )}
                  </div>
                  <span className="absolute bottom-0 left-0 flex size-8 items-center justify-center rounded-full border-2 border-card bg-primary text-primary-foreground">
                    <Camera className="size-4" aria-hidden="true" />
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold">عکس پروفایل</h3>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    اختیاری · JPG، PNG یا WebP · حداکثر {PROFILE_PHOTO_MAX_BYTES / 1024 / 1024} مگابایت
                  </p>
                  <div className="mt-3">
                    <p className="text-[11px] font-semibold text-muted-foreground">
                      یا یکی از تصویرهای آماده تلما را انتخاب کن
                    </p>
                    <div className="mt-2 flex flex-wrap justify-center gap-2 sm:justify-start">
                      {DEFAULT_AVATARS.map((avatar) => {
                        const selected = selectedDefaultAvatar === avatar.src;
                        return (
                          <button
                            key={avatar.id}
                            type="button"
                            onClick={() => chooseDefaultAvatar(avatar.src)}
                            aria-pressed={selected}
                            aria-label={avatar.label}
                            className={`flex size-14 items-center justify-center overflow-hidden rounded-full border-2 bg-card transition-colors ${
                              selected ? "border-primary" : "border-border hover:border-primary/60"
                            }`}
                          >
                            <img src={avatar.src} alt="" className="size-full object-cover" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept={PROFILE_PHOTO_ACCEPT}
                      onChange={handlePhotoChange}
                      className="sr-only"
                      aria-label="انتخاب عکس پروفایل"
                    />
                    <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} disabled={saving}>
                      <Camera className="size-4" />
                      {displayedAvatar ? "تغییر عکس" : "انتخاب عکس"}
                    </Button>
                    {hasRemovablePhoto && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-muted-foreground"
                        disabled={saving}
                        onClick={() => {
                          setPhotoDraft(null);
                          setRemovePhoto(true);
                          setDefaultAvatarDraft(null);
                        }}
                      >
                        <Trash2 className="size-4" /> حذف عکس
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="profile-name" className="text-xs font-semibold">نام دلخواه <span className="font-normal text-muted-foreground">(اختیاری)</span></label>
                <input
                  id="profile-name"
                  type="text"
                  value={nameDraft}
                  maxLength={60}
                  placeholder="نامی که دوست داری با آن صدایت کنیم"
                  onChange={(event) => setNameDraft(event.target.value)}
                  className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none placeholder:text-muted-foreground/70 focus:border-primary"
                />
                <p className="text-[11px] leading-5 text-muted-foreground">اگر دوست نداری نامی نمایش داده شود، این بخش را خالی بگذار.</p>
              </div>

              <div className="space-y-2">
                <label htmlFor="profile-bio" className="text-xs font-semibold">معرفی کوتاه <span className="font-normal text-muted-foreground">(اختیاری)</span></label>
                <textarea
                  id="profile-bio"
                  rows={3}
                  value={bioDraft}
                  maxLength={240}
                  placeholder="اگر دوست داری، چند کلمه درباره مسیرت بنویس"
                  onChange={(event) => setBioDraft(event.target.value)}
                  className="w-full resize-none rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none placeholder:text-muted-foreground/70 focus:border-primary"
                />
              </div>

              <Button
                variant="ghost"
                type="submit"
                disabled={saving}
                className="rounded-xl bg-primary px-5 py-2 text-xs font-semibold text-primary-foreground"
              >
                {saving && <LoaderCircle className="size-4 animate-spin" />}
                {saving ? "در حال ذخیره…" : "ذخیره تغییرات"}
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
                  : "اطلاعات مسیر، یادداشت‌ها و عکس پروفایل فقط روی همین دستگاه و مرورگر ذخیره می‌شوند و پشتیبان ابری ندارند."}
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
            هدف، اقدامات روزانه، یادداشت‌ها و عکس پروفایل تو خصوصی هستند و هیچ بخش عمومی یا اشتراک‌گذاری اجتماعی فعال نیست.
            {accountUser ? " فقط از طریق حساب شخصی خودت به آن‌ها دسترسی داری." : " با پاک‌کردن داده مرورگر ممکن است حذف شوند."}
          </p>
        </section>
      </div>
    </AppShell>
  );
}
