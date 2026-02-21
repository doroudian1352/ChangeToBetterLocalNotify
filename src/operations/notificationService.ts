import * as Notifications from "expo-notifications";

export async function scheduleActivityNotification(
  date: Date,
  activityTitle: string,
  activityId: number,
) {
  if (date <= new Date()) {
    console.log("Selected time is in the past.");
    return null;
  }

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: "🌿 Gentle Reminder",
      body: `It’s time for: ${activityTitle}`,
      sound: true,
      data: {
        activityId, // 👈 IMPORTANT for deep linking
      },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: date,
    },
  });

  return notificationId;
}

export async function ScheduleDailyActivityNotification(
  activityTitle: string,
  hour: number,
  minute: number,
  activityId: number,
): Promise<string> {
  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: "🌿 Gentle Reminder",
      body: `It’s time for: ${activityTitle}`,
      sound: true,
      data: {
        activityId,
      },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: hour,
      minute: minute,
    },
  });

  return notificationId;
}

export async function CanceActivityNotification(
  notificationId: string,
): Promise<boolean> {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
  return true;
}
