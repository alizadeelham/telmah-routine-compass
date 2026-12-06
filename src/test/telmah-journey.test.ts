import { describe, expect, it } from "vitest";
import {
  buildInitialPlan,
  detectGoalDomain,
  journeyProgress,
  lightenJourneyPlan,
  stepUpJourneyPlan,
  type ActiveJourney,
} from "@/lib/telmah-journey";

describe("telmah-journey rules", () => {
  it("detects Persian goal domains from natural language", () => {
    expect(detectGoalDomain("می‌خواهم ۵ کیلو وزن کم کنم.")).toBe("health");
    expect(detectGoalDomain("می‌خواهم برای آزمون کارشناسی ارشد آماده شوم.")).toBe("exam");
    expect(detectGoalDomain("می‌خواهم در یک شرکت معتبر استخدام شوم.")).toBe("career");
    expect(detectGoalDomain("می‌خواهم زبان انگلیسی‌ام را تقویت کنم.")).toBe("language");
  });

  it("starts with a light plan and includes mindfulness and lifestyle care", () => {
    const plan = buildInitialPlan({
      goalText: "می‌خواهم در یک شرکت معتبر استخدام شوم.",
      domain: "career",
      desiredOutcome: "دعوت به مصاحبه",
      whyImportant: "رشد حرفه‌ای",
      timeframe: "۳ ماه",
      currentState: "رزومه قدیمی",
      timeAndEnergy: "روزی ۱۵ دقیقه، انرژی کم",
      constraints: "",
      concernsOrBeliefs: "اضطراب مصاحبه",
    });
    expect(plan.actions.length).toBe(1);
    expect(plan.mindfulness.illustration).toBe("journaling");
    expect(plan.lifestyle.illustration).toBe("walking");
    expect(plan.illustration).toBe("career");
  });

  it("lightens and steps up actions gently without exceeding 3 actions", () => {
    const base = buildInitialPlan({
      goalText: "می‌خواهم ۵ کیلو وزن کم کنم.",
      domain: "health",
      desiredOutcome: "حس سبکی",
      whyImportant: "سلامتی",
      timeframe: "۴ ماه",
      currentState: "تحرک کم",
      timeAndEnergy: "روزی ۲۰ دقیقه",
      constraints: "",
      concernsOrBeliefs: "",
    });
    const lighter = lightenJourneyPlan(base);
    expect(lighter.actions.length).toBe(1);
    const stepped = stepUpJourneyPlan(lighter, "health");
    expect(stepped.actions.length).toBe(2);
  });

  it("calculates progress from real logged actions", () => {
    const plan = buildInitialPlan({
      goalText: "تقویت زبان انگلیسی",
      domain: "language",
      desiredOutcome: "مکالمه",
      whyImportant: "کار",
      timeframe: "۳ ماه",
      currentState: "متوسط",
      timeAndEnergy: "روزی ۱۵ دقیقه",
      constraints: "",
      concernsOrBeliefs: "",
    });
    const journey: ActiveJourney = {
      id: "j-1",
      title: "تقویت زبان انگلیسی",
      domain: "language",
      timeframe: "۳ ماه",
      whyImportant: "کار",
      createdOn: "2026-12-06",
      status: "active",
      plan: { ...plan, targetSteps: 10 },
      logs: [
        { id: "l-1", actionId: "act-1", actionTitle: "تمرین", date: "2026-12-06" },
        { id: "l-2", actionId: "act-1", actionTitle: "تمرین", date: "2026-12-07" },
      ],
      feedbackNotes: [],
    };
    expect(journeyProgress(journey)).toEqual({
      completedSteps: 2,
      targetSteps: 10,
      percent: 20,
      activeDays: 2,
    });
  });
});