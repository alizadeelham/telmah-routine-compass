export type TelmaNotificationType = "product" | "plan" | "progress" | "guidance";

export interface TelmaNotification {
  id: string;
  title: string;
  message: string;
  type: TelmaNotificationType;
  createdAt: string;
  read: boolean;
  goalId?: string;
  actionId?: string;
}

export function makeNotification(
  input: Omit<TelmaNotification, "createdAt" | "read"> & { createdAt?: string },
): TelmaNotification {
  return {
    ...input,
    createdAt: input.createdAt ?? new Date().toISOString(),
    read: false,
  };
}

export function prependUniqueNotification(
  notifications: TelmaNotification[],
  notification: TelmaNotification,
): TelmaNotification[] {
  if (notifications.some((item) => item.id === notification.id)) return notifications;
  return [notification, ...notifications].slice(0, 50);
}

export function crossedProgressThresholds(before: number, after: number): number[] {
  return [25, 50, 75, 100].filter((threshold) => before < threshold && after >= threshold);
}
