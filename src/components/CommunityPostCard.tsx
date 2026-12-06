import { useState } from "react";
import {
  Award,
  Ban,
  BookOpen,
  Bookmark,
  Compass,
  Flag,
  MessageCircle,
  MoreHorizontal,
  Send,
  Pencil,
  Sparkles,
  HandHeart,
  Sprout,
  Heart,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  POST_TYPE_META,
  REACTION_META,
  type CommunityPost,
  type ReactionKey,
} from "@/data/telmah-mock";
import { toPersianDigits } from "@/lib/persian";
import { useTelmah } from "@/lib/telmah-store";

const TYPE_STYLE = {
  achievement: { icon: Award, className: "bg-gold-soft", border: "border-s-gold" },
  journey: { icon: Compass, className: "bg-sage-light", border: "border-s-sage" },
  learning: { icon: BookOpen, className: "bg-muted", border: "border-s-primary" },
};

const REACTION_ICONS = {
  inspired: Sparkles,
  bravo: HandHeart,
  keepGoing: Sprout,
  lovely: Heart,
};

export function CommunityPostCard({ post }: { post: CommunityPost }) {
  const {
    user,
    toggleReaction,
    addComment,
    savedPostIds,
    toggleSavedPost,
    reportPost,
    blockAuthor,
    editPost,
  } = useTelmah();
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [action, setAction] = useState<"report" | "block" | "edit" | null>(null);
  const [editedContent, setEditedContent] = useState(post.content);
  const [reason, setReason] = useState("محتوای نامناسب");
  const style = TYPE_STYLE[post.type];
  const Icon = style.icon;
  const saved = savedPostIds.includes(post.id);
  return (
    <article
      className={`telmah-card border-s-[3px] p-4 sm:p-5 ${style.border}`}
      aria-label={`پست ${post.authorName}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className={`flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${style.className}`}
          >
            {post.authorInitials}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold">{post.authorName}</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              {post.createdAt}
              {post.groupName ? ` · ${post.groupName}` : ""}
            </p>
          </div>
        </div>
        <div className="relative flex shrink-0 gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            title={saved ? "حذف از ذخیره‌ها" : "ذخیره پست"}
            aria-label={saved ? "حذف از ذخیره‌ها" : "ذخیره پست"}
            aria-pressed={saved}
            onClick={() => toggleSavedPost(post.id)}
          >
            <Bookmark className={saved ? "fill-primary text-primary" : "text-muted-foreground"} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            title="گزینه‌های پست"
            aria-label="گزینه‌های پست"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <MoreHorizontal />
          </Button>
          {menuOpen && (
            <div className="absolute end-0 top-10 z-10 w-48 rounded-lg border border-border bg-popover p-1">
              {(post.isOwn || post.authorName === user.name) && (
                <Button
                  variant="ghost"
                  className="w-full justify-start text-xs"
                  onClick={() => {
                    setEditedContent(post.content);
                    setAction("edit");
                    setMenuOpen(false);
                  }}
                >
                  <Pencil />
                  ویرایش پست من
                </Button>
              )}
              <Button
                variant="ghost"
                className="w-full justify-start text-xs"
                onClick={() => {
                  setAction("report");
                  setMenuOpen(false);
                }}
              >
                <Flag />
                گزارش محتوا
              </Button>
              {post.authorName !== user.name && (
                <Button
                  variant="ghost"
                  className="w-full justify-start text-xs"
                  onClick={() => {
                    setAction("block");
                    setMenuOpen(false);
                  }}
                >
                  <Ban />
                  مسدودسازی نویسنده
                </Button>
              )}
              <Button
                variant="ghost"
                className="w-full text-xs text-muted-foreground"
                onClick={() => setMenuOpen(false)}
              >
                بستن
              </Button>
            </div>
          )}
        </div>
      </div>
      <div
        className={`mt-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${style.className}`}
      >
        <Icon className="size-3.5" />
        {POST_TYPE_META[post.type].label}
      </div>
      <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-8">{post.content}</p>
      {post.imageUrl && (
        <img
          src={post.imageUrl}
          alt="تصویر پیوست پست"
          className="mt-4 max-h-80 w-full rounded-lg object-contain"
        />
      )}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        <div className="grid w-full max-w-72 grid-cols-4 gap-1">
          {(Object.keys(REACTION_META) as ReactionKey[]).map((key) => {
            const ReactionIcon = REACTION_ICONS[key];
            const selected = post.userReactions.includes(key);
            return (
              <Button
                key={key}
                variant={selected ? "secondary" : "ghost"}
                size="sm"
                className="h-14 min-w-0 flex-col gap-1 rounded-lg px-1 text-[10px] font-normal text-foreground hover:text-primary"
                aria-label={REACTION_META[key]}
                title={REACTION_META[key]}
                aria-pressed={selected}
                onClick={() => toggleReaction(post.id, key)}
              >
                <ReactionIcon
                  aria-hidden="true"
                  className={`size-5 shrink-0 ${selected ? "text-primary" : "text-muted-foreground"} ${key === "lovely" && selected ? "fill-primary/20" : ""}`}
                  strokeWidth={1.6}
                />
                <span className="whitespace-nowrap leading-4">{REACTION_META[key]}</span>
              </Button>
            );
          })}
        </div>
        <Button
          variant="ghost"
          size="sm"
          aria-expanded={commentsOpen}
          onClick={() => setCommentsOpen((open) => !open)}
        >
          <MessageCircle />
          {toPersianDigits(post.comments.length)} نظر
        </Button>
      </div>
      {commentsOpen && (
        <div className="mt-3 space-y-3 border-t border-border pt-4">
          {post.comments.map((comment) => (
            <div key={comment.id} className="border-s-2 border-s-sage ps-3 text-xs">
              <p className="font-semibold">
                {comment.authorName}
                <span className="font-normal text-muted-foreground"> · {comment.createdAt}</span>
              </p>
              <p className="mt-1 break-words leading-6 text-muted-foreground">{comment.text}</p>
            </div>
          ))}
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!draft.trim()) return;
              addComment(post.id, draft);
              setDraft("");
              toast.success("پیام همراهی ثبت شد.");
            }}
          >
            <input
              className="telmah-input min-w-0 flex-1"
              aria-label="متن نظر"
              placeholder="یک جمله همراهانه بنویس…"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <Button type="submit" size="icon" aria-label="ارسال نظر" disabled={!draft.trim()}>
              <Send />
            </Button>
          </form>
        </div>
      )}
      <Dialog
        open={action !== null}
        onOpenChange={(open) => {
          if (!open) setAction(null);
        }}
      >
        <DialogContent dir="rtl">
          <DialogTitle>
            {action === "edit"
              ? "ویرایش پست من"
              : action === "report"
                ? "گزارش محتوای نامناسب"
                : `مسدودسازی ${post.authorName}`}
          </DialogTitle>
          <DialogDescription className="leading-7">
            {action === "edit"
              ? "متن تازه فقط با تأیید تو جایگزین می‌شود."
              : action === "report"
                ? "در نسخه فعلی، این پست برای تو پنهان و انتخابت در همین مرورگر ثبت می‌شود؛ گزارشی به مدیر ارسال نمی‌شود."
                : "پست‌های این نویسنده در خانه و گروه‌ها هم برای تو پنهان می‌شوند. از پروفایل می‌توانی رفع مسدودسازی کنی."}
          </DialogDescription>
          {action === "edit" && (
            <textarea
              className="telmah-input"
              aria-label="متن تازه پست"
              rows={5}
              value={editedContent}
              onChange={(e) => setEditedContent(e.target.value)}
            />
          )}
          {action === "report" && (
            <label className="space-y-2 text-sm">
              <span>دلیل گزارش</span>
              <select
                className="telmah-input mt-2"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              >
                <option>محتوای نامناسب</option>
                <option>آزار و توهین</option>
                <option>اطلاعات گمراه‌کننده</option>
                <option>تبلیغ و هرزنامه</option>
              </select>
            </label>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setAction(null)}>
              انصراف
            </Button>
            <Button
              disabled={action === "edit" && !editedContent.trim()}
              onClick={() => {
                if (action === "edit") editPost(post.id, editedContent);
                else if (action === "report") reportPost(post.id, reason);
                else blockAuthor(post.authorName);
                setAction(null);
              }}
            >
              {action === "edit"
                ? "ذخیره تغییرات"
                : action === "report"
                  ? "ثبت و پنهان کردن"
                  : "مسدودسازی"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </article>
  );
}
