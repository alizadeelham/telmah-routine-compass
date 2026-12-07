import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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
  vi.restoreAllMocks();
  current = null;
});

describe("Consent and persistence", () => {
  it("allows an optional blank display name without changing the saved journey", async () => {
    const beforeJourney = state().activeJourney;
    await act(async () => {
      expect(await state().updateProfile("", "معرفی اختیاری")).toBe(true);
    });
    expect(state().user.name).toBe("");
    expect(state().user.avatarInitials).toBe("تل");
    expect(state().user.bio).toBe("معرفی اختیاری");
    expect(state().activeJourney).toEqual(beforeJourney);
  });

  it("keeps a ready-made profile picture after saving and lets the user remove it again", async () => {
    await act(async () => {
      expect(await state().updateProfile("", "", null, false, "girl")).toBe(true);
    });
    expect(state().user.avatarIsDefault).toBe(true);
    expect(state().user.avatarUrl).toContain("/__l5e/assets-v1/");

    await act(async () => {
      expect(await state().updateProfile("", "", null, true, null)).toBe(true);
    });
    expect(state().user.avatarUrl).toBeUndefined();
    expect(state().user.avatarIsDefault).toBeUndefined();
  });

  it("only confirmed suggestion acceptance creates a private goal and its linked scheduled habit", () => {
    const beforeGoals = state().goals.length;
    const beforeHabits = state().habits.length;
    const beforePosts = state().posts.length;
    act(() =>
      state().acceptGoalSuggestion({
        title: "هدف انتخابی",
        habitTitle: "۵ دقیقه مطالعه",
        category: "reading",
        description: "قبل از خواب",
        scheduledDays: [0, 2, 4],
      }),
    );
    expect(state().goals).toHaveLength(beforeGoals + 1);
    expect(state().habits).toHaveLength(beforeHabits + 1);
    expect(state().goals[0]?.isPrivate).toBe(true);
    expect(state().goals[0]?.linkedHabitIds).toEqual([state().habits[0]?.id]);
    expect(state().habits[0]?.scheduledDays).toEqual([0, 2, 4]);
    expect(state().goals[0]?.progress).toBe(0);
    expect(state().posts).toHaveLength(beforePosts);
  });
  it("removing plans retains dated activity records", () => {
    const before = state().activities;
    act(() => state().deleteHabit("h-1"));
    act(() => state().deleteGoal("g-1"));
    expect(state().habits.find((h) => h.id === "h-1")?.deletedOn).toBe(state().today);
    expect(state().goals.find((g) => g.id === "g-1")?.deletedOn).toBe(state().today);
    expect(state().activities).toEqual(before);
    act(() => state().toggleHabitToday("h-1"));
    expect(state().activities).toEqual(before);
  });
  it("editing a post cannot change another author's post", () => {
    const previous = state().posts.find((p) => p.id === "p-1")?.content;
    act(() => state().editPost("p-1", "متن غیرمجاز"));
    expect(state().posts.find((p) => p.id === "p-1")?.content).toBe(previous);
    act(() => state().createPost({ type: "journey", content: "متن خودم" }));
    const id = state().posts[0]?.id;
    if (!id) throw new Error("Missing own post");
    act(() => state().editPost(id, "متن ویرایش‌شده"));
    expect(state().posts.find((p) => p.id === id)?.content).toBe("متن ویرایش‌شده");
  });
  it("onboarding gives a new user one private goal and one linked habit, without community participation", () => {
    act(() =>
      state().completeOnboarding({
        name: "همراه",
        interests: ["reading"],
        initialGoal: "هدف شروع من",
        initialHabit: "دو دقیقه مطالعه",
      }),
    );
    expect(state().goals).toHaveLength(1);
    expect(state().habits).toHaveLength(1);
    expect(state().goals[0]?.isPrivate).toBe(true);
    expect(state().goals[0]?.linkedHabitIds).toEqual([state().habits[0]?.id]);
    expect(state().activities).toHaveLength(0);
    expect(state().groups.filter((g) => g.joined)).toHaveLength(0);
    expect(state().habits[0]?.streakDays).toBe(0);
    expect(state().user.privacy.showAchievements).toBe(false);
    expect(state().user.privacy.showGroups).toBe(false);
  });
  it("onboarding retains user-modified data instead of replacing it with a blank journey", () => {
    act(() => state().logGoalActivity("g-1", "فعالیت شخصی قبلی"));
    const before = state().goals.length;
    act(() =>
      state().completeOnboarding({
        name: "همراه",
        interests: ["reading"],
        initialGoal: "هدف جدید",
        initialHabit: "مطالعه کوچک",
      }),
    );
    expect(state().goals).toHaveLength(before + 1);
    expect(state().activities.some((a) => a.title === "فعالیت شخصی قبلی")).toBe(true);
  });
  it("editing or pausing a habit preserves its dated records and resumes later", () => {
    const before = state().activities.filter((a) => a.habitId === "h-1").length;
    act(() =>
      state().editHabit("h-1", {
        title: "مدیتیشن تازه",
        description: "یک توضیح خصوصی",
        category: "mindfulness",
        scheduledDays: [0, 1],
      }),
    );
    expect(state().habits.find((h) => h.id === "h-1")?.description).toBe("یک توضیح خصوصی");
    act(() => state().pauseHabit("h-1"));
    expect(state().habits.find((h) => h.id === "h-1")?.paused).toBe(true);
    expect(state().activities.filter((a) => a.habitId === "h-1")).toHaveLength(before);
    act(() => state().pauseHabit("h-1"));
    expect(state().habits.find((h) => h.id === "h-1")?.paused).toBe(false);
  });
  it("a paused goal rejects activities while preserving previous progress", () => {
    const before = state().activities.length;
    act(() => state().editGoal("g-1", "عنوان تازه", "این ماه", true));
    expect(state().goals.find((g) => g.id === "g-1")?.title).toBe("عنوان تازه");
    act(() => state().pauseGoal("g-1"));
    act(() => state().logGoalActivity("g-1", "نباید ثبت شود"));
    expect(state().activities).toHaveLength(before);
    act(() => state().pauseGoal("g-1"));
    act(() => state().logGoalActivity("g-1", "ادامه مسیر"));
    expect(state().activities).toHaveLength(before + 1);
  });
  it("an unscheduled habit cannot be recorded as today's planned activity", () => {
    const weekday = (new Date(`${state().today}T12:00:00Z`).getUTCDay() + 1) % 7;
    act(() =>
      state().createScheduledHabit({
        title: "روز دیگر",
        description: "",
        category: "reading",
        scheduledDays: [(weekday + 1) % 7],
      }),
    );
    const created = state().habits.find((h) => h.title === "روز دیگر");
    if (!created) throw new Error("Missing habit");
    act(() => state().toggleHabitToday(created.id));
    expect(state().activities.some((a) => a.habitId === created.id)).toBe(false);
  });
  it("editing a custom schedule keeps its original schedule version", () => {
    act(() =>
      state().createScheduledHabit({
        title: "برنامه قبلی",
        description: "",
        category: "reading",
        scheduledDays: [0, 2],
      }),
    );
    const habit = state().habits.find((h) => h.title === "برنامه قبلی");
    if (!habit) throw new Error("Missing habit");
    act(() =>
      state().editHabit(habit.id, {
        title: habit.title,
        description: "",
        category: "reading",
        scheduledDays: [1, 3],
      }),
    );
    expect(state().habits.find((h) => h.id === habit.id)?.scheduleHistory?.[0]?.days).toEqual([
      0, 2,
    ]);
    expect(
      state()
        .habits.find((h) => h.id === habit.id)
        ?.scheduleHistory?.at(-1)?.days,
    ).toEqual([1, 3]);
  });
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
    window.localStorage.removeItem("telma_active_guest_id");
    for (const key of Object.keys(window.localStorage)) {
      if (key.startsWith("telma_guest_v2_")) window.localStorage.removeItem(key);
    }
    window.localStorage.setItem("telmah_mvp_state_v1", JSON.stringify(legacy));
    render(
      <TelmahProvider>
        <Probe />
      </TelmahProvider>,
    );
    expect(state().user.name).toBe("نام قبلی کاربر");
    expect(state().posts).toHaveLength(legacy.posts.length);
    expect(state().activities.length).toBeGreaterThan(0);
    expect(state().milestones.find((m) => m.id === "m-1")?.goalId).toBe("g-1");
  });
  it("reports blocked browser storage instead of pretending the journey was saved", () => {
    cleanup();
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Storage blocked", "SecurityError");
    });
    render(
      <TelmahProvider>
        <Probe />
      </TelmahProvider>,
    );
    expect(state().storageError).toContain("ذخیره");
  });
  it("shows the guest storage explanation once after the first confirmed goal", () => {
    const plan = state().activeJourney?.plan;
    if (!plan) throw new Error("Missing sample plan");
    act(() =>
      state().startJourney(
        { domain: "general", goalText: "خواندن کتاب", timeframe: "یک ماه", whyImportant: "یادگیری", desiredOutcome: "", currentState: "", timeAndEnergy: "", constraints: "", concernsOrBeliefs: "" },
        plan,
      ),
    );
    expect(state().guestStorageNoticeOpen).toBe(true);
    expect(state().guestStorageNoticeSeen).toBe(true);
    expect(state().notifications[0]?.type).toBe("plan");
    act(() => state().dismissGuestStorageNotice());
    expect(state().guestStorageNoticeOpen).toBe(false);
  });
  it("marks only the selected notification or all notifications as read", () => {
    const plan = state().activeJourney?.plan;
    if (!plan) throw new Error("Missing sample plan");
    act(() =>
      state().startJourney(
        { domain: "general", goalText: "خواندن کتاب", timeframe: "یک ماه", whyImportant: "یادگیری", desiredOutcome: "", currentState: "", timeAndEnergy: "", constraints: "", concernsOrBeliefs: "" },
        plan,
      ),
    );
    const id = state().notifications[0]?.id;
    if (!id) throw new Error("Missing notification");
    act(() => state().markNotificationRead(id));
    expect(state().notifications.find((item) => item.id === id)?.read).toBe(true);
    act(() => state().markAllNotificationsRead());
    expect(state().notifications.every((item) => item.read)).toBe(true);
  });
});
