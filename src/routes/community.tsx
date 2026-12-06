import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Compass, MessageCircle, Plus, Send, Sparkles, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import {
  POST_TYPE_META,
  REACTION_META,
  type CommunityGroup,
  type PostType,
  type ReactionKey,
} from "@/data/telmah-mock";
import { toPersianDigits } from "@/lib/persian";
import { useTelmah } from "@/lib/telmah-store";

export const Route = createFileRoute("/community")({
  head: () => ({
    meta: [
      { title: "همراهان | تلماه" },
      { name: "description", content: "فضای عمومی الهام‌بخش، گروه‌های هم‌مسیر و چالش‌های غیررقابتی در تلماه." },
      { property: "og:title", content: "همراهان | تلماه" },
      { property: "og:description", content: "از تجربه و پیشرفت دیگران الهام بگیر." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CommunityPage,
});

type TabKey = "feed" | "groups" | "challenges";

function CommunityPage() {
  const {
    posts,
    groups,
    challenges,
    toggleReaction,
    addComment,
    toggleGroupMembership,
    toggleChallengeJoin,
    checkInChallenge,
  } = useTelmah();

  const [tab, setTab] = useState<TabKey>("feed");
  const [typeFilter, setTypeFilter] = useState<PostType | "all">("all");
  const [selectedGroup, setSelectedGroup] = useState<CommunityGroup | null>(null);
  const [openComments, setOpenComments] = useState<Record<string, boolean>>({});
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});

  const filteredPosts = posts.filter((p) => (typeFilter === "all" ? true : p.type === typeFilter));

  const handleCommentSubmit = (postId: string) => {
    const text = commentDrafts[postId] ?? "";
    if (!text.trim()) return;
    addComment(postId, text);
    setCommentDrafts((prev) => ({ ...prev, [postId]: "" }));
    toast.success("پیام همراهی تو ثبت شد.");
  };

  return (
    <AppShell
      title="همراهان"
      subtitle="فضایی برای الهام گرفتن، نه مقایسه کردن"
      action={
        <Link
          to="/create-post"
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>پست جدید</span>
        </Link>
      }
    >
      <div className="space-y-5">
        <div className="grid grid-cols-3 gap-2 rounded-2xl bg-cream p-1.5">
          {(
            [
              { key: "feed", label: "فضای عمومی", icon: Sparkles },
              { key: "groups", label: "گروه‌ها", icon: Users },
              { key: "challenges", label: "چالش‌ها", icon: Compass },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setTab(item.key);
                  setSelectedGroup(null);
                }}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold transition-colors ${
                  active ? "bg-card text-foreground shadow-xs" : "text-muted-foreground"
                }`}
              >
                <Icon className="h-4 w-4 text-primary" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {tab === "feed" && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { key: "all", label: "همه تجربه‌ها" },
                  { key: "achievement", label: "دستاورد من" },
                  { key: "journey", label: "مسیر من" },
                  { key: "learning", label: "آموخته من" },
                ] as const
              ).map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setTypeFilter(f.key)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    typeFilter === f.key
                      ? "bg-primary text-primary-foreground"
                      : "bg-card border border-border text-muted-foreground hover:bg-cream"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              {filteredPosts.map((post) => {
                const commentsOpen = Boolean(openComments[post.id]);
                return (
                  <article key={post.id} className="telmah-card space-y-4 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sage-light text-xs font-bold text-foreground">
                          {post.authorInitials}
                        </div>
                        <div>
                          <p className="text-sm font-bold">{post.authorName}</p>
                          <p className="text-[11px] text-muted-foreground">
                            {post.createdAt}
                            {post.groupName ? ` · گروه ${post.groupName}` : ""}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                          post.type === "achievement"
                            ? "bg-gold-soft text-foreground"
                            : post.type === "journey"
                              ? "bg-sage-light text-foreground"
                              : "bg-cream text-foreground"
                        }`}
                      >
                        {POST_TYPE_META[post.type].label}
                      </span>
                    </div>

                    <p className="text-sm leading-7 text-foreground">{post.content}</p>

                    {post.imageUrl && (
                      <img
                        src={post.imageUrl}
                        alt="تصویر پیوست پست"
                        className="h-56 w-full rounded-2xl object-cover"
                      />
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
                      <div className="flex flex-wrap gap-1.5">
                        {(Object.keys(REACTION_META) as ReactionKey[]).map((rKey) => {
                          const active = post.userReactions.includes(rKey);
                          return (
                            <button
                              key={rKey}
                              type="button"
                              onClick={() => toggleReaction(post.id, rKey)}
                              className={`rounded-full px-3 py-1.5 text-[11px] font-medium transition-colors ${
                                active
                                  ? "bg-sage-light text-foreground ring-1 ring-primary/40"
                                  : "bg-cream/80 text-muted-foreground hover:bg-cream"
                              }`}
                            >
                              {REACTION_META[rKey]}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setOpenComments((prev) => ({ ...prev, [post.id]: !prev[post.id] }))
                        }
                        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-muted-foreground hover:bg-cream"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>{toPersianDigits(post.comments.length)} نظر</span>
                      </button>
                    </div>

                    {commentsOpen && (
                      <div className="space-y-3 rounded-2xl bg-cream/60 p-3.5">
                        {post.comments.map((c) => (
                          <div key={c.id} className="space-y-0.5 text-xs">
                            <p className="font-semibold text-foreground">
                              {c.authorName}{" "}
                              <span className="font-normal text-muted-foreground">· {c.createdAt}</span>
                            </p>
                            <p className="leading-6 text-muted-foreground">{c.text}</p>
                          </div>
                        ))}
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={commentDrafts[post.id] ?? ""}
                            onChange={(e) =>
                              setCommentDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                            }
                            placeholder="یک جمله همراهانه بنویس..."
                            className="flex-1 rounded-xl border border-input bg-card px-3 py-2 text-xs outline-none focus:border-primary"
                          />
                          <button
                            type="button"
                            onClick={() => handleCommentSubmit(post.id)}
                            className="inline-flex items-center justify-center rounded-xl bg-primary px-3 py-2 text-primary-foreground"
                            aria-label="ارسال نظر"
                          >
                            <Send className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {tab === "groups" && !selectedGroup && (
          <div className="grid gap-4 sm:grid-cols-2">
            {groups.map((group) => (
              <div key={group.id} className="telmah-card flex flex-col justify-between p-5">
                <div>
                  <div
                    className={`mb-4 flex h-24 items-end rounded-2xl p-4 ${
                      group.coverTint === "sage"
                        ? "bg-sage-light"
                        : group.coverTint === "gold"
                          ? "bg-gold-soft"
                          : "bg-cream"
                    }`}
                  >
                    <span className="rounded-full bg-card/90 px-3 py-1 text-[11px] font-medium">
                      {toPersianDigits(group.memberCount)} همراه
                    </span>
                  </div>
                  <h3 className="text-base font-bold">{group.name}</h3>
                  <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
                    {group.description}
                  </p>
                </div>
                <div className="mt-5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      toggleGroupMembership(group.id);
                      toast.success(
                        group.joined ? `از گروه «${group.name}» خارج شدی.` : `به گروه «${group.name}» پیوستی!`,
                      );
                    }}
                    className={`flex-1 rounded-xl py-2 text-xs font-semibold transition-colors ${
                      group.joined
                        ? "border border-border bg-cream text-foreground"
                        : "bg-primary text-primary-foreground"
                    }`}
                  >
                    {group.joined ? "عضو هستی" : "عضویت در گروه"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedGroup(group)}
                    className="rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-medium hover:bg-cream"
                  >
                    مشاهده گروه
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "groups" && selectedGroup && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setSelectedGroup(null)}
              className="text-xs font-medium text-primary hover:underline"
            >
              بازگشت به همه گروه‌ها
            </button>
            {(() => {
              const liveGroup = groups.find((g) => g.id === selectedGroup.id) ?? selectedGroup;
              const groupPosts = posts.filter((p) => p.groupId === liveGroup.id);
              return (
                <div className="space-y-4">
                  <div className="telmah-card p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <h2 className="text-xl font-bold">{liveGroup.name}</h2>
                        <p className="mt-1.5 text-sm text-muted-foreground">{liveGroup.description}</p>
                        <p className="mt-2 text-xs text-muted-foreground">
                          {toPersianDigits(liveGroup.memberCount)} همراه · چالش فعال: {liveGroup.activeChallengeTitle}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleGroupMembership(liveGroup.id)}
                        className={`rounded-2xl px-5 py-2.5 text-xs font-semibold ${
                          liveGroup.joined
                            ? "border border-border bg-cream text-foreground"
                            : "bg-primary text-primary-foreground"
                        }`}
                      >
                        {liveGroup.joined ? "خروج از گروه" : "عضویت در گروه"}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold">پست‌های اعضای این گروه</h3>
                    {groupPosts.length === 0 ? (
                      <p className="telmah-card p-5 text-xs text-muted-foreground">
                        هنوز پستی در این گروه منتشر نشده؛ اولین نفر باش!
                      </p>
                    ) : (
                      groupPosts.map((p) => (
                        <div key={p.id} className="telmah-card p-4">
                          <p className="text-xs font-bold">{p.authorName}</p>
                          <p className="mt-1.5 text-sm leading-7">{p.content}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {tab === "challenges" && (
          <div className="space-y-4">
            <p className="rounded-2xl bg-sage-light/60 px-4 py-3 text-xs leading-6 text-foreground">
              چالش‌های تلماه بدون رتبه‌بندی و رقابت هستند؛ هر کسی با ریتم خودش همراه می‌شود.
            </p>
            <div className="grid gap-4 md:grid-cols-3">
              {challenges.map((ch) => {
                const pct = Math.round((ch.completedDays / ch.durationDays) * 100);
                return (
                  <div key={ch.id} className="telmah-card flex flex-col justify-between p-5">
                    <div>
                      <span className="rounded-full bg-gold-soft px-3 py-1 text-[11px] font-semibold">
                        {ch.groupName}
                      </span>
                      <h3 className="mt-3 text-base font-bold">{ch.title}</h3>
                      <p className="mt-1.5 text-xs leading-6 text-muted-foreground">
                        {ch.description}
                      </p>
                      <p className="mt-3 text-[11px] text-muted-foreground">
                        {toPersianDigits(ch.participantsCount)} همراه در این مسیر
                      </p>
                    </div>

                    <div className="mt-4 space-y-3">
                      {ch.joined && (
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span>پیشرفت تو</span>
                            <span className="font-semibold text-primary">
                              {toPersianDigits(ch.completedDays)} از {toPersianDigits(ch.durationDays)} روز
                            </span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-sage-light">
                            <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      )}

                      {ch.joined ? (
                        <button
                          type="button"
                          disabled={ch.checkedInToday}
                          onClick={() => {
                            checkInChallenge(ch.id);
                            toast.success(`امروز در چالش «${ch.title}» ثبت شد!`);
                          }}
                          className={`flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold ${
                            ch.checkedInToday
                              ? "bg-sage-light text-foreground"
                              : "bg-primary text-primary-foreground"
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>{ch.checkedInToday ? "حضور امروز ثبت شد" : "ثبت همراهی امروز"}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            toggleChallengeJoin(ch.id);
                            toast.success(`به چالش «${ch.title}» پیوستی!`);
                          }}
                          className="w-full rounded-xl bg-primary py-2.5 text-xs font-semibold text-primary-foreground"
                        >
                          شرکت در چالش
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}