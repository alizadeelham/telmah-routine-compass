import { describe, expect, it } from "vitest";
import { crossedProgressThresholds, makeNotification, prependUniqueNotification } from "@/lib/telmah-notifications";

describe("supportive in-app notifications", () => {
  it("creates notifications only for newly crossed meaningful progress thresholds", () => {
    expect(crossedProgressThresholds(20, 50)).toEqual([25, 50]);
    expect(crossedProgressThresholds(50, 55)).toEqual([]);
    expect(crossedProgressThresholds(70, 40)).toEqual([]);
  });

  it("never duplicates the same journey event", () => {
    const notification = makeNotification({
      id: "goal-1-25",
      title: "پیشرفت",
      message: "یک قدم معنادار",
      type: "progress",
      createdAt: "2026-12-07T00:00:00.000Z",
    });
    const first = prependUniqueNotification([], notification);
    expect(prependUniqueNotification(first, notification)).toEqual(first);
  });
});
