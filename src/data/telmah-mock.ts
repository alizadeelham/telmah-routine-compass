export type InterestId =
  "mindfulness" | "fitness" | "nutrition" | "reading" | "self-growth" | "organization";

export type PostType = "achievement" | "journey" | "learning";
export type ReactionKey = "inspired" | "bravo" | "keepGoing" | "lovely";

export interface UserProfile {
  name: string;
  bio: string;
  avatarInitials: string;
  avatarUrl?: string;
  /** Private storage object path for account avatars; avatarUrl is only for display. */
  avatarPath?: string;
  /** True when the picture is one of Telma's ready-made avatars rather than an uploaded photo. */
  avatarIsDefault?: boolean;
  interests: InterestId[];
  onboarded: boolean;
  privacy: {
    showAchievements: boolean;
    showGroups: boolean;
    hidePrivateGoals: boolean;
    hideMoodNotes: boolean;
  };
}

export interface Habit {
  id: string;
  title: string;
  category: InterestId;
  frequencyLabel: string;
  completedToday: boolean;
  weeklyHistory: boolean[];
  streakDays: number;
  description?: string;
  scheduledDays?: number[];
  paused?: boolean;
  createdOn?: string;
  scheduleHistory?: { effectiveOn: string; days: number[]; paused: boolean }[];
  deletedOn?: string;
}

export interface Goal {
  id: string;
  title: string;
  category: InterestId;
  progress: number;
  targetLabel: string;
  isPrivate: boolean;
  linkedHabitIds?: string[];
  activityTarget?: number;
  createdOn?: string;
  paused?: boolean;
  deletedOn?: string;
}

export interface PostComment {
  id: string;
  authorName: string;
  authorInitials: string;
  text: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  authorName: string;
  authorInitials: string;
  createdAt: string;
  type: PostType;
  content: string;
  imageUrl?: string;
  groupId?: string;
  groupName?: string;
  reactions: Record<ReactionKey, number>;
  userReactions: ReactionKey[];
  comments: PostComment[];
  isInspiration?: boolean;
  isOwn?: boolean;
}

export interface CommunityGroup {
  id: string;
  name: string;
  description: string;
  memberCount: number;
  joined: boolean;
  coverTint: "sage" | "gold" | "cream";
  activeChallengeTitle: string;
  recentActivity: string;
}

export interface Challenge {
  id: string;
  title: string;
  durationDays: number;
  completedDays: number;
  description: string;
  participantsCount: number;
  joined: boolean;
  checkedInToday: boolean;
  groupName: string;
}

export interface LibraryItem {
  id: string;
  title: string;
  category: "مدیتیشن و آرامش ذهن" | "خودشناسی" | "سبک زندگی سالم" | "عادت‌سازی" | "کتاب و یادگیری";
  summary: string;
  duration: string;
  kind: "مطالعه" | "تمرین";
  coverTint: "sage" | "gold" | "cream";
  body: string[];
  takeaway: string;
}

export interface Milestone {
  id: string;
  title: string;
  subtitle: string;
  dateLabel: string;
  goalId?: string;
  completed?: boolean;
  completedOn?: string;
}

export const INTEREST_OPTIONS: { id: InterestId; label: string }[] = [
  { id: "mindfulness", label: "آرامش ذهن و مدیتیشن" },
  { id: "fitness", label: "سلامت جسم و ورزش" },
  { id: "nutrition", label: "تغذیه سالم" },
  { id: "reading", label: "مطالعه و یادگیری" },
  { id: "self-growth", label: "خودشناسی و رشد فردی" },
  { id: "organization", label: "نظم شخصی و مدیریت زمان" },
];

export const POST_TYPE_META: Record<PostType, { label: string; description: string }> = {
  achievement: { label: "دستاورد من", description: "نتیجه یا پیشرفت کوچیکی که ازش خوشحالی" },
  journey: { label: "مسیر من", description: "تجربه، تلاش‌ها و چالش‌های واقعی مسیرت" },
  learning: { label: "آموخته من", description: "کتاب، نکته یا تجربه‌ای که به کارت اومد" },
};

export const REACTION_META: Record<ReactionKey, string> = {
  inspired: "الهام گرفتم",
  bravo: "آفرین",
  keepGoing: "ادامه بده",
  lovely: "چقدر خوب",
};

export const INITIAL_USER: UserProfile = {
  name: "سارا رادمنش",
  bio: "در مسیر ساختن روزهای آروم‌تر، قدم‌های کوچیک و استمرار بدون سخت‌گیری.",
  avatarInitials: "سر",
  interests: ["mindfulness", "reading", "fitness"],
  onboarded: false,
  privacy: {
    showAchievements: true,
    showGroups: true,
    hidePrivateGoals: true,
    hideMoodNotes: true,
  },
};

