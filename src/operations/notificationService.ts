import * as Notifications from "expo-notifications";

export async function scheduleActivityNotification(
  date: Date,
  activityTitle: string,
) {
  if (date <= new Date()) {
    console.log("Selected time is in the past.");
    return;
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "🌿 Gentle Reminder",
      body: `It’s time for: ${activityTitle}`,
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: date,
    },
  });
}
