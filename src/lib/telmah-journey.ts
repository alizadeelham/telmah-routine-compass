// Browser-safe pure module for Telmah's single-goal guided planning, daily micro-actions,
// mindfulness/self-awareness support, and gentle lifestyle tips.
// Structured so a real AI service can replace the mock generators without changing UI or storage.

export type GoalDomain = "health" | "exam" | "career" | "language" | "general";
export type IllustrationKey =
  | "meditation"
  | "breathing"
  | "journaling"
  | "walking"
  | "nutrition"
  | "water"
  | "sleep"
  | "study"
  | "career";

export interface GoalDiscoveryAnswers {
  goalText: string;
  domain: GoalDomain;
  desiredOutcome: string;
  whyImportant: string;
  timeframe: string;
  currentState: string;
  timeAndEnergy: string;
  constraints: string;
  concernsOrBeliefs: string;
}

export interface DailyActionItem {
  id: string;
  title: string;
  description: string;
  minutes: number;
  level: 1 | 2 | 3;
}

export interface WellnessTip {
  title: string;
  description: string;
  illustration: IllustrationKey;
  disclaimer?: string;
}

export interface JourneyPlan {
  summary: string;
  phaseLabel: string;
  targetSteps: number;
  intensity: "gentle" | "balanced";
  actions: DailyActionItem[];
  mindfulness: WellnessTip;
  lifestyle: WellnessTip;
  illustration: IllustrationKey;
}

export interface ActionLogEntry {
  id: string;
  actionId: string;
  actionTitle: string;
  date: string;
}

export interface ActiveJourney {
  id: string;
  title: string;
  domain: GoalDomain;
  timeframe: string;
  whyImportant: string;
  createdOn: string;
  status: "active" | "paused" | "completed";
  completedOn?: string;
  plan: JourneyPlan;
  logs: ActionLogEntry[];
  feedbackNotes: string[];
}

export const SAMPLE_GOAL_PROMPTS = [
  "می‌خواهم ۵ کیلو وزن کم کنم.",
  "می‌خواهم برای آزمون کارشناسی ارشد آماده شوم.",
  "می‌خواهم در یک شرکت معتبر استخدام شوم.",
  "می‌خواهم زبان انگلیسی‌ام را تقویت کنم.",
] as const;

export function detectGoalDomain(text: string): GoalDomain {
  const normalized = text.trim();
  if (/وزن|لاغر|چربی|تناسب|ورزش|بدن|سلامت|پیاده‌روی|پیاده روی/.test(normalized)) return "health";
  if (/ارشد|کنکور|آزمون|امتحان|دانشگاه|درس/.test(normalized)) return "exam";
  if (/استخدام|شغل|کار|رزومه|مصاحبه|ارتقا|حرفه|مهارت/.test(normalized)) return "career";
  if (/زبان|انگلیسی|آیلتس|تافل|مکالمه/.test(normalized)) return "language";
  return "general";
}

export function domainLabel(domain: GoalDomain): string {
  const labels: Record<GoalDomain, string> = {
    health: "سلامت و سبک زندگی",
    exam: "آمادگی آزمون و مطالعه",
    career: "مسیر شغلی و حرفه‌ای",
    language: "یادگیری زبان",
    general: "رشد شخصی",
  };
  return labels[domain];
}

export function domainIllustration(domain: GoalDomain): IllustrationKey {
  const map: Record<GoalDomain, IllustrationKey> = {
    health: "walking",
    exam: "study",
    career: "career",
    language: "study",
    general: "meditation",
  };
  return map[domain];
}

export interface DiscoveryQuestionPrompt {
  outcomeHint: string;
  currentStateHint: string;
  concernsHint: string;
}