export const INITIAL_HABITS: Habit[] = [
  {
    id: "h-1",
    title: "۱۰ دقیقه مدیتیشن",
    category: "mindfulness",
    frequencyLabel: "هر روز صبح",
    completedToday: true,
    weeklyHistory: [true, true, false, true, true, true, true],
    streakDays: 5,
  },
  {
    id: "h-2",
    title: "۳۰ دقیقه پیاده‌روی",
    category: "fitness",
    frequencyLabel: "عصرها در هوای آزاد",
    completedToday: false,
    weeklyHistory: [true, false, true, true, false, true, false],
    streakDays: 3,
  },
  {
    id: "h-3",
    title: "۱۵ دقیقه مطالعه",
    category: "reading",
    frequencyLabel: "پیش از خواب",
    completedToday: true,
    weeklyHistory: [true, true, true, true, true, false, true],
    streakDays: 6,
  },
  {
    id: "h-4",
    title: "نوشیدن آب کافی",
    category: "nutrition",
    frequencyLabel: "۸ لیوان در روز",
    completedToday: false,
    weeklyHistory: [true, true, true, false, true, true, false],
    streakDays: 4,
  },
];

export const INITIAL_GOALS: Goal[] = [
  {
    id: "g-1",
    title: "ساختن روتین صبحگاهی آرام و بدون عجله",
    category: "mindfulness",
    progress: 72,
    targetLabel: "تا پایان آذر",
    isPrivate: false,
  },
  {
    id: "g-2",
    title: "خواندن ۲ کتاب غیرداستانی در این فصل",
    category: "reading",
    progress: 55,
    targetLabel: "فصل پاییز",
    isPrivate: false,
  },
  {
    id: "g-3",
    title: "کاهش زمان اسکرول شبانه و خواب منظم‌تر",
    category: "self-growth",
    progress: 40,
    targetLabel: "هدف شخصی خصوصی",
    isPrivate: true,
  },
];

export const INITIAL_MILESTONES: Milestone[] = [
  {
    id: "m-1",
    goalId: "g-1",
    completed: true,
    title: "۵ روز پیوسته مدیتیشن صبحگاهی",
    subtitle: "شروع آرام روز بدون عجله",
    dateLabel: "۱۴ آذر",
  },
  {
    id: "m-2",
    goalId: "g-2",
    completed: true,
    title: "اولین هفته مطالعه شبانه",
    subtitle: "بیش از ۹۰ دقیقه مطالعه مفید",
    dateLabel: "۹ آذر",
  },
  {
    id: "m-3",
    title: "عضویت در ۲ گروه همراهان",
    subtitle: "همراهی با افراد هم‌مسیر",
    dateLabel: "۴ آذر",
  },
];

export const INITIAL_GROUPS: CommunityGroup[] = [
  {
    id: "grp-mindfulness",
    name: "آرامش ذهن و مدیتیشن",
    description: "فضایی برای تمرین حضور در لحظه، تنفس آگاهانه و شروع آرام روزها.",
    memberCount: 148,
    joined: true,
    coverTint: "sage",
    activeChallengeTitle: "۷ روز مدیتیشن",
    recentActivity: "نگار تجربه‌اش از مدیتیشن ۵ دقیقه‌ای صبحگاهی را به اشتراک گذاشت",
  },
  {
    id: "grp-reading",
    name: "کتاب‌خوانی",
    description: "معرفی کتاب‌های الهام‌بخش، یادداشت‌های کوتاه و همراهی برای مطالعه روزانه.",
    memberCount: 214,
    joined: true,
    coverTint: "gold",
    activeChallengeTitle: "۱۴ روز مطالعه",
    recentActivity: "آرش خلاصه ۳ نکته‌ای از کتاب عادت‌های اتمی را منتشر کرد",
  },
  {
    id: "grp-lifestyle",
    name: "سبک زندگی سالم",
    description: "تغذیه متعادل، خواب باکیفیت و مراقبت مهربانانه از جسم و روان.",
    memberCount: 176,
    joined: false,
    coverTint: "cream",
    activeChallengeTitle: "نوشیدن آب کافی در هفته",
    recentActivity: "مریم ایده یک صبحانه گرم و ساده پاییزی را به اشتراک گذاشت",
  },
  {
    id: "grp-growth",
    name: "رشد فردی",
    description: "گفت‌وگو درباره خودشناسی، هدف‌گذاری واقع‌بینانه و قدم‌های تدریجی.",
    memberCount: 192,
    joined: false,
    coverTint: "sage",
    activeChallengeTitle: "نوشتن ۳ خط شکرگزاری شبانه",
    recentActivity: "پویا درباره پذیرش روزهای کم‌انرژی بدون سرزنش نوشت",
  },
  {
    id: "grp-fitness",
    name: "ورزش و تحرک",
    description: "پیاده‌روی روزانه، کشش صبحگاهی و لذت بردن از حرکت بدن بدون رقابت.",
    memberCount: 131,
    joined: false,
    coverTint: "gold",
    activeChallengeTitle: "۲۱ روز پیاده‌روی",
    recentActivity: "نیلوفر مسیر پیاده‌روی صبحگاهی پارک را با اعضا شریک شد",
  },
];

