import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Json } from "@/integrations/supabase/types";
import { supabase } from "@/integrations/supabase/client";
import { useTelmahAuth } from "@/lib/telmah-auth";
import {
  INITIAL_CHALLENGES,
  INITIAL_GOALS,
  INITIAL_GROUPS,
  INITIAL_HABITS,
  INITIAL_LIBRARY,
  INITIAL_MILESTONES,
  INITIAL_POSTS,
  INITIAL_USER,
  type Challenge,
  type CommunityGroup,
  type CommunityPost,
  type Goal,
  type Habit,
  type InterestId,
  type LibraryItem,
  type Milestone,
  type PostType,
  type ReactionKey,
  type UserProfile,
} from "@/data/telmah-mock";
import {
  achievementDraft,
  ALL_WEEK_DAYS,
  isHabitScheduled,
  goalStats,
  seedLegacyActivities,
  shouldSuggestShare,
  syncHabits,
  todayKey,
  type ActivityRecord,
} from "@/lib/activity-progress";
import {
  lightenJourneyPlan,
  stepUpJourneyPlan,
  journeyProgress,
  type ActiveJourney,
  type GoalDiscoveryAnswers,
  type JourneyPlan,
  type MindfulnessReflectionNote,
} from "@/lib/telmah-journey";
import {
  crossedProgressThresholds,
  makeNotification,
  prependUniqueNotification,
  type TelmaNotification,
} from "@/lib/telmah-notifications";
import { avatarBlobToDataUrl, prepareProfileAvatar } from "@/lib/profile-image";
import { findDefaultAvatar } from "@/lib/default-avatars";

const LEGACY_STORAGE_KEY = "telmah_mvp_state_v1";
const GUEST_ID_KEY = "telma_active_guest_id";
const GUEST_KEY_PREFIX = "telma_guest_v2_";
const ACCOUNT_KEY_PREFIX = "telma_account_v2_";

export interface TelmahState {
  futureGoals: { id: string; title: string }[];
  user: UserProfile;
  habits: Habit[];
  goals: Goal[];
  milestones: Milestone[];
  groups: CommunityGroup[];
  challenges: Challenge[];
  posts: CommunityPost[];
  library: LibraryItem[];
  activities: ActivityRecord[];
  savedPostIds: string[];
  hiddenPostIds: string[];
  reportedPostIds: string[];
  blockedAuthors: string[];
  successCount: number;
  lastActiveDay: string;
  reportReasons: Record<string, string>;
  isDemo: boolean;
  activeJourney: ActiveJourney | null;
  completedJourneys: ActiveJourney[];
  mindfulnessNotes: MindfulnessReflectionNote[];
  notifications: TelmaNotification[];
  guestStorageNoticeSeen: boolean;
}

export interface ShareSuggestion {
  draft: string;
  goalTitle?: string;
  isPrivate: boolean;
}

function createSampleJourney(today: string): ActiveJourney {
  return {
    id: "j-sample-1",
    title: "تقویت زبان انگلیسی برای مکالمه روزمره",
    domain: "language",
    timeframe: "۳ ماه آینده",
    whyImportant: "برای احساس اطمینان بیشتر در گفتگوها و یادگیری منابع جدید",
    createdOn: today,
    status: "active",
    plan: {
      summary:
        "یادگیری زبان با تماس کوتاه و روزانه ماندگار می‌شود؛ از چند دقیقه ساده و لذت‌بخش شروع می‌کنیم.",
      phaseLabel: "مرحله شروع سبک",
      targetSteps: 15,
      intensity: "gentle",
      actions: [
        {
          id: "act-1",
          title: "۱۰ دقیقه گوش‌دادن به یک فایل کوتاه انگلیسی",
          description: "یک موضوع مورد علاقه‌ات را انتخاب کن و بدون وسواس روی تک‌تک کلمات همراه شو.",
          minutes: 10,
          level: 1,
        },
        {
          id: "act-2",
          title: "مرور ۳ عبارت کاربردی با صدای بلند",
          description: "فقط ۳ جمله ساده را با صدای بلند تکرار کن تا اعتمادبه‌نفس گفتاری رشد کند.",
          minutes: 5,
          level: 1,
        },
      ],
      mindfulness: {
        title: "تغییر نگرش نسبت به اشتباه‌کردن",
        description:
          "۲ دقیقه به خودت یادآوری کن اشتباه‌کردن نشانه یادگیری است، نه ناتوانی؛ آرام و کنجکاو پیش برو.",
        illustration: "journaling",
      },
      lifestyle: {
        title: "نوشیدن یک لیوان آب پیش از شروع تمرین",
        description:
          "یک نشانه ساده مثل نوشیدن آب کمک می‌کند ذهن راحت‌تر وارد حس یادگیری و آرامش شود.",
        illustration: "water",
        disclaimer: "توصیه عمومی سبک زندگی است و جایگزین نظر متخصص نیست.",
      },
      illustration: "study",
    },
    logs: [
      {
        id: "jlog-1",
        actionId: "act-1",
        actionTitle: "۱۰ دقیقه گوش‌دادن به یک فایل کوتاه انگلیسی",
        date: today,
      },
    ],
    feedbackNotes: [],
  };
}

const DEFAULT_STATE: TelmahState = {
  futureGoals: [],
  user: INITIAL_USER,
  habits: INITIAL_HABITS,
  goals: INITIAL_GOALS,
  milestones: INITIAL_MILESTONES,
  groups: INITIAL_GROUPS,
  challenges: INITIAL_CHALLENGES,
  posts: INITIAL_POSTS,
  library: INITIAL_LIBRARY,
  activities: seedLegacyActivities(INITIAL_HABITS, todayKey()),
  savedPostIds: [],
  hiddenPostIds: [],
  reportedPostIds: [],
  blockedAuthors: [],
  successCount: 0,
  lastActiveDay: todayKey(),
  reportReasons: {},
  isDemo: true,
  activeJourney: createSampleJourney(todayKey()),
  completedJourneys: [],
  mindfulnessNotes: [],
  notifications: [],
  guestStorageNoticeSeen: false,
};