export function discoveryPromptsForDomain(domain: GoalDomain): DiscoveryQuestionPrompt {
  const map: Record<GoalDomain, DiscoveryQuestionPrompt> = {
    health: {
      outcomeHint: "مثلاً ۵ کیلو کاهش وزن آرام، یا حس سبکی و انرژی بیشتر در روز",
      currentStateHint: "مثلاً فعلاً تحرک کمی دارم و شام‌ها دیر غذا می‌خورم",
      concernsHint: "مثلاً نگرانی از خسته‌شدن وسط راه یا رژیم‌های سخت",
    },
    exam: {
      outcomeHint: "مثلاً قبولی در رشته دلخواه یا تسلط روی ۳ درس اصلی",
      currentStateHint: "مثلاً منابع را جمع کرده‌ام اما هنوز شروع منظم نداشته‌ام",
      concernsHint: "مثلاً اضطراب از حجم زیاد درس‌ها یا مقایسه با دیگران",
    },
    career: {
      outcomeHint: "مثلاً دعوت به مصاحبه و استخدام در یک تیم حرفه‌ای",
      currentStateHint: "مثلاً رزومه‌ام قدیمی است و مدتی است مصاحبه نرفته‌ام",
      concernsHint: "مثلاً اضطراب مصاحبه یا تردید درباره کافی‌بودن مهارت‌هایم",
    },
    language: {
      outcomeHint: "مثلاً مکالمه روان در موضوعات روزمره یا آمادگی برای آزمون",
      currentStateHint: "مثلاً درک مطلبم متوسط است اما در صحبت‌کردن مکث دارم",
      concernsHint: "مثلاً ترس از اشتباه‌کردن هنگام صحبت‌کردن",
    },
    general: {
      outcomeHint: "مثلاً داشتن حس آرامش و نظم بیشتر در پایان این فصل",
      currentStateHint: "مثلاً تازه تصمیم گرفته‌ام و دنبال یک شروع ساده هستم",
      concernsHint: "مثلاً کمبود وقت، کمال‌گرایی یا ناامیدی بعد از چند روز",
    },
  };
  return map[domain];
}

