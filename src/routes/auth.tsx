import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, LoaderCircle, Mail } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import telmahLogo from "@/assets/telmah-logo.png.asset.json";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useTelmahAuth } from "@/lib/telmah-auth";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "ورود یا ایجاد حساب | تلما" },
      { name: "description", content: "ورود اختیاری به تلما برای نگهداری مسیر، پیشرفت و یادداشت‌های شخصی." },
      { property: "og:title", content: "ورود یا ایجاد حساب | تلما" },
      { property: "og:description", content: "حساب بساز یا وارد شو؛ استفاده از تلما بدون حساب هم ممکن است." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

type Mode = "signin" | "signup" | "forgot";

function GoogleLogo() {
  return (
    <svg aria-hidden="true" className="size-[18px]" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}

function AuthPage() {
  const navigate = useNavigate();
  const { user, ready } = useTelmahAuth();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (ready && user) void navigate({ to: "/home", replace: true });
  }, [navigate, ready, user]);

  const oauth = async (provider: "google" | "lovable") => {
    setBusy(true);
    setError("");
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
    if (result.error) setError("ورود انجام نشد؛ لطفاً دوباره تلاش کن.");
    if (!result.redirected && !result.error) void navigate({ to: "/home" });
    setBusy(false);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (mode === "forgot") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (resetError) throw resetError;
        setMessage("لینک تغییر رمز به ایمیلت ارسال شد؛ لطفاً صندوق ورودی را بررسی کن.");
      } else if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (signUpError) throw signUpError;
        if (!data.session) {
          setMessage("حسابت ساخته شد. برای تأیید ایمیل، لینک ارسال‌شده را باز کن؛ سپس وارد تلما می‌شوی.");
        } else {
          void navigate({ to: "/home" });
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        void navigate({ to: "/home" });
      }
    } catch {
      setError(mode === "signin" ? "ایمیل یا رمز درست نیست، یا ایمیل هنوز تأیید نشده است." : "عملیات انجام نشد؛ اطلاعات را بررسی کن و دوباره تلاش کن.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="telmah-surface min-h-svh px-4 py-6 sm:flex sm:items-center sm:justify-center sm:py-12">
      <main className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Link to="/" className="flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
            <img src={telmahLogo.url} alt="تلما" className="size-10 rounded-xl object-cover" />
            <span className="font-bold">تلما</span>
          </Link>
          <Link to="/home" className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
            <ArrowRight className="size-3.5" /> ادامه بدون حساب
          </Link>
        </div>
        <section className="telmah-card rounded-3xl p-5 sm:p-8">
          <div className="text-right">
            <h1 className="text-2xl font-bold leading-10">{mode === "signup" ? "ساخت حساب در تلما" : mode === "forgot" ? "بازیابی رمز" : "ورود به حساب"}</h1>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">{mode === "forgot" ? "ایمیلت را بنویس تا لینک تغییر رمز را دریافت کنی." : "برای نگهداری مسیرت روی حساب شخصی وارد شو؛ ورود کاملاً اختیاری است."}</p>
          </div>

          <form onSubmit={submit} className="mt-6 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">ایمیل</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute right-4 top-4 size-4 text-muted-foreground" />
                <Input id="email" type="email" dir="ltr" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 rounded-xl bg-background pr-11 text-left text-base shadow-none md:text-base" placeholder="you@example.com" />
              </div>
            </div>
            {mode !== "forgot" && (
              <div className="space-y-2">
                <Label htmlFor="password">رمز عبور</Label>
                <Input id="password" type="password" dir="ltr" required minLength={6} autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 rounded-xl bg-background text-left text-base shadow-none md:text-base" />
              </div>
            )}
            {error && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-xs leading-6 text-destructive">{error}</p>}
            {message && <p role="status" className="rounded-xl bg-sage-light/60 p-3 text-xs leading-6 text-foreground">{message}</p>}
            <Button type="submit" className="h-12 w-full rounded-xl text-base" disabled={busy}>
              {busy && <LoaderCircle className="animate-spin" />}
              {mode === "signup" ? "ایجاد حساب" : mode === "forgot" ? "ارسال لینک بازیابی" : "ورود به تلما"}
            </Button>
          </form>

          {mode !== "forgot" && (
            <>
              <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />یا ادامه با<span className="h-px flex-1 bg-border" /></div>
              <div className="space-y-3">
                <Button type="button" variant="outline" disabled={busy} onClick={() => void oauth("google")} className="h-12 w-full gap-2.5 rounded-xl border font-medium" style={{ backgroundColor: "#FFFFFF", borderColor: "#747775", color: "#1F1F1F" }}>
                  <GoogleLogo /> ادامه با Google
                </Button>
                <Button type="button" variant="outline" disabled={busy} onClick={() => void oauth("lovable")} className="h-12 w-full rounded-xl">
                  <LovableMark className="size-[18px]" /> ادامه با Lovable
                </Button>
              </div>
            </>
          )}

          <div className="mt-6 flex flex-col items-center gap-1 border-t border-border pt-4 text-sm text-muted-foreground">
            {mode === "forgot" ? (
              <button type="button" className="min-h-11 rounded-lg px-2 font-medium text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring" onClick={() => { setMode("signin"); setError(""); setMessage(""); }}>بازگشت به ورود</button>
            ) : (
              <>
                <button type="button" className="min-h-11 rounded-lg px-2 font-medium text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring" onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(""); setMessage(""); }}>
                  {mode === "signin" ? "حساب نداری؟ ایجاد حساب" : "حساب داری؟ ورود"}
                </button>
                {mode === "signin" && <button type="button" className="min-h-11 rounded-lg px-2 hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring" onClick={() => { setMode("forgot"); setError(""); setMessage(""); }}>رمز را فراموش کرده‌ام</button>}
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