interface TelmahContextValue extends TelmahState {
  today: string;
  shareSuggestion: ShareSuggestion | null;
  dismissShareSuggestion: () => void;
  completeOnboarding: (payload: {
    name: string;
    interests: InterestId[];
    initialGoal?: string;
    initialHabit?: string;
    scheduledDays?: number[];
    habitDescription?: string;
  }) => void;
  acceptGoalSuggestion: (payload: import("@/lib/telmah-ai-mock").GoalSuggestion) => void;
  deleteHabit: (habitId: string) => void;
  deleteGoal: (goalId: string) => void;
  editPost: (postId: string, content: string) => void;
  toggleHabitToday: (habitId: string) => void;
  addHabit: (title: string, category: InterestId, frequencyLabel: string) => void;
  editHabit: (
    habitId: string,
    payload: { title: string; description: string; category: InterestId; scheduledDays: number[] },
  ) => void;
  createScheduledHabit: (payload: {
    title: string;
    description: string;
    category: InterestId;
    scheduledDays: number[];
  }) => void;
  pauseHabit: (habitId: string) => void;
  editGoal: (goalId: string, title: string, targetLabel: string, isPrivate: boolean) => void;
  pauseGoal: (goalId: string) => void;
  addGoal: (
    title: string,
    category: InterestId,
    targetLabel: string,
    isPrivate: boolean,
    linkedHabitIds: string[],
  ) => void;
  logGoalActivity: (goalId: string, title: string) => void;
  setGoalPlan: (goalId: string, activityTarget: number, linkedHabitIds: string[]) => void;
  addMilestone: (goalId: string, title: string, subtitle: string) => void;
  completeMilestone: (milestoneId: string) => void;
  toggleSavedPost: (postId: string) => void;
  reportPost: (postId: string, reason: string) => void;
  blockAuthor: (authorName: string) => void;
  unblockAuthor: (authorName: string) => void;
  toggleReaction: (postId: string, reaction: ReactionKey) => void;
  addComment: (postId: string, text: string) => void;
  createPost: (payload: {
    type: PostType;
    content: string;
    groupId?: string;
    imageUrl?: string;
  }) => void;
  toggleGroupMembership: (groupId: string) => void;
  toggleChallengeJoin: (challengeId: string) => void;
  checkInChallenge: (challengeId: string) => void;
  updatePrivacy: (key: keyof UserProfile["privacy"], value: boolean) => void;
  updateProfile: (
    name: string,
    bio: string,
    photo?: File | null,
    removePhoto?: boolean,
    defaultAvatarId?: string | null,
  ) => Promise<boolean>;
  startJourney: (answers: GoalDiscoveryAnswers, plan: JourneyPlan) => boolean;
  saveFutureGoal: (title: string, id?: string) => boolean;
  removeFutureGoal: (id: string) => void;
  startFutureGoal: (id: string, answers: GoalDiscoveryAnswers, plan: JourneyPlan) => boolean;
  editActiveJourney: (title: string, timeframe: string, whyImportant: string) => void;
  toggleJourneyActionToday: (actionId: string) => void;
  togglePauseJourney: () => void;
  lightenActiveJourney: (note?: string) => void;
  stepUpActiveJourney: () => void;
  completeActiveJourney: () => void;
  clearCompletedJourney: () => void;
  deleteActiveJourney: () => void;
  saveMindfulnessNote: (text: string, promptTitle: string, noteId?: string) => boolean;
  deleteMindfulnessNote: (noteId: string) => void;
  guestStorageNoticeOpen: boolean;
  dismissGuestStorageNotice: () => void;
  storageError: string | null;
  cloudStatus: "local" | "loading" | "saving" | "saved" | "error";
  pendingMigration: { accountHasData: boolean } | null;
  resolveMigration: (transferGuestData: boolean) => Promise<boolean>;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
}

const TelmahContext = createContext<TelmahContextValue | null>(null);

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "تل";
  if (parts.length === 1) return (parts[0] ?? "تل").slice(0, 2);
  return `${(parts[0] ?? "")[0] ?? ""}${(parts[1] ?? "")[0] ?? ""}`;
}

function persianDayLabel(key: string): string {
  try {
    return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      day: "numeric",
      month: "long",
      timeZone: "UTC",
    }).format(new Date(`${key}T12:00:00Z`));
  } catch {
    return "امروز";
  }
}

function normalizeState(parsed: Partial<TelmahState>, today: string): TelmahState {
  const habits = parsed.habits ?? DEFAULT_STATE.habits;
  const activities = parsed.activities ?? seedLegacyActivities(habits, today);
  return {
    futureGoals: parsed.futureGoals ?? [],
    user: parsed.user ?? DEFAULT_STATE.user,
    habits: syncHabits(habits, activities, today),
    goals: parsed.goals ?? DEFAULT_STATE.goals,
    milestones: (parsed.milestones ?? DEFAULT_STATE.milestones).map((m) => ({
      ...DEFAULT_STATE.milestones.find((initial) => initial.id === m.id),
      ...m,
    })),
    groups: parsed.groups ?? DEFAULT_STATE.groups,
    challenges: parsed.challenges ?? DEFAULT_STATE.challenges,
    posts: parsed.posts ?? DEFAULT_STATE.posts,
    library: DEFAULT_STATE.library,
    activities,
    savedPostIds: parsed.savedPostIds ?? [],
    hiddenPostIds: parsed.hiddenPostIds ?? [],
    reportedPostIds: parsed.reportedPostIds ?? [],
    blockedAuthors: parsed.blockedAuthors ?? [],
    successCount: parsed.successCount ?? 0,
    lastActiveDay: parsed.lastActiveDay ?? today,
    reportReasons: parsed.reportReasons ?? {},
    isDemo: parsed.isDemo ?? false,
    activeJourney:
      parsed.activeJourney !== undefined ? parsed.activeJourney : DEFAULT_STATE.activeJourney,
    completedJourneys: parsed.completedJourneys ?? [],
    mindfulnessNotes: parsed.mindfulnessNotes ?? [],
    notifications: parsed.notifications ?? [],
    guestStorageNoticeSeen: parsed.guestStorageNoticeSeen ?? false,
  };
}

function emptyAccountState(today: string): TelmahState {
  return normalizeState(
    {
      ...DEFAULT_STATE,
      isDemo: false,
      activeJourney: null,
      completedJourneys: [],
      habits: [],
      goals: [],
      milestones: [],
      activities: [],
      mindfulnessNotes: [],
      notifications: [],
      guestStorageNoticeSeen: true,
      user: { ...DEFAULT_STATE.user, name: "همراه", avatarInitials: "هم", bio: "" },
    },
    today,
  );
}

function parseStoredState(raw: string | null, today: string): TelmahState | null {
  if (!raw) return null;
  try {
    return normalizeState(JSON.parse(raw) as Partial<TelmahState>, today);
  } catch {
    return null;
  }
}

function hasPersonalGuestData(state: TelmahState): boolean {
  return (
    !state.isDemo &&
    Boolean(
      state.activeJourney ||
        state.futureGoals.length ||
        state.completedJourneys.length ||
        state.mindfulnessNotes.length ||
        state.activities.length ||
        state.goals.some((goal) => !goal.deletedOn),
    )
  );
}

