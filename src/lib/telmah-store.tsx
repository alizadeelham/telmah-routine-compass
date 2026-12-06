import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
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

const STORAGE_KEY = "telmah_mvp_state_v1";

interface TelmahState {
  user: UserProfile;
  habits: Habit[];
  goals: Goal[];
  milestones: Milestone[];
  groups: CommunityGroup[];
  challenges: Challenge[];
  posts: CommunityPost[];
  library: LibraryItem[];
}

const DEFAULT_STATE: TelmahState = {
  user: INITIAL_USER,
  habits: INITIAL_HABITS,
  goals: INITIAL_GOALS,
  milestones: INITIAL_MILESTONES,
  groups: INITIAL_GROUPS,
  challenges: INITIAL_CHALLENGES,
  posts: INITIAL_POSTS,
  library: INITIAL_LIBRARY,
};

interface TelmahContextValue extends TelmahState {
  completeOnboarding: (payload: {
    name: string;
    interests: InterestId[];
    initialGoal?: string;
    initialHabit?: string;
  }) => void;
  toggleHabitToday: (habitId: string) => void;
  addHabit: (title: string, category: InterestId, frequencyLabel: string) => void;
  addGoal: (title: string, category: InterestId, targetLabel: string, isPrivate: boolean) => void;
  updateGoalProgress: (goalId: string, progress: number) => void;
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
  updateProfileBio: (name: string, bio: string) => void;
}

const TelmahContext = createContext<TelmahContextValue | null>(null);

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "تل";
  if (parts.length === 1) return (parts[0] ?? "تل").slice(0, 2);
  return `${(parts[0] ?? "")[0] ?? ""}${(parts[1] ?? "")[0] ?? ""}`;
}

export function TelmahProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<TelmahState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<TelmahState>;
        setState({
          user: parsed.user ?? DEFAULT_STATE.user,
          habits: parsed.habits ?? DEFAULT_STATE.habits,
          goals: parsed.goals ?? DEFAULT_STATE.goals,
          milestones: parsed.milestones ?? DEFAULT_STATE.milestones,
          groups: parsed.groups ?? DEFAULT_STATE.groups,
          challenges: parsed.challenges ?? DEFAULT_STATE.challenges,
          posts: parsed.posts ?? DEFAULT_STATE.posts,
          library: DEFAULT_STATE.library,
        });
      }
    } catch {
      // Keep default state on parse errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated]);

  const completeOnboarding: TelmahContextValue["completeOnboarding"] = ({
    name,
    interests,
    initialGoal,
    initialHabit,
  }) => {
    const cleanName = name.trim() || INITIAL_USER.name;
    setState((prev) => {
      const nextGoals =
        initialGoal && initialGoal.trim()
          ? [
              {
                id: `g-${Date.now()}`,
                title: initialGoal.trim(),
                category: interests[0] ?? "self-growth",
                progress: 15,
                targetLabel: "هدف شروع مسیر",
                isPrivate: false,
              },
              ...prev.goals,
            ]
          : prev.goals;

      const nextHabits =
        initialHabit && initialHabit.trim() && !prev.habits.some((h) => h.title === initialHabit.trim())
          ? [
              {
                id: `h-${Date.now()}`,
                title: initialHabit.trim(),
                category: interests[0] ?? "mindfulness",
                frequencyLabel: "هر روز",
                completedToday: false,
                weeklyHistory: [false, false, false, false, false, false, false],
                streakDays: 1,
              },
              ...prev.habits,
            ]
          : prev.habits;

      return {
        ...prev,
        user: {
          ...prev.user,
          name: cleanName,
          avatarInitials: makeInitials(cleanName),
          interests: interests.length > 0 ? interests : prev.user.interests,
          onboarded: true,
        },
        goals: nextGoals,
        habits: nextHabits,
      };
    });
  };

  const toggleHabitToday = (habitId: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const nextDone = !h.completedToday;
        const nextHistory = [...h.weeklyHistory.slice(0, 6), nextDone];
        return {
          ...h,
          completedToday: nextDone,
          weeklyHistory: nextHistory,
          streakDays: nextDone ? h.streakDays + 1 : Math.max(0, h.streakDays - 1),
        };
      }),
    }));
  };

  const addHabit = (title: string, category: InterestId, frequencyLabel: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      habits: [
        {
          id: `h-${Date.now()}`,
          title: trimmed,
          category,
          frequencyLabel: frequencyLabel.trim() || "هر روز",
          completedToday: false,
          weeklyHistory: [false, false, false, false, false, false, false],
          streakDays: 0,
        },
        ...prev.habits,
      ],
    }));
  };

  const addGoal = (title: string, category: InterestId, targetLabel: string, isPrivate: boolean) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      goals: [
        {
          id: `g-${Date.now()}`,
          title: trimmed,
          category,
          progress: 10,
          targetLabel: targetLabel.trim() || "این ماه",
          isPrivate,
        },
        ...prev.goals,
      ],
    }));
  };

  const updateGoalProgress = (goalId: string, progress: number) => {
    const clamped = Math.max(0, Math.min(100, progress));
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => (g.id === goalId ? { ...g, progress: clamped } : g)),
    }));
  };

  const toggleReaction = (postId: string, reaction: ReactionKey) => {
    setState((prev) => ({
      ...prev,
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
      };
      return { ...prev, posts: [newPost, ...prev.posts] };
    });
  };

  const toggleGroupMembership = (groupId: string) => {
    setState((prev) => ({
      ...prev,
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
    setState((prev) => ({
      ...prev,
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
  };

  const updatePrivacy = (key: keyof UserProfile["privacy"], value: boolean) => {
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        privacy: { ...prev.user.privacy, [key]: value },
      },
    }));
  };

  const updateProfileBio = (name: string, bio: string) => {
    const cleanName = name.trim() || state.user.name;
    setState((prev) => ({
      ...prev,
      user: {
        ...prev.user,
        name: cleanName,
        avatarInitials: makeInitials(cleanName),
        bio: bio.trim(),
      },
    }));
  };

  return (
    <TelmahContext.Provider
      value={{
        ...state,
        completeOnboarding,
        toggleHabitToday,
        addHabit,
        addGoal,
        updateGoalProgress,
        toggleReaction,
        addComment,
        createPost,
        toggleGroupMembership,
        toggleChallengeJoin,
        checkInChallenge,
        updatePrivacy,
        updateProfileBio,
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