export const INITIAL_CHALLENGES: Challenge[] = [
  {
    id: "ch-1",
    title: "۷ روز مدیتیشن",
    durationDays: 7,
    completedDays: 4,
    description: "هر روز حتی ۵ تا ۱۰ دقیقه با نفس‌هایت همراه شو. مهم حضور توست، نه بی‌نقص بودن.",
    participantsCount: 64,
    joined: true,
    checkedInToday: false,
    groupName: "آرامش ذهن و مدیتیشن",
  },
  {
    id: "ch-2",
    title: "۱۴ روز مطالعه",
    durationDays: 14,
    completedDays: 6,
    description: "روزی ۱۰ تا ۱۵ دقیقه کتاب بخوان و یک جمله که به دلت نشست یادداشت کن.",
    participantsCount: 89,
    joined: true,
    checkedInToday: true,
    groupName: "کتاب‌خوانی",
  },
  {
    id: "ch-3",
    title: "۲۱ روز پیاده‌روی",
    durationDays: 21,
    completedDays: 0,
    description: "هر روز بیست دقیقه قدم بزن، به هوای تازه توجه کن و سرعت روزت را آرام‌تر کن.",
    participantsCount: 52,
    joined: false,
    checkedInToday: false,
    groupName: "ورزش و تحرک",
  },
];

export const INITIAL_POSTS: CommunityPost[] = [
  {
    id: "p-1",
    authorName: "نگار فرهادی",
    authorInitials: "نف",
    createdAt: "۲ ساعت پیش",
    type: "achievement",
    content:
      "این هفته تونستم ۵ روز، روزم رو با ۱۰ دقیقه مدیتیشن شروع کنم. قبلاً فکر می‌کردم استمرار برام سخته، ولی الان از این پیشرفت کوچیک خوشحالم.",
    groupId: "grp-mindfulness",
    groupName: "آرامش ذهن و مدیتیشن",
    reactions: { inspired: 14, bravo: 11, keepGoing: 7, lovely: 9 },
    userReactions: ["inspired"],
    isInspiration: true,
    comments: [
      {
        id: "c-1",
        authorName: "آرش کاظمی",
        authorInitials: "اک",
        text: "چقدر حس خوبی داشت خوندنش! همون ۱۰ دقیقه صبح کل روز رو عوض می‌کنه.",
        createdAt: "۱ ساعت پیش",
      },
    ],
  },
  {
    id: "p-2",
    authorName: "آرش کاظمی",
    authorInitials: "اک",
    createdAt: "۵ ساعت پیش",
    type: "journey",
    content:
      "تازه شروع کردم هر شب قبل از خواب ۱۵ دقیقه کتاب بخونم. همین تغییر کوچیک باعث شده خواب آروم‌تری داشته باشم.",
    groupId: "grp-reading",
    groupName: "کتاب‌خوانی",
    reactions: { inspired: 9, bravo: 8, keepGoing: 12, lovely: 6 },
    userReactions: [],
    comments: [
      {
        id: "c-2",
        authorName: "سارا رادمنش",
        authorInitials: "سر",
        text: "دقیقاً برای منم گذاشتن گوشی کنار تخت و کتاب خوندن معجزه کرد.",
        createdAt: "۳ ساعت پیش",
      },
    ],
  },
  {
    id: "p-3",
    authorName: "مریم شریفی",
    authorInitials: "مش",
    createdAt: "دیروز",
    type: "learning",
    content:
      "یه نکته ساده که این ماه یاد گرفتم: وقتی یه روز عادتم رو انجام ندادم، فرداش بدون سرزنش فقط دوباره برگردم. همین مهربونی باعث شد دیگه رهاش نکنم.",
    groupId: "grp-growth",
    groupName: "رشد فردی",
    reactions: { inspired: 18, bravo: 6, keepGoing: 5, lovely: 15 },
    userReactions: [],
    comments: [],
  },
  {
    id: "p-4",
    authorName: "پویا نادری",
    authorInitials: "پن",
    createdAt: "دیروز",
    type: "journey",
    content:
      "امروز حوصله ورزش سنگین نداشتم، به‌جاش فقط ۲۰ دقیقه توی کوچه قدم زدم و به برگ‌های پاییزی نگاه کردم. یادم موند حرکت کم بهتر از هیچیه.",
    groupId: "grp-fitness",
    groupName: "ورزش و تحرک",
    reactions: { inspired: 7, bravo: 10, keepGoing: 9, lovely: 8 },
    userReactions: [],
    comments: [],
  },
  {
    id: "p-5",
    authorName: "نیلوفر بهرامی",
    authorInitials: "نب",
    createdAt: "۲ روز پیش",
    type: "achievement",
    content:
      "بالاخره بعد از سه هفته تونستم بطری آبم رو همیشه روی میز نگه دارم و روزی ۸ لیوان آب بنوشم. سردردهای عصرگاهی خیلی کمتر شده.",
    groupId: "grp-lifestyle",
    groupName: "سبک زندگی سالم",
    reactions: { inspired: 11, bravo: 13, keepGoing: 4, lovely: 7 },
    userReactions: [],
    comments: [],
  },
  {
    id: "p-6",
    authorName: "سارا رادمنش",
    authorInitials: "سر",
    createdAt: "۳ روز پیش",
    type: "learning",
    content:
      "از کتاب «عادت‌های اتمی» یاد گرفتم هر عادت جدید رو به قدری کوچیک کنم که انجام دادنش کمتر از ۲ دقیقه وقت ببره؛ بعدش خودش راه می‌افته.",
    groupId: "grp-reading",
    groupName: "کتاب‌خوانی",
    reactions: { inspired: 12, bravo: 9, keepGoing: 6, lovely: 10 },
    userReactions: [],
    comments: [],
  },
];

