import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { TelmahProvider, useTelmah } from "@/lib/telmah-store";

let current: ReturnType<typeof useTelmah> | null = null;
function Probe() {
  current = useTelmah();
  return null;
}
function state() {
  if (!current) throw new Error("Missing provider");
  return current;
}
beforeEach(() => {
  window.localStorage.clear();
  render(
    <TelmahProvider>
      <Probe />
    </TelmahProvider>,
  );
});
afterEach(() => {
  cleanup();
  current = null;
});

describe("Consent and persistence", () => {
  it("completing a private milestone prepares a suggestion but never publishes", () => {
    const before = state().posts.length;
    act(() => state().addMilestone("g-3", "private-unique-title", "private-note"));
    const milestone = state().milestones.find((m) => m.title === "private-unique-title");
    if (!milestone) throw new Error("Missing milestone");
    act(() => state().completeMilestone(milestone.id));
    expect(state().shareSuggestion?.isPrivate).toBe(true);
    expect(state().shareSuggestion?.draft).not.toContain("private-unique-title");
    expect(state().posts).toHaveLength(before);
    act(() => state().dismissShareSuggestion());
    expect(state().posts).toHaveLength(before);
    expect(state().shareSuggestion).toBeNull();
  });
  it("publishes only when explicitly requested", () => {
    const before = state().posts.length;
    act(() =>
      state().createPost({ type: "achievement", content: "A deliberate public achievement" }),
    );
    expect(state().posts).toHaveLength(before + 1);
    expect(state().posts[0]?.content).toBe("A deliberate public achievement");
  });
  it("removing a habit completion removes its activity and derived goal progress", () => {
    const before = state().goals.find((g) => g.id === "g-1")?.progress ?? 0;
    act(() => state().toggleHabitToday("h-1"));
    expect(state().activities.some((a) => a.habitId === "h-1" && a.date === state().today)).toBe(
      false,
    );
    expect(state().goals.find((g) => g.id === "g-1")?.progress).toBeLessThan(before);
    act(() => state().toggleHabitToday("h-1"));
    expect(
      state().activities.filter((a) => a.habitId === "h-1" && a.date === state().today),
    ).toHaveLength(1);
  });
  it("offers a suggestion after multiple successful activities without auto-posting", () => {
    const before = state().posts.length;
    act(() => state().logGoalActivity("g-1", "one"));
    act(() => state().logGoalActivity("g-1", "two"));
    expect(state().shareSuggestion).toBeNull();
    act(() => state().logGoalActivity("g-1", "three"));
    expect(state().shareSuggestion).not.toBeNull();
    expect(state().posts).toHaveLength(before);
  });
  it("saves posts, keeps report reason and permits unblocking", () => {
    act(() => state().toggleSavedPost("p-1"));
    expect(state().savedPostIds).toContain("p-1");
    act(() => state().reportPost("p-2", "آزار و توهین"));
    expect(state().hiddenPostIds).toContain("p-2");
    expect(state().reportReasons["p-2"]).toBe("آزار و توهین");
    act(() => state().blockAuthor("نگار فرهادی"));
    expect(state().blockedAuthors).toContain("نگار فرهادی");
    act(() => state().unblockAuthor("نگار فرهادی"));
    expect(state().blockedAuthors).not.toContain("نگار فرهادی");
  });
  it("records challenge check-ins once and includes them in activity reports", () => {
    act(() => state().checkInChallenge("ch-1"));
    act(() => state().checkInChallenge("ch-1"));
    expect(state().activities.filter((a) => a.challengeId === "ch-1")).toHaveLength(1);
  });
  it("preserves existing prototype state and migrates old milestones additively", () => {
    const original = state();
    const legacy = {
      user: { ...original.user, name: "نام قبلی کاربر" },
      habits: original.habits,
      goals: original.goals,
      milestones: original.milestones.map(({ goalId: _goalId, completed: _completed, ...m }) => m),
      groups: original.groups,
      challenges: original.challenges,
      posts: original.posts,
    };
    cleanup();
    window.localStorage.setItem("telmah_mvp_state_v1", JSON.stringify(legacy));
    render(<TelmahProvider><Probe /></TelmahProvider>);
    expect(state().user.name).toBe("نام قبلی کاربر");
    expect(state().posts).toHaveLength(legacy.posts.length);
    expect(state().activities.length).toBeGreaterThan(0);
    expect(state().milestones.find((m) => m.id === "m-1")?.goalId).toBe("g-1");
  });
});
