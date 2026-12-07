import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "تعیین رمز جدید | تلما" },
      { name: "description", content: "تعیین رمز جدید برای حساب شخصی تلما." },
      { property: "og:title", content: "تعیین رمز جدید | تلما" },
      { property: "og:description", content: "بازیابی امن دسترسی به حساب تلما." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [validRecovery, setValidRecovery] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    setValidRecovery(hash.get("type") === "recovery");
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) {
      setError("رمز جدید ثبت نشد؛ لینک ممکن است منقضی شده باشد. دوباره درخواست بازیابی بده.");
      return;
    }
    toast.success("رمز جدیدت ذخیره شد.");
    void navigate({ to: "/home", replace: true });
  };

  return (
    <div className="telmah-surface flex min-h-screen items-center justify-center px-4">
      <main className="telmah-card w-full max-w-sm p-6">
        <h1 className="text-xl font-bold">تعیین رمز جدید</h1>
        {validRecovery ? (
          <form onSubmit={submit} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-password">رمز جدید</Label>
              <Input id="new-password" type="password" dir="ltr" required minLength={6} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 text-left" />
            </div>
            {error && <p role="alert" className="text-xs leading-6 text-destructive">{error}</p>}
            <Button type="submit" className="w-full" disabled={busy}>ذخیره رمز جدید</Button>
          </form>
        ) : (
          <div className="mt-4 space-y-4">
            <p className="text-xs leading-7 text-muted-foreground">این لینک بازیابی معتبر نیست یا باز شدن آن کامل نشده است. از صفحه ورود دوباره درخواست بازیابی بده.</p>
            <Button asChild variant="outline" className="w-full"><Link to="/auth">بازگشت به ورود</Link></Button>
          </div>
        )}
      </main>
    </div>
  );
}