export const INITIAL_LIBRARY: LibraryItem[] = [
  {
    id: "lib-1",
    title: "تنفس چهارچهار برای آرام کردن ذهن شلوغ",
    category: "مدیتیشن و آرامش ذهن",
    summary: "یک تمرین ۳ دقیقه‌ای ساده که هر وقت ذهنت پر از فکر بود می‌تونی همین الان انجام بدی.",
    duration: "۳ دقیقه تمرین",
    kind: "تمرین",
    coverTint: "sage",
    body: [
      "وقتی وسط یک روز شلوغ احساس می‌کنی ذهنت مدام از یک فکر به فکر دیگر می‌پرد، لازم نیست یک ساعت سکوت کامل داشته باشی. کافی است ۳ دقیقه مکث کنی.",
      "۴ ثانیه به آرامی از بینی نفس بکش، ۴ ثانیه نفس را بدون فشار نگه دار، ۴ ثانیه آرام بیرون بده و ۴ ثانیه مکث کن. این چرخه را ۵ بار تکرار کن.",
      "با هر بازدم، شانه‌هایت را کمی رها کن و فقط وزن بدنت را روی صندلی حس کن.",
    ],
    takeaway: "آرامش از مکث‌های کوتاه و واقعی ساخته می‌شود، نه از انتظار برای یک روز بی‌دغدغه.",
  },
  {
    id: "lib-2",
    title: "چرا استمرار از کمال‌گرایی مهم‌تر است؟",
    category: "عادت‌سازی",
    summary: "چطور با قدم‌های کوچک و بدون سرزنش، عادت‌هایی بسازیم که واقعاً ماندگار شوند.",
    duration: "۴ دقیقه مطالعه",
    kind: "مطالعه",
    coverTint: "gold",
    body: [
      "بسیاری از ما وقتی می‌خواهیم عادتی را شروع کنیم، از روز اول استاندارد خیلی بالایی می‌گذاریم: یک ساعت ورزش، پنجاه صفحه کتاب. اما اولین روزی که خسته‌ایم، کل مسیر را رها می‌کنیم.",
      "در تلما باور داریم پیشرفت واقعی یعنی ادامه دادن با ظرفیت واقعی امروز. اگر امروز فقط ۵ دقیقه توان داری، همان ۵ دقیقه پیروزی توست.",
      "وقتی به جای سرزنش خودت، به بازگشت دوباره افتخار کنی، مغزت عادت را به عنوان یک تجربه امن و دلپذیر می‌شناسد.",
    ],
    takeaway: "قدم کوچک امروز بسیار ارزشمندتر از برنامه بی‌نقص فرداست.",
  },
  {
    id: "lib-3",
    title: "سه پرسش ساده برای پایان روز",
    category: "خودشناسی",
    summary: "تمرین نوشتاری کوتاه شبانه برای دیدن پیشرفت‌های کوچکی که معمولاً از چشم می‌افتند.",
    duration: "۵ دقیقه تمرین",
    kind: "تمرین",
    coverTint: "cream",
    body: [
      "شب قبل از خواب، دفترچه‌ات را باز کن و فقط به این سه سوال در یک خط جواب بده:",
      "۱. امروز چه کار کوچکی کردم که از آن راضی‌ام؟ ۲. چه لحظه‌ای امروز به من حس آرامش داد؟ ۳. فردا چطور می‌توانم کمی با خودم مهربان‌تر باشم؟",
      "این تمرین کمک می‌کند ذهن تو به جای تمرکز روی کارهای ناتمام، رشد واقعی روزانه‌ات را ببیند.",
    ],
    takeaway: "دیدن پیشرفت‌های کوچک، سوخت طبیعی انگیزه برای فرداست.",
  },
  {
    id: "lib-4",
    title: "ساختن یک صبح آرام بدون عجله",
    category: "سبک زندگی سالم",
    summary: "چطور ۱۵ دقیقه اول صبح را از موبایل پس بگیریم و روزمان را با آرامش شروع کنیم.",
    duration: "۴ دقیقه مطالعه",
    kind: "مطالعه",
    coverTint: "sage",
    body: [
      "شروع روز با خبرها و پیام‌ها، سیستم عصبی را قبل از آنکه حتی از تخت بلند شویم در حالت عجله قرار می‌دهد.",
      "پیشنهاد ساده: ۱۵ دقیقه اول صبح را فقط به یک لیوان آب، باز کردن پنجره و چند نفس عمیق اختصاص بده.",
      "لازم نیست همه چیز را یک‌شبه تغییر دهی؛ همین یک ربع خلوت، ریتم کل روزت را متعادل‌تر می‌کند.",
    ],
    takeaway: "کیفیت شروع صبح، لحن گفت‌وگوی درونی تو را در طول روز تعیین می‌کند.",
  },
  {
    id: "lib-5",
    title: "خلاصه کاربردی کتاب عادت‌های اتمی",
    category: "کتاب و یادگیری",
    summary: "چهار اصل ساده جیمز کلیر برای اینکه عادت‌های خوب را آسان و لذت‌بخش کنیم.",
    duration: "۶ دقیقه مطالعه",
    kind: "مطالعه",
    coverTint: "gold",
    body: [
      "تغییرات ۱ درصدی در ظاهر کوچک به نظر می‌رسند اما در طول چند ماه اثر مرکب شگفت‌انگیزی دارند.",
      "برای ساختن یک عادت جدید آن را آشکار، جذاب، آسان و رضایت‌بخش کن. مثلاً اگر می‌خواهی شب‌ها کتاب بخوانی، کتاب را از صبح روی بالشت بگذار.",
      "هویت تو از کارهایی ساخته می‌شود که تکرار می‌کنی؛ هر بار که ۱۰ دقیقه مطالعه می‌کنی، به «آدم اهل مطالعه بودن» رأی می‌دهی.",
    ],
    takeaway:
      "هدف ساختن یک نتیجه آنی نیست؛ هدف تبدیل شدن به انسانی است که آن عادت بخشی از زندگی‌اش است.",
  },
  {
    id: "lib-6",
    title: "پیاده‌روی آگاهانه؛ ورزش برای ذهن و جسم",
    category: "سبک زندگی سالم",
    summary: "چطور یک پیاده‌روی ۲۰ دقیقه‌ای معمولی را به منبع آرامش و شفافیت ذهنی تبدیل کنیم.",
    duration: "۳ دقیقه مطالعه",
    kind: "مطالعه",
    coverTint: "cream",
    body: [
      "پیاده‌روی یکی از مهربان‌ترین شکل‌های تحرک است؛ بدون فشار، بدون تجهیزات خاص و قابل انجام در هر فصل.",
      "در ۱۰ دقیقه اول بدون هدفون قدم بزن و به صدای قدم‌ها، رنگ درخت‌ها و هوای روی صورتت توجه کن.",
      "پژوهش‌ها نشان می‌دهد همین پیاده‌روی کوتاه سطح تنش ذهنی را کم می‌کند و خلاقیت را بالا می‌برد.",
    ],
    takeaway: "حرکت آرام و پیوسته، هم بدن را زنده نگه می‌دارد و هم ذهن را سبک می‌کند.",
  },
];