export function buildInitialPlan(
  answers: GoalDiscoveryAnswers,
  adjustment?: "lighter" | "shorter" | "custom",
  customNote?: string,
): JourneyPlan {
  const lighter = adjustment === "lighter" || adjustment === "shorter";
  const lowEnergy = /کم|خسته|فشرده|شلوغ|۱۰|۱۵/.test(answers.timeAndEnergy);
  const gentle = lighter || lowEnergy;
  const scale = gentle ? 0.6 : 1;
  const mins = (base: number) => Math.max(5, Math.round((base * scale) / 5) * 5);

  const templates: Record<
    GoalDomain,
    {
      actions: DailyActionItem[];
      mindfulness: WellnessTip;
      lifestyle: WellnessTip;
      summary: string;
    }
  > = {
    health: {
      summary:
        "با قدم‌های بسیار سبک در تحرک و توجه آرام به عادت‌های روزانه شروع می‌کنیم؛ بدون رژیم‌های سخت و فشار.",
      actions: [
        {
          id: "act-1",
          title: `${mins(15)} دقیقه پیاده‌روی آرام`,
          description: "با ریتم راحت خودت؛ هدف فقط شروع حرکت است، نه سرعت یا مسافت.",
          minutes: mins(15),
          level: 1,
        },
        {
          id: "act-2",
          title: "ثبت یک انتخاب غذایی آگاهانه",
          description: "در یک وعده امروز، آرام‌تر غذا بخور و به حس سیری خودت توجه کن.",
          minutes: 5,
          level: 1,
        },
      ],
      mindfulness: {
        title: "نگاه مهربان به بدن و ذهن",
        description:
          "۳ دقیقه بنشین و بدون قضاوت ببین امروز بدنت به چه چیزی نیاز دارد؛ استراحت، آب یا کمی حرکت.",
        illustration: "meditation",
      },
      lifestyle: {
        title: "نوشیدن آب کافی و تغذیه متعادل",
        description:
          "یک لیوان آب نزدیک دستت بگذار و در کنار وعده‌ها از فیبر و پروتئین ساده استفاده کن.",
        illustration: "nutrition",
        disclaimer: "این توصیه عمومی سبک زندگی است و جایگزین نظر پزشک یا متخصص تغذیه نیست.",
      },
    },
    exam: {
      summary:
        "به‌جای برنامه‌های سنگین، با بازه‌های کوتاه و پیوسته شروع می‌کنیم تا تمرکزت به‌تدریج شکل بگیرد.",
      actions: [
        {
          id: "act-1",
          title: `${mins(20)} دقیقه مطالعه متمرکز یک مبحث کوچک`,
          description: "فقط یک بخش مشخص را بخوان؛ لازم نیست کل فصل را امروز تمام کنی.",
          minutes: mins(20),
          level: 1,
        },
        {
          id: "act-2",
          title: "مرور ۵ دقیقه‌ای نکات کلیدی",
          description: "در پایان مطالعه، ۳ نکته مهم را در دفترچه‌ات یادداشت کن.",
          minutes: 5,
          level: 1,
        },
      ],
      mindfulness: {
        title: "تمرین تنفس آرام برای کاهش استرس مطالعه",
        description:
          "پیش از شروع مطالعه، ۵ نفس عمیق و آرام بکش تا ذهن از نگرانی حجم درس‌ها فاصله بگیرد.",
        illustration: "breathing",
      },
      lifestyle: {
        title: "خواب کافی و نوشیدن آب حین مطالعه",
        description:
          "خواب منظم به تثبیت حافظه کمک می‌کند؛ بین بازه‌های مطالعه کمی از جایت بلند شو و آب بنوش.",
        illustration: "sleep",
        disclaimer: "توصیه عمومی برای حفظ انرژی و تمرکز است.",
      },
    },
    career: {
      summary:
        "مسیر استخدام را به قدم‌های قابل انجام در رزومه، مهارت و آمادگی ذهنی تقسیم می‌کنیم.",
      actions: [
        {
          id: "act-1",
          title: `${mins(15)} دقیقه کار روی یک بخش کوچک رزومه یا مهارت`,
          description: "مثلاً فقط یک پروژه یا یک مهارت را شفاف و کوتاه بازنویسی کن.",
          minutes: mins(15),
          level: 1,
        },
        {
          id: "act-2",
          title: "بررسی یک فرصت شغلی واقعی",
          description: "یک آگهی مرتبط را بخوان و ببین کدام مهارت‌ها برایت کلیدی‌ترند.",
          minutes: mins(10),
          level: 1,
        },
      ],
      mindfulness: {
        title: "بررسی باورهای محدودکننده و آرام‌سازی پیش از مصاحبه",
        description:
          "یک نگرانی درباره توانمندی‌هایت را بنویس و کنار آن یک تجربه واقعی که از پسش برآمدی یادداشت کن.",
        illustration: "journaling",
      },
      lifestyle: {
        title: "استراحت کوتاه و کمی پیاده‌روی برای حفظ انرژی",
        description:
          "بین کارهای جست‌وجوی شغل، ۱۰ دقیقه از صفحه نمایش فاصله بگیر و کمی قدم بزن.",
        illustration: "walking",
        disclaimer: "توصیه عمومی برای حفظ آرامش و انرژی روزانه است.",
      },
    },
    language: {
      summary:
        "یادگیری زبان با تماس کوتاه و روزانه ماندگار می‌شود؛ از چند دقیقه ساده و لذت‌بخش شروع می‌کنیم.",
      actions: [
        {
          id: "act-1",
          title: `${mins(15)} دقیقه گوش‌دادن یا خواندن یک متن کوتاه انگلیسی`,
          description: "یک موضوع مورد علاقه‌ات را انتخاب کن و بدون وسواس روی تک‌تک کلمات همراه شو.",
          minutes: mins(15),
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
        description: "یک نشانه ساده مثل نوشیدن آب یا چای کمک می‌کند ذهن راحت‌تر وارد حس یادگیری شود.",
        illustration: "water",
        disclaimer: "توصیه عمومی برای ایجاد ریتم آرام روزانه است.",
      },
    },
    general: {
      summary:
        "مسیرت را با یک تا دو اقدام خیلی کوچک شروع می‌کنیم تا بدون فشار، پیشرفت واقعی را حس کنی.",
      actions: [
        {
          id: "act-1",
          title: `${mins(15)} دقیقه قدم کوچک برای هدف امروز`,
          description: "کوچک‌ترین کار مشخصی که امروز تو را یک میلی‌متر به خواسته‌ات نزدیک می‌کند.",
          minutes: mins(15),
          level: 1,
        },
      ],
      mindfulness: {
        title: "تمرین کوتاه خودآگاهی و تنفس",
        description:
          "۳ دقیقه آرام نفس بکش و از خودت بپرس امروز چه چیزی به من حس خوب و آرامش می‌دهد؟",
        illustration: "breathing",
      },
      lifestyle: {
        title: "توجه به آب، خواب و استراحت کوتاه",
        description: "پیشرفت واقعی وقتی ماندگار است که در کنار تلاش، به انرژی و استراحتت هم توجه کنی.",
        illustration: "water",
        disclaimer: "توصیه عمومی سبک زندگی است.",
      },
    },
  };

  const chosen = templates[answers.domain];
  const actions = gentle ? chosen.actions.slice(0, 1) : chosen.actions;
  const summary = customNote?.trim()
    ? `${chosen.summary} (تنظیم‌شده با توجه به نظر تو: «${customNote.trim()}»)`
    : chosen.summary;

  return {
    summary,
    phaseLabel: gentle ? "مرحله شروع بسیار سبک" : "مرحله شروع سبک",
    targetSteps: gentle ? 12 : 20,
    intensity: gentle ? "gentle" : "balanced",
    actions,
    mindfulness: chosen.mindfulness,
    lifestyle: chosen.lifestyle,
    illustration: domainIllustration(answers.domain),
  };
}

export function lightenJourneyPlan(plan: JourneyPlan): JourneyPlan {
  const first = plan.actions[0];
  const actions = first
    ? [
        {
          ...first,
          minutes: Math.max(5, Math.round((first.minutes * 0.6) / 5) * 5),
          description: "نسخه سبک‌تر برای روزهای کم‌انرژی؛ همین قدم کوچک کاملاً کافی است.",
        },
      ]
    : plan.actions;
  return {
    ...plan,
    phaseLabel: "برنامه سبک‌شده متناسب با شرایط تو",
    intensity: "gentle",
    actions,
  };
}

export function stepUpJourneyPlan(plan: JourneyPlan, domain: GoalDomain): JourneyPlan {
  if (plan.actions.length >= 3) return plan;
  const extraByDomain: Record<GoalDomain, DailyActionItem> = {
    health: {
      id: `act-step-${plan.actions.length + 1}`,
      title: "۱۰ دقیقه کشش ملایم یا حرکت بیشتر",
      description: "فقط وقتی انرژی داری؛ برای حس شادابی بیشتر در بدن.",
      minutes: 10,
      level: 2,
    },
    exam: {
      id: `act-step-${plan.actions.length + 1}`,
      title: "حل ۵ تست تمرینی بدون زمان‌سنج",
      description: "برای آشنایی آرام با سبک سؤال‌ها، بدون استرس نمره.",
      minutes: 10,
      level: 2,
    },
    career: {
      id: `act-step-${plan.actions.length + 1}`,
      title: "تمرین پاسخ به یک سؤال رایج مصاحبه",
      description: "پاسخت را کوتاه بنویس یا یک بار با صدای بلند تمرین کن.",
      minutes: 10,
      level: 2,
    },
    language: {
      id: `act-step-${plan.actions.length + 1}`,
      title: "نوشتن ۳ خط کوتاه انگلیسی درباره روزت",
      description: "ساده و بدون نگرانی از غلط املایی یا گرامری.",
      minutes: 10,
      level: 2,
    },
    general: {
      id: `act-step-${plan.actions.length + 1}`,
      title: "۱۰ دقیقه قدم دوم در مسیر هدف",
      description: "یک کار کوچک مکمل که با ریتم فعلی تو هماهنگ است.",
      minutes: 10,
      level: 2,
    },
  };
  return {
    ...plan,
    phaseLabel: "مرحله رشد تدریجی",
    intensity: "balanced",
    actions: [...plan.actions, extraByDomain[domain]],
  };
}

export function journeyProgress(journey: ActiveJourney): {
  completedSteps: number;
  targetSteps: number;
  percent: number;
  activeDays: number;
} {
  const completedSteps = journey.logs.length;
  const targetSteps = Math.max(1, journey.plan.targetSteps);
  const percent =
    journey.status === "completed"
      ? 100
      : Math.min(100, Math.round((completedSteps / targetSteps) * 100));
  const activeDays = new Set(journey.logs.map((l) => l.date)).size;
  return { completedSteps, targetSteps, percent, activeDays };
}