export function TelmahProvider({ children }: { children: ReactNode }) {
  const { user: authUser, ready: authReady } = useTelmahAuth();
  const authUserId = authUser?.id ?? null;
  const [state, setState] = useState<TelmahState>(DEFAULT_STATE);
  const stateRef = useRef(state);
  stateRef.current = state;
  const [hydrated, setHydrated] = useState(false);
  const [storageKey, setStorageKey] = useState<string | null>(null);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [cloudStatus, setCloudStatus] = useState<
    "local" | "loading" | "saving" | "saved" | "error"
  >("local");
  const cloudReadyRef = useRef(false);
  const [guestStorageNoticeOpen, setGuestStorageNoticeOpen] = useState(false);
  const migrationRef = useRef<{
    guestId: string;
    guestState: TelmahState;
    accountState: TelmahState;
    accountHasData: boolean;
  } | null>(null);
  const [pendingMigration, setPendingMigration] = useState<{ accountHasData: boolean } | null>(
    null,
  );
  const [shareSuggestion, setShareSuggestion] = useState<ShareSuggestion | null>(null);
  const [today, setToday] = useState(todayKey);

  useEffect(() => {
    const refreshDay = () => setToday(todayKey());
    const timer = window.setInterval(refreshDay, 60_000);
    window.addEventListener("focus", refreshDay);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshDay);
    };
  }, []);

  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;
    const currentToday = todayKey();
    setHydrated(false);
    setStorageError(null);
    setPendingMigration(null);
    migrationRef.current = null;
    cloudReadyRef.current = false;

    if (!authUserId) {
      let guestId = "";
      try {
        guestId = window.localStorage.getItem(GUEST_ID_KEY) ?? crypto.randomUUID();
        window.localStorage.setItem(GUEST_ID_KEY, guestId);
      } catch {
        guestId = guestId || crypto.randomUUID();
        setStorageError("مرورگر اجازه ذخیره اطلاعات را نداد؛ این مسیر ممکن است بعد از بستن صفحه باقی نماند.");
      }
      const key = `${GUEST_KEY_PREFIX}${guestId}`;
      setStorageKey(key);
      try {
        const existing = window.localStorage.getItem(key);
        const legacy = window.localStorage.getItem(LEGACY_STORAGE_KEY);
        const raw = existing ?? legacy;
        if (!existing && legacy) window.localStorage.setItem(key, legacy);
        const restored = parseStoredState(raw, currentToday);
        setState(
          restored ??
            normalizeState(
              {
                ...DEFAULT_STATE,
                activities: seedLegacyActivities(DEFAULT_STATE.habits, currentToday),
                lastActiveDay: currentToday,
              },
              currentToday,
            ),
        );
      } catch {
        setState(normalizeState(DEFAULT_STATE, currentToday));
        setStorageError("اطلاعات این مرورگر خوانده نشد؛ می‌توانی ادامه بدهی اما ذخیره‌سازی را بررسی کن.");
      }
      setCloudStatus("local");
      setHydrated(true);
      return () => {
        cancelled = true;
      };
    }

    const accountKey = `${ACCOUNT_KEY_PREFIX}${authUserId}`;
    setStorageKey(accountKey);
    setCloudStatus("loading");
    let guestSnapshot = stateRef.current;
    let guestId = "";
    try {
      guestId = window.localStorage.getItem(GUEST_ID_KEY) ?? "";
      const storedGuest = guestId
        ? parseStoredState(window.localStorage.getItem(`${GUEST_KEY_PREFIX}${guestId}`), currentToday)
        : null;
      if (storedGuest) guestSnapshot = storedGuest;
    } catch {
      // The in-memory guest snapshot remains available when storage is blocked.
    }

    const loadAccount = async () => {
      const [{ data: row, error }, { data: profile }] = await Promise.all([
        supabase.from("user_journey_data").select("data").eq("user_id", authUserId).maybeSingle(),
        supabase.from("profiles").select("display_name,bio,avatar_url,preferences").eq("id", authUserId).maybeSingle(),
      ]);
      if (cancelled) return;
      let cached: TelmahState | null = null;
      try {
        cached = parseStoredState(window.localStorage.getItem(accountKey), currentToday);
      } catch {
        setStorageError("ذخیره محلی حساب در این مرورگر در دسترس نیست.");
      }
      const remote = row?.data
        ? normalizeState(row.data as Partial<TelmahState>, currentToday)
        : null;
      const accountHasData = Boolean(remote && hasPersonalGuestData(remote));
      let accountState = remote ?? cached ?? emptyAccountState(currentToday);
      if (profile) {
        const preferences = (profile.preferences ?? {}) as Record<string, unknown>;
        let avatarUrl: string | undefined;
        if (profile.avatar_url) {
          if (/^(https?:|data:|blob:)/.test(profile.avatar_url)) {
            avatarUrl = profile.avatar_url;
          } else {
            const { data: signedAvatar } = await supabase.storage
              .from("profile-avatars")
              .createSignedUrl(profile.avatar_url, 60 * 60 * 24 * 7);
            if (cancelled) return;
            avatarUrl = signedAvatar?.signedUrl;
          }
        }
        accountState = {
          ...accountState,
          user: {
            ...accountState.user,
            name: profile.display_name,
            bio: profile.bio,
            avatarInitials: makeInitials(profile.display_name),
            ...(avatarUrl ? { avatarUrl } : {}),
            ...(profile.avatar_url ? { avatarPath: profile.avatar_url } : {}),
            ...(findDefaultAvatar(profile.avatar_url) ? { avatarIsDefault: true } : {}),
            interests: Array.isArray(preferences["interests"])
              ? (preferences["interests"] as TelmahState["user"]["interests"])
              : accountState.user.interests,
            privacy:
              preferences["privacy"] && typeof preferences["privacy"] === "object"
                ? (preferences["privacy"] as TelmahState["user"]["privacy"])
                : accountState.user.privacy,
          },
        };
      }
      cloudReadyRef.current = !error;
      if (error) setCloudStatus("error");
      let migrationAlreadyResolved = false;
      try {
        migrationAlreadyResolved = Boolean(
          guestId && window.localStorage.getItem(`telma_migration_${authUserId}_${guestId}`),
        );
      } catch {
        // Storage failures must not block account access.
      }
      if (!error && hasPersonalGuestData(guestSnapshot) && !migrationAlreadyResolved) {
        migrationRef.current = { guestId, guestState: guestSnapshot, accountState, accountHasData };
        setPendingMigration({ accountHasData });
        setState(accountState);
        return;
      }
      setState(accountState);
      setCloudStatus(error ? "error" : remote ? "saved" : "local");
      setHydrated(true);
    };

    void loadAccount().catch(() => {
      if (cancelled) return;
      const fallback = emptyAccountState(currentToday);
      setState(fallback);
      setCloudStatus("error");
      setHydrated(true);
    });

    return () => {
      cancelled = true;
    };
  }, [authReady, authUserId]);

  useEffect(() => {
    if (!hydrated) return;
    setState((prev) =>
      prev.lastActiveDay === today
        ? prev
        : {
            ...prev,
            lastActiveDay: today,
            habits: syncHabits(prev.habits, prev.activities, today),
            challenges: prev.challenges.map((ch) => ({ ...ch, checkedInToday: false })),
          },
    );
  }, [today, hydrated]);

  useEffect(() => {
    if (!hydrated || !storageKey) return;
    let cancelled = false;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(state));
      setStorageError(null);
    } catch {
      setStorageError("ذخیره روی این مرورگر انجام نشد؛ فضای ذخیره‌سازی و تنظیمات مرورگر را بررسی کن.");
    }
    if (!authUserId || !cloudReadyRef.current) return;

    const timer = window.setTimeout(() => {
      setCloudStatus("saving");
      const preferences = {
        interests: state.user.interests,
        privacy: state.user.privacy,
        onboarded: state.user.onboarded,
        avatarInitials: state.user.avatarInitials,
      };
      void Promise.all([
        supabase.from("user_journey_data").upsert({
          user_id: authUserId,
          data: JSON.parse(JSON.stringify(state)) as NonNullable<Json>,
          updated_at: new Date().toISOString(),
        }),
        supabase.from("profiles").update({
          display_name: state.user.name,
          bio: state.user.bio,
          avatar_url: state.user.avatarPath ?? null,
          preferences: preferences as NonNullable<Json>,
          updated_at: new Date().toISOString(),
        }).eq("id", authUserId),
      ]).then(([journeyResult, profileResult]) => {
        if (cancelled) return;
        setCloudStatus(journeyResult.error || profileResult.error ? "error" : "saved");
      }).catch(() => {
        if (!cancelled) setCloudStatus("error");
      });
    }, 500);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [state, hydrated, storageKey, authUserId]);

  const resolveMigration = async (transferGuestData: boolean): Promise<boolean> => {
    const pending = migrationRef.current;
    if (!pending || !authUserId) return true;
    if (!transferGuestData) {
      try {
        if (pending.guestId) {
          window.localStorage.setItem(`telma_migration_${authUserId}_${pending.guestId}`, "resolved");
        }
      } catch {
        // A blocked decision marker only means the offer may appear again later.
      }
      setState(pending.accountState);
      migrationRef.current = null;
      setPendingMigration(null);
      setCloudStatus(pending.accountHasData ? "saved" : "local");
      setHydrated(true);
      return true;
    }
    setCloudStatus("saving");
    const { error } = await supabase.from("user_journey_data").upsert({
      user_id: authUserId,
      data: JSON.parse(JSON.stringify(pending.guestState)) as NonNullable<Json>,
      updated_at: new Date().toISOString(),
    });
    if (error) {
      setCloudStatus("error");
      return false;
    }
    try {
      if (pending.guestId) {
        window.localStorage.setItem(`telma_migration_${authUserId}_${pending.guestId}`, "resolved");
      }
    } catch {
      // The transfer itself has already succeeded.
    }
    cloudReadyRef.current = true;
    setState(pending.guestState);
    migrationRef.current = null;
    setPendingMigration(null);
    setCloudStatus("saved");
    setHydrated(true);
    return true;
  };

  const completeOnboarding: TelmahContextValue["completeOnboarding"] = ({
    name,
    interests,
    initialGoal,
    initialHabit,
    scheduledDays,
    habitDescription,
  }) => {
    const cleanName = name.trim() || INITIAL_USER.name;
    setState((prev) => {
      const baseHabits = prev.isDemo ? [] : prev.habits;
      const baseGoals = prev.isDemo ? [] : prev.goals;
      const habitId =
        baseHabits.find((h) => h.title === initialHabit?.trim())?.id ?? `h-${Date.now()}`;
      const nextGoals =
        initialGoal && initialGoal.trim()
          ? [
              {
                id: `g-${Date.now()}`,
                title: initialGoal.trim(),
                category: interests[0] ?? "self-growth",
                progress: 0,
                targetLabel: "هدف شروع مسیر",
                isPrivate: true,
                linkedHabitIds: initialHabit?.trim() ? [habitId] : [],
                activityTarget: 20,
                createdOn: today,
              },
              ...baseGoals,
            ]
          : baseGoals;

      const nextHabits =
        initialHabit &&
        initialHabit.trim() &&
        !baseHabits.some((h) => h.title === initialHabit.trim())
          ? [
              {
                id: habitId,
                title: initialHabit.trim(),
                category: interests[0] ?? "mindfulness",
                frequencyLabel: "هر روز",
                completedToday: false,
                weeklyHistory: [false, false, false, false, false, false, false],
                streakDays: 0,
                createdOn: today,
                scheduledDays: scheduledDays?.length ? scheduledDays : ALL_WEEK_DAYS,
                description: habitDescription ?? "",
              },
              ...baseHabits,
            ]
          : baseHabits;

      return {
        ...prev,
        isDemo: false,
        activities: prev.isDemo ? [] : prev.activities,
        milestones: prev.isDemo ? [] : prev.milestones,
        groups: prev.isDemo ? prev.groups.map((g) => ({ ...g, joined: false })) : prev.groups,
        challenges: prev.isDemo
          ? prev.challenges.map((c) => ({
              ...c,
              joined: false,
              checkedInToday: false,
              completedDays: 0,
            }))
          : prev.challenges,
        user: {
          ...prev.user,
          name: prev.isDemo ? "همراه" : cleanName,
          avatarInitials: prev.isDemo ? "هم" : makeInitials(cleanName),
          bio: prev.isDemo ? "" : prev.user.bio,
          privacy: prev.isDemo
            ? {
                showAchievements: false,
                showGroups: false,
                hidePrivateGoals: true,
                hideMoodNotes: true,
              }
            : prev.user.privacy,
          interests: interests.length > 0 ? interests : prev.user.interests,
          onboarded: true,
        },
        goals: nextGoals,
        habits: nextHabits,
      };
    });
  };

  const toggleHabitToday = (habitId: string) => {
    const habit = state.habits.find((h) => h.id === habitId);
    if (!habit || habit.deletedOn || (!isHabitScheduled(habit, today) && !habit.completedToday))
      return;
    const done = state.activities.some((a) => a.habitId === habitId && a.date === today);
    const activities = done
      ? state.activities.filter((a) => !(a.habitId === habitId && a.date === today))
      : [
          { id: `habit-${habitId}-${today}`, date: today, title: habit.title, habitId },
          ...state.activities,
        ];
    const successCount = done ? state.successCount : state.successCount + 1;
    setState((prev) => ({
      ...prev,
      isDemo: false,
      activities,
      successCount,
      habits: syncHabits(prev.habits, activities, today),
    }));
    if (!done && shouldSuggestShare(successCount)) {
      setShareSuggestion({ draft: achievementDraft(), isPrivate: false });
    }
  };

  const addHabit = (title: string, category: InterestId, frequencyLabel: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      isDemo: false,
      habits: [
        {
          id: `h-${Date.now()}`,
          title: trimmed,
          category,
          frequencyLabel: frequencyLabel.trim() || "هر روز",
          completedToday: false,
          weeklyHistory: [false, false, false, false, false, false, false],
          streakDays: 0,
          createdOn: today,
          scheduledDays: ALL_WEEK_DAYS,
        },
        ...prev.habits,
      ],
    }));
  };

  const editHabit: TelmahContextValue["editHabit"] = (habitId, payload) => {
    if (!payload.title.trim() || payload.scheduledDays.length === 0) return;
    setState((prev) => ({
      ...prev,
      isDemo: false,
      habits: syncHabits(
        prev.habits.map((h) =>
          h.id !== habitId
            ? h
            : {
                ...h,
                ...payload,
                title: payload.title.trim(),
                frequencyLabel: "طبق برنامه هفتگی",
                scheduleHistory: [
                  ...(h.scheduleHistory ?? [
                    {
                      effectiveOn: h.createdOn ?? "1970-01-01",
                      days: h.scheduledDays ?? ALL_WEEK_DAYS,
                      paused: h.paused ?? false,
                    },
                  ]),
                  { effectiveOn: today, days: payload.scheduledDays, paused: h.paused ?? false },
                ],
              },
        ),
        prev.activities,
        today,
      ),
    }));
  };
  const createScheduledHabit: TelmahContextValue["createScheduledHabit"] = (payload) => {
    if (!payload.title.trim() || !payload.scheduledDays.length) return;
    setState((prev) => ({
      ...prev,
      isDemo: false,
      habits: [
        {
          ...payload,
          id: `h-${crypto.randomUUID()}`,
          title: payload.title.trim(),
          frequencyLabel: "طبق برنامه هفتگی",
          createdOn: today,
          completedToday: false,
          weeklyHistory: [false, false, false, false, false, false, false],
          streakDays: 0,
        },
        ...prev.habits,
      ],
    }));
  };
  const pauseHabit = (habitId: string) =>
    setState((prev) => ({
      ...prev,
      isDemo: false,
      habits: prev.habits.map((h) =>
        h.id !== habitId
          ? h
          : {
              ...h,
              paused: !h.paused,
              scheduleHistory: [
                ...(h.scheduleHistory ?? [
                  {
                    effectiveOn: h.createdOn ?? "1970-01-01",
                    days: h.scheduledDays ?? ALL_WEEK_DAYS,
                    paused: h.paused ?? false,
                  },
                ]),
                { effectiveOn: today, days: h.scheduledDays ?? ALL_WEEK_DAYS, paused: !h.paused },
              ],
            },
      ),
    }));
  const editGoal = (goalId: string, title: string, targetLabel: string, isPrivate: boolean) => {
    if (!title.trim()) return;
    setState((prev) => ({
      ...prev,
      isDemo: false,
      goals: prev.goals.map((g) =>
        g.id === goalId
          ? { ...g, title: title.trim(), targetLabel: targetLabel.trim(), isPrivate }
          : g,
      ),
    }));
  };
  const pauseGoal = (goalId: string) =>
    setState((prev) => ({
      ...prev,
      isDemo: false,
      goals: prev.goals.map((g) => (g.id === goalId ? { ...g, paused: !g.paused } : g)),
    }));

  const addGoal = (
    title: string,
    category: InterestId,
    targetLabel: string,
    isPrivate: boolean,
    linkedHabitIds: string[],
  ) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      isDemo: false,
      goals: [
        {
          id: `g-${Date.now()}`,
          title: trimmed,
          category,
          progress: 0,
          targetLabel: targetLabel.trim() || "این ماه",
          isPrivate,
          linkedHabitIds,
          activityTarget: 20,
          createdOn: today,
        },
        ...prev.goals,
      ],
    }));
  };

  const logGoalActivity = (goalId: string, title: string) => {
    const goal = state.goals.find((g) => g.id === goalId);
    const clean = title.trim();
    if (!goal || goal.paused || !clean) return;
    const successCount = state.successCount + 1;
    setState((prev) => ({
      ...prev,
      isDemo: false,
      successCount,
      activities: [
        { id: `a-${Date.now()}`, date: today, title: clean, goalId },
        ...prev.activities,
      ],
    }));
    if (shouldSuggestShare(successCount))
      setShareSuggestion({ draft: achievementDraft(goal), isPrivate: goal.isPrivate });
  };

  const setGoalPlan = (goalId: string, activityTarget: number, linkedHabitIds: string[]) => {
    if (!Number.isInteger(activityTarget) || activityTarget < 1) return;
    setState((prev) => ({
      ...prev,
      isDemo: false,
      goals: prev.goals.map((g) =>
        g.id === goalId ? { ...g, activityTarget, linkedHabitIds } : g,
      ),
    }));
  };

  const addMilestone = (goalId: string, title: string, subtitle: string) => {
    const clean = title.trim();
    if (!clean || !state.goals.some((g) => g.id === goalId && !g.paused)) return;
    setState((prev) => ({
      ...prev,
      isDemo: false,
      milestones: [
        {
          id: `m-${Date.now()}`,
          goalId,
          title: clean,
          subtitle: subtitle.trim() || "نقطه عطف بعدی مسیر",
          dateLabel: "برنامه‌ریزی شده",
          completed: false,
        },
        ...prev.milestones,
      ],
    }));
  };

  const completeMilestone = (milestoneId: string) => {
    const milestone = state.milestones.find((m) => m.id === milestoneId);
    if (!milestone || milestone.completed !== false) return;
    const done = {
      ...milestone,
      completed: true,
      completedOn: today,
      dateLabel: persianDayLabel(today),
    };
    const goal = state.goals.find((g) => g.id === milestone.goalId);
    if (goal?.paused) return;
    setState((prev) => ({
      ...prev,
      isDemo: false,
      milestones: prev.milestones.map((m) => (m.id === milestoneId ? done : m)),
    }));
    setShareSuggestion({
      draft: achievementDraft(goal, done),
      isPrivate: Boolean(goal?.isPrivate),
    });
  };

  const toggleInList = (key: "savedPostIds", id: string) =>
    setState((prev) => ({
      ...prev,
      isDemo: false,
      [key]: prev[key].includes(id) ? prev[key].filter((x) => x !== id) : [...prev[key], id],
    }));
  const toggleSavedPost = (postId: string) => toggleInList("savedPostIds", postId);
  const reportPost = (postId: string, reason: string) =>
    setState((prev) => ({
      ...prev,
      isDemo: false,
      reportReasons: { ...prev.reportReasons, [postId]: reason },
      reportedPostIds: [...new Set([...prev.reportedPostIds, postId])],
      hiddenPostIds: [...new Set([...prev.hiddenPostIds, postId])],
    }));
  const blockAuthor = (authorName: string) =>
    setState((prev) => ({
      ...prev,
      isDemo: false,
      blockedAuthors: [...new Set([...prev.blockedAuthors, authorName])],
    }));
  const unblockAuthor = (authorName: string) =>
    setState((prev) => ({
      ...prev,
      isDemo: false,
      blockedAuthors: prev.blockedAuthors.filter((name) => name !== authorName),
    }));

  const toggleReaction = (postId: string, reaction: ReactionKey) => {
    setState((prev) => ({
      ...prev,
      isDemo: false,
      posts: prev.posts.map((post) => {
        if (post.id !== postId) return post;
        const hasReacted = post.userReactions.includes(reaction);
        return {
          ...post,
          userReactions: hasReacted
            ? post.userReactions.filter((r) => r !== reaction)
            : [...post.userReactions, reaction],
          reactions: {
            ...post.reactions,
            [reaction]: Math.max(0, post.reactions[reaction] + (hasReacted ? -1 : 1)),
          },
        };
      }),
    }));
  };

  const addComment = (postId: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      isDemo: false,
      posts: prev.posts.map((post) => {
        if (post.id !== postId) return post;
        return {
          ...post,
          comments: [
            ...post.comments,
            {
              id: `c-${Date.now()}`,
              authorName: prev.user.name,
              authorInitials: prev.user.avatarInitials,
              text: trimmed,
              createdAt: "هم‌اکنون",
            },
          ],
        };
      }),
    }));
  };

  const createPost: TelmahContextValue["createPost"] = ({ type, content, groupId, imageUrl }) => {
    const trimmed = content.trim();
    if (!trimmed) return;
    setState((prev) => {
      const group = groupId ? prev.groups.find((g) => g.id === groupId) : undefined;
      const newPost: CommunityPost = {
        id: `p-${Date.now()}`,
        authorName: prev.user.name,
        authorInitials: prev.user.avatarInitials,
        createdAt: "هم‌اکنون",
        type,
        content: trimmed,
        ...(imageUrl ? { imageUrl } : {}),
        ...(group ? { groupId: group.id, groupName: group.name } : {}),
        reactions: { inspired: 0, bravo: 0, keepGoing: 0, lovely: 0 },
        userReactions: [],
        comments: [],
        isOwn: true,
      };
      return { ...prev, isDemo: false, posts: [newPost, ...prev.posts] };
    });
  };

  const toggleGroupMembership = (groupId: string) => {
    setState((prev) => ({
      ...prev,
      isDemo: false,
      groups: prev.groups.map((g) =>
        g.id === groupId
          ? { ...g, joined: !g.joined, memberCount: g.memberCount + (g.joined ? -1 : 1) }
          : g,
      ),
    }));
  };

  const toggleChallengeJoin = (challengeId: string) => {
    setState((prev) => ({
      ...prev,
      isDemo: false,
      challenges: prev.challenges.map((ch) =>
        ch.id === challengeId
          ? {
              ...ch,
              joined: !ch.joined,
              participantsCount: ch.participantsCount + (ch.joined ? -1 : 1),
            }
          : ch,
      ),
    }));
  };

  const checkInChallenge = (challengeId: string) => {
    const challenge = state.challenges.find((ch) => ch.id === challengeId);
    if (!challenge || challenge.checkedInToday) return;
    const successCount = state.successCount + 1;
    setState((prev) => ({
      ...prev,
      isDemo: false,
      successCount,
      activities: [
        {
          id: `challenge-${challengeId}-${today}`,
          date: today,
          title: challenge.title,
          challengeId,
        },
        ...prev.activities,
      ],
      challenges: prev.challenges.map((ch) => {
        if (ch.id !== challengeId || ch.checkedInToday) return ch;
        return {
          ...ch,
          joined: true,
          checkedInToday: true,
          completedDays: Math.min(ch.durationDays, ch.completedDays + 1),
        };
      }),
    }));
    if (shouldSuggestShare(successCount))
      setShareSuggestion({ draft: achievementDraft(), isPrivate: false });
  };

  const updatePrivacy = (key: keyof UserProfile["privacy"], value: boolean) => {
    setState((prev) => ({
      ...prev,
      isDemo: false,
      user: {
        ...prev.user,
        privacy: { ...prev.user.privacy, [key]: value },
      },
    }));
  };

  const updateProfile: TelmahContextValue["updateProfile"] = async (
    name,
    bio,
    photo = null,
    removePhoto = false,
    defaultAvatarId = null,
  ) => {
    const previousAvatarPath = stateRef.current.user.avatarPath;
    let nextAvatarUrl = stateRef.current.user.avatarUrl;
    let nextAvatarPath = previousAvatarPath;
    let nextAvatarIsDefault = stateRef.current.user.avatarIsDefault;

    if (removePhoto) {
      nextAvatarUrl = undefined;
      nextAvatarPath = undefined;
      nextAvatarIsDefault = undefined;
    }

    try {
      if (defaultAvatarId) {
        const chosen = findDefaultAvatar(defaultAvatarId);
        if (!chosen) return false;
        nextAvatarUrl = chosen.src;
        nextAvatarPath = undefined;
        nextAvatarIsDefault = true;
      } else if (photo) {
        const prepared = await prepareProfileAvatar(photo);
        if (authUserId) {
          const extension = prepared.type === "image/png" ? "png" : prepared.type === "image/jpeg" ? "jpg" : "webp";
          const path = `${authUserId}/${crypto.randomUUID()}.${extension}`;
          const { error: uploadError } = await supabase.storage
            .from("profile-avatars")
            .upload(path, prepared, { contentType: prepared.type });
          if (uploadError) return false;

          const { data: signedAvatar, error: signedUrlError } = await supabase.storage
            .from("profile-avatars")
            .createSignedUrl(path, 60 * 60 * 24 * 7);
          if (signedUrlError || !signedAvatar?.signedUrl) {
            await supabase.storage.from("profile-avatars").remove([path]);
            return false;
          }
          nextAvatarUrl = signedAvatar.signedUrl;
          nextAvatarPath = path;
        } else {
          nextAvatarUrl = await avatarBlobToDataUrl(prepared);
          nextAvatarPath = undefined;
        }
      }
    } catch {
      return false;
    }

    const cleanName = name.trim();
    setState((prev) => {
      const {
        avatarUrl: _avatarUrl,
        avatarPath: _avatarPath,
        avatarIsDefault: _avatarIsDefault,
        ...userWithoutAvatar
      } = prev.user;
      return {
        ...prev,
        isDemo: false,
        user: {
          ...userWithoutAvatar,
          name: cleanName,
          avatarInitials: makeInitials(cleanName),
          bio: bio.trim(),
          ...(nextAvatarUrl ? { avatarUrl: nextAvatarUrl } : {}),
          ...(nextAvatarPath ? { avatarPath: nextAvatarPath } : {}),
          ...(nextAvatarIsDefault ? { avatarIsDefault: true } : {}),
        },
      };
    });

    if (
      authUserId &&
      previousAvatarPath &&
      previousAvatarPath !== nextAvatarPath &&
      !/^(https?:|data:|blob:)/.test(previousAvatarPath)
    ) {
      void supabase.storage.from("profile-avatars").remove([previousAvatarPath]);
    }
    return true;
  };

  const acceptGoalSuggestion: TelmahContextValue["acceptGoalSuggestion"] = (payload) => {
    if (!payload.title.trim() || !payload.habitTitle.trim() || !payload.scheduledDays.length)
      return;
    const habitId = `h-${crypto.randomUUID()}`;
    setState((prev) => ({
      ...prev,
      isDemo: false,
      habits: [
        {
          id: habitId,
          title: payload.habitTitle.trim(),
          category: payload.category,
          description: payload.description,
          scheduledDays: payload.scheduledDays,
          frequencyLabel: "طبق برنامه هفتگی",
          createdOn: today,
          completedToday: false,
          weeklyHistory: [false, false, false, false, false, false, false],
          streakDays: 0,
        },
        ...prev.habits,
      ],
      goals: [
        {
          id: `g-${crypto.randomUUID()}`,
          title: payload.title.trim(),
          category: payload.category,
          targetLabel: "چهار هفته آینده",
          isPrivate: true,
          progress: 0,
          activityTarget: 12,
          createdOn: today,
          linkedHabitIds: [habitId],
        },
        ...prev.goals,
      ],
    }));
  };
  const deleteHabit = (habitId: string) =>
    setState((prev) => ({
      ...prev,
      isDemo: false,
      habits: prev.habits.map((h) =>
        h.id !== habitId
          ? h
          : {
              ...h,
              deletedOn: today,
              paused: true,
              scheduleHistory: [
                ...(h.scheduleHistory ?? [
                  {
                    effectiveOn: h.createdOn ?? "1970-01-01",
                    days: h.scheduledDays ?? ALL_WEEK_DAYS,
                    paused: h.paused ?? false,
                  },
                ]),
                { effectiveOn: today, days: h.scheduledDays ?? ALL_WEEK_DAYS, paused: true },
              ],
            },
      ),
    }));
  const deleteGoal = (goalId: string) =>
    setState((prev) => ({
      ...prev,
      isDemo: false,
      goals: prev.goals.map((g) =>
        g.id === goalId ? { ...g, deletedOn: today, paused: true } : g,
      ),
    }));
  const editPost = (postId: string, content: string) => {
    if (!content.trim()) return;
    setState((prev) => ({
      ...prev,
      isDemo: false,
      posts: prev.posts.map((p) =>
        p.id === postId && (p.isOwn || p.authorName === prev.user.name)
          ? { ...p, content: content.trim() }
          : p,
      ),
    }));
  };

  const saveFutureGoal: TelmahContextValue["saveFutureGoal"] = (title, id) => {
    const clean = title.trim();
    if (!clean) return false;
    const newId = id ?? crypto.randomUUID();
    setState((prev) => ({
      ...prev,
      isDemo: false,
      futureGoals: id
        ? prev.futureGoals.map((goal) => goal.id === id ? { ...goal, title: clean } : goal)
        : [...prev.futureGoals, { id: newId, title: clean }],
    }));
    return true;
  };

  const removeFutureGoal: TelmahContextValue["removeFutureGoal"] = (id) => {
    setState((prev) => ({ ...prev, futureGoals: prev.futureGoals.filter((goal) => goal.id !== id) }));
  };

  const createJourney = (answers: GoalDiscoveryAnswers, plan: JourneyPlan, futureGoalId?: string) => {
    const current = stateRef.current;
    if (current.activeJourney && current.activeJourney.status !== "completed" &&
      (futureGoalId || !current.isDemo))
      return false;
    if (futureGoalId && !current.futureGoals.some((goal) => goal.id === futureGoalId)) return false;
    const title = answers.goalText.trim();
    if (!title) return false;
    const journey: ActiveJourney = {
      id: `j-${crypto.randomUUID()}`,
      title,
      domain: answers.domain,
      timeframe: answers.timeframe.trim() || "در بازه دلخواه من",
      whyImportant: answers.whyImportant.trim(),
      createdOn: today,
      status: "active",
      plan,
      logs: [],
      feedbackNotes: [],
    };
    if (!authUserId && !current.guestStorageNoticeSeen) setGuestStorageNoticeOpen(true);
    const next: TelmahState = {
      ...current,
      isDemo: false,
      activeJourney: journey,
      futureGoals: current.futureGoals.filter((goal) => goal.id !== futureGoalId),
      guestStorageNoticeSeen: authUserId ? current.guestStorageNoticeSeen : true,
      notifications: prependUniqueNotification(
        current.notifications,
        makeNotification({
          id: `journey-started-${journey.id}`,
          title: "مسیرت آماده شد",
          message: "قدم‌های کوچک برنامه‌ات آماده است؛ با ریتم راحت خودت شروع کن.",
          type: "plan",
          goalId: journey.id,
        }),
      ),
    };
    stateRef.current = next;
    setState(next);
    return true;
  };

  const startJourney: TelmahContextValue["startJourney"] = (answers, plan) => createJourney(answers, plan);
  const startFutureGoal: TelmahContextValue["startFutureGoal"] = (id, answers, plan) => createJourney(answers, plan, id);

  const editActiveJourney: TelmahContextValue["editActiveJourney"] = (
    title,
    timeframe,
    whyImportant,
  ) => {
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    setState((prev) =>
      prev.activeJourney
        ? {
            ...prev,
            isDemo: false,
            activeJourney: {
              ...prev.activeJourney,
              title: cleanTitle,
              timeframe: timeframe.trim() || prev.activeJourney.timeframe,
              whyImportant: whyImportant.trim(),
            },
          }
        : prev,
    );
  };

  const toggleJourneyActionToday = (actionId: string) => {
    setState((prev) => {
      const j = prev.activeJourney;
      if (!j || j.status !== "active") return prev;
      const action = j.plan.actions.find((a) => a.id === actionId);
      if (!action) return prev;
      const exists = j.logs.some((l) => l.actionId === actionId && l.date === today);
      const logs = exists
        ? j.logs.filter((l) => !(l.actionId === actionId && l.date === today))
        : [
            {
              id: `jlog-${crypto.randomUUID()}`,
              actionId,
              actionTitle: action.title,
              date: today,
            },
            ...j.logs,
          ];
      const nextJourney = { ...j, logs };
      let notifications = prev.notifications;
      if (!exists) {
        const beforePercent = journeyProgress(j).percent;
        const afterPercent = journeyProgress(nextJourney).percent;
        for (const threshold of crossedProgressThresholds(beforePercent, afterPercent)) {
          notifications = prependUniqueNotification(
            notifications,
            makeNotification({
              id: `journey-progress-${j.id}-${threshold}`,
              title: `به ${threshold}٪ مسیر رسیدی`,
              message: "این پیشرفت نتیجه قدم‌های واقعی توست؛ ادامه دادن با ریتم خودت کافی است.",
              type: "progress",
              goalId: j.id,
              actionId,
            }),
          );
        }
      }
      return { ...prev, isDemo: false, activeJourney: nextJourney, notifications };
    });
  };

  const togglePauseJourney = () => {
    setState((prev) => {
      const j = prev.activeJourney;
      if (!j || j.status === "completed") return prev;
      return {
        ...prev,
        isDemo: false,
        activeJourney: { ...j, status: j.status === "paused" ? "active" : "paused" },
      };
    });
  };

  const lightenActiveJourney = (note?: string) => {
    setState((prev) => {
      const j = prev.activeJourney;
      if (!j) return prev;
      const nextNotes = note?.trim() ? [...j.feedbackNotes, note.trim()] : j.feedbackNotes;
      return {
        ...prev,
        isDemo: false,
        activeJourney: {
          ...j,
          status: "active",
          plan: lightenJourneyPlan(j.plan),
          feedbackNotes: nextNotes,
        },
        notifications: prependUniqueNotification(
          prev.notifications,
          makeNotification({
            id: `journey-lightened-${j.id}-${j.feedbackNotes.length}-${j.plan.actions.map((a) => a.id).join("-")}`,
            title: "برنامه‌ات سبک‌تر شد",
            message: "اقدام‌ها با شرایط امروز تو تنظیم شدند؛ لازم نیست برای ادامه به خودت فشار بیاوری.",
            type: "plan",
            goalId: j.id,
          }),
        ),
      };
    });
  };

  const stepUpActiveJourney = () => {
    setState((prev) => {
      const j = prev.activeJourney;
      if (!j || j.status !== "active") return prev;
      return {
        ...prev,
        isDemo: false,
        activeJourney: { ...j, plan: stepUpJourneyPlan(j.plan, j.domain) },
      };
    });
  };

  const completeActiveJourney = () => {
    setState((prev) => {
      const j = prev.activeJourney;
      if (!j || j.status === "completed") return prev;
      const finished: ActiveJourney = { ...j, status: "completed", completedOn: today };
      return {
        ...prev,
        isDemo: false,
        activeJourney: finished,
        completedJourneys: [finished, ...prev.completedJourneys],
        notifications: prependUniqueNotification(
          prev.notifications,
          makeNotification({
            id: `journey-completed-${j.id}`,
            title: "این مسیر را کامل کردی",
            message: "قدم‌ها و پیشرفت این هدف در گزارش‌هایت حفظ شد؛ برای هدف بعدی عجله‌ای نیست.",
            type: "progress",
            goalId: j.id,
          }),
        ),
      };
    });
  };

  const clearCompletedJourney = () => {
    setState((prev) =>
      prev.activeJourney?.status === "completed"
        ? { ...prev, isDemo: false, activeJourney: null }
        : prev,
    );
  };

  const deleteActiveJourney = () => {
    setState((prev) => ({ ...prev, isDemo: false, activeJourney: null }));
  };

  const saveMindfulnessNote: TelmahContextValue["saveMindfulnessNote"] = (
    text,
    promptTitle,
    noteId,
  ) => {
    const clean = text.trim();
    if (!clean) return false;
    setState((prev) => {
      const existing = noteId ? prev.mindfulnessNotes.find((n) => n.id === noteId) : undefined;
      if (existing) {
        return {
          ...prev,
          mindfulnessNotes: prev.mindfulnessNotes.map((n) =>
            n.id === noteId ? { ...n, text: clean, updatedOn: today } : n,
          ),
        };
      }
      const note: MindfulnessReflectionNote = {
        id: `mn-${crypto.randomUUID()}`,
        promptTitle,
        text: clean,
        createdOn: today,
        updatedOn: today,
      };
      return {
        ...prev,
        mindfulnessNotes: [note, ...prev.mindfulnessNotes],
      };
    });
    return true;
  };

  const deleteMindfulnessNote = (noteId: string) => {
    setState((prev) => ({
      ...prev,
      mindfulnessNotes: prev.mindfulnessNotes.filter((n) => n.id !== noteId),
    }));
  };

  const markNotificationRead = (notificationId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((item) =>
        item.id === notificationId ? { ...item, read: true } : item,
      ),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((item) => ({ ...item, read: true })),
    }));
  };

  return (
    <TelmahContext.Provider
      value={{
        ...state,
        goals: state.goals.map((g) => ({
          ...g,
          progress: goalStats(g, state.habits, state.activities, state.milestones).progress,
        })),
        today,
        shareSuggestion,
        dismissShareSuggestion: () => setShareSuggestion(null),
        completeOnboarding,
        acceptGoalSuggestion,
        deleteHabit,
        deleteGoal,
        editPost,
        toggleHabitToday,
        addHabit,
        editHabit,
        createScheduledHabit,
        pauseHabit,
        editGoal,
        pauseGoal,
        addGoal,
        logGoalActivity,
        setGoalPlan,
        addMilestone,
        completeMilestone,
        toggleSavedPost,
        reportPost,
        blockAuthor,
        unblockAuthor,
        toggleReaction,
        addComment,
        createPost,
        toggleGroupMembership,
        toggleChallengeJoin,
        checkInChallenge,
        updatePrivacy,
        updateProfile,
        startJourney,
        saveFutureGoal,
        removeFutureGoal,
        startFutureGoal,
        editActiveJourney,
        toggleJourneyActionToday,
        togglePauseJourney,
        lightenActiveJourney,
        stepUpActiveJourney,
        completeActiveJourney,
        clearCompletedJourney,
        deleteActiveJourney,
        saveMindfulnessNote,
        deleteMindfulnessNote,
        guestStorageNoticeOpen,
        dismissGuestStorageNotice: () => setGuestStorageNoticeOpen(false),
        storageError,
        cloudStatus,
        pendingMigration,
        resolveMigration,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </TelmahContext.Provider>
  );
}

export function useTelmah(): TelmahContextValue {
  const ctx = useContext(TelmahContext);
  if (!ctx) throw new Error("useTelmah must be used inside TelmahProvider");
  return ctx;
}
