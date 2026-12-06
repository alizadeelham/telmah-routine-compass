import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, Image as ImageIcon, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { POST_TYPE_META, type PostType } from "@/data/telmah-mock";
import { useTelmah } from "@/lib/telmah-store";

export const Route = createFileRoute("/create-post")({
  validateSearch: (search: Record<string, unknown>): { draft?: string } =>
    typeof search["draft"] === "string" ? { draft: search["draft"] } : {},
  head: () => ({
    meta: [
      { title: "ایجاد پست | تلماه" },
      {
        name: "description",
        content: "دستاورد، مسیر یا آموخته جدیدت را با همراهان تلماه به اشتراک بگذار.",
      },
      { property: "og:title", content: "ایجاد پست | تلماه" },
      { property: "og:description", content: "اشتراک‌گذاری تجربه و رشد در تلماه." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CreatePostPage,
});

function CreatePostPage() {
  const { draft } = Route.useSearch();
  const navigate = useNavigate();
  const { groups, createPost } = useTelmah();
  const joinedGroups = groups.filter((g) => g.joined);

  const [type, setType] = useState<PostType>("achievement");
  const [content, setContent] = useState(draft ?? "");
  const [imageUrl, setImageUrl] = useState("");
  const [destination, setDestination] = useState<string>("public");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      toast.error("لطفاً متن تجربه‌ات را بنویس.");
      return;
    }
    createPost({
      type,
      content,
      ...(destination !== "public" ? { groupId: destination } : {}),
      ...(imageUrl.trim() ? { imageUrl: imageUrl.trim() } : {}),
    });
    toast.success("تجربه تو با موفقیت منتشر شد.");
    void navigate({ to: "/community" });
  };

  return (
    <AppShell title="ثبت تجربه جدید" subtitle="تجربه‌ات می‌تواند الهام‌بخش یک همراه دیگر باشد">
      <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-6">
        <section className="space-y-3">
          <h2 className="text-sm font-bold">۱. نوع پست را انتخاب کن</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {(Object.keys(POST_TYPE_META) as PostType[]).map((key) => {
              const active = type === key;
              return (
                <Button
                  variant="ghost"
                  key={key}
                  type="button"
                  onClick={() => setType(key)}
                  className={`telmah-card h-auto whitespace-normal flex flex-col items-start gap-1.5 p-4 text-right transition-colors ${
                    active ? "border-primary bg-sage-light/70" : "hover:bg-cream/60"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="text-sm font-bold">{POST_TYPE_META[key].label}</span>
                    {active && <Check className="h-4 w-4 text-primary" />}
                  </div>
                  <span className="text-[11px] leading-5 text-muted-foreground">
                    {POST_TYPE_META[key].description}
                  </span>
                </Button>
              );
            })}
          </div>
        </section>

        <section className="space-y-2">
          <label htmlFor="post-content" className="text-sm font-bold">
            ۲. از تجربه‌ات بنویس
          </label>
          <textarea
            id="post-content"
            rows={5}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="مثلاً این هفته تونستم سه روز پشت سر هم ۱۵ دقیقه مطالعه کنم و حس خیلی خوبی داشتم..."
            className="w-full resize-none rounded-2xl border border-input bg-card p-4 text-sm leading-7 outline-none focus:border-primary"
          />
        </section>

        <section className="space-y-2">
          <label htmlFor="post-image" className="flex items-center gap-1.5 text-sm font-bold">
            <ImageIcon className="h-4 w-4 text-primary" />
            <span>۳. تصویر اختیاری (لینک تصویر)</span>
          </label>
          <input
            id="post-image"
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://... (اختیاری)"
            className="w-full rounded-2xl border border-input bg-card px-4 py-3 text-xs outline-none focus:border-primary"
          />
        </section>

        <section className="space-y-2">
          <label htmlFor="post-dest" className="text-sm font-bold">
            ۴. محل انتشار
          </label>
          <select
            id="post-dest"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            className="w-full rounded-2xl border border-input bg-card px-4 py-3 text-sm outline-none focus:border-primary"
          >
            <option value="public">فضای عمومی همراهان</option>
            {joinedGroups.map((g) => (
              <option key={g.id} value={g.id}>
                گروه {g.name}
              </option>
            ))}
          </select>
        </section>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            variant="outline"
            type="button"
            onClick={() => void navigate({ to: "/community" })}
            className="rounded-2xl border border-border bg-card px-5 py-3 text-sm font-medium text-muted-foreground hover:bg-cream"
          >
            انصراف
          </Button>
          <Button
            type="submit"
            className="inline-flex items-center gap-2 rounded-2xl bg-primary px-7 py-3 text-sm font-semibold text-primary-foreground shadow-xs hover:opacity-95"
          >
            <Send className="h-4 w-4" />
            <span>انتشار پست</span>
          </Button>
        </div>
      </form>
    </AppShell>
  );
}
