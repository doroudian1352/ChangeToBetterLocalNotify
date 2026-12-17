import * as Notifications from "expo-notifications";
import { RemindActivityList } from "../operations/ActivityService";
import { step, info, warn } from "../logger";
import { logInfo } from "../Utility/AppLogger";

const HOURS_AHEAD = 24;
const MS_PER_HOUR = 60 * 60 * 1000;
const TEST_MODE = true;
type ReminderActivity = Awaited<ReturnType<typeof RemindActivityList>>[number];

async function resolveItems(
  selectedIds?: number[],
): Promise<ReminderActivity[]> {
  const items = await RemindActivityList();
  if (!selectedIds || selectedIds.length === 0) {
    return items;
  }
  return items.filter((item) => selectedIds.includes(item.id));
}

function itemForHour(
  items: ReminderActivity[],
  offset: number,
  startIndex: number,
) {
  const index = (startIndex + offset) % items.length;
  return items[index];
}

/** Schedule the next 24 hourly local notifications with rotating slogans and activities. */
export async function scheduleHourlyNotifications(
  selectedIds?: number[],
  startIndex = Math.floor(Date.now() / MS_PER_HOUR),
): Promise<number> {
  const items = await resolveItems(selectedIds);
  if (items.length === 0) {
    return 0;
  }

  const normalizedStartIndex = startIndex % items.length;

  step("scheduleHourlyNotifications: start", {
    startIndex,
    itemsCount: items.length,
  });
  try {
    const pending = await Notifications.getAllScheduledNotificationsAsync();
    await Promise.all(pending.filter(n => n.content.data?.reminderGroup === 'hourly').map(n => Notifications.cancelScheduledNotificationAsync(n.identifier)));
    info("Cleared hourly-group notifications only");
  } catch (e) {
    warn("Failed to clear scheduled notifications prior to scheduling", e);
  }

  const now = Date.now();
  let scheduled = 0;

  for (let i = 0; i < HOURS_AHEAD; i++) {
    const item = itemForHour(items, i, normalizedStartIndex);
    const triggerDate = new Date(now + (i + 1) * MS_PER_HOUR);

    await Notifications.scheduleNotificationAsync({
      content: {
        data: { activityId: item.id, reminderGroup: 'hourly' },
        data: { activityId: item.id, reminderGroup: 'hourly' },
        title: item.name,
        body: `Happy activity: ${item.description}`,
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        channelId: "hourly-happiness",
      },
    });
    scheduled += 1;
    info("Scheduled notification", {
      when: triggerDate.toISOString(),
      slogan: item.name, //.slogan,
    });
  }

  info(`scheduleHourlyNotifications: finished — scheduled ${scheduled}`);
  return scheduled;
}

export async function scheduleHomeArrivalNotification(): Promise<void> {
  step("scheduleHomeArrivalNotification: start");
  const triggerDate = new Date(Date.now() + 60 * 1000);

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: " Congradulation",
        body: "You are Here To Get Your Hourly Happiness!",
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        channelId: "hourly-happiness",
      },
    });
    info("Scheduled Home arrival notification", {
      when: triggerDate.toISOString(),
    });
  } catch (e) {
    warn("Failed to schedule Home arrival notification", e);
  }
}

export async function cancelHourlyNotifications(): Promise<void> {
  step("cancelHourlyNotifications: start");
  try {
    const pending = await Notifications.getAllScheduledNotificationsAsync();
    await Promise.all(pending.filter(n => n.content.data?.reminderGroup === 'hourly').map(n => Notifications.cancelScheduledNotificationAsync(n.identifier)));
    info("Hourly-group notifications cancelled");
  } catch (e) {
    warn("Failed to cancel scheduled notifications", e);
  }
}

export async function getScheduledCount(): Promise<number> {
  const pending = await Notifications.getAllScheduledNotificationsAsync();
  info(`getScheduledCount -> ${pending.length}`);
  return pending.length;
}

export async function scheduleActivityNotifications(
  activityId: number,
  intervalMinutes: number,
): Promise<string[]> {
  const items = await RemindActivityList();
  const item = items.find((activity) => activity.id === activityId);

  if (!item) {
    return [];
  }

  const ids: string[] = [];
  console.log("====================================");
  console.log("Start Register Notification");
  console.log("====================================");
  const now = Date.now();
  const maxMinutes = TEST_MODE || intervalMinutes < 5 ? 5 : 24 * 60;

  for (
    let minutes = intervalMinutes;
    minutes <= maxMinutes;
    minutes += intervalMinutes
  ) {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: item.name,
        body: item.description,
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(now + minutes * 60 * 1000),
        channelId: "hourly-happiness",
      },
    });
    info("Scheduled activity notification Id: " + id);
    ids.push(id);
  }

  return ids;
}

export async function scheduleActivityNotification(
  activityId: number,
  time: string,
): Promise<string> {
  const items = await RemindActivityList();

  logInfo(
    `scheduleActivityNotification: activityId=${activityId}, time=${time}`,
  );
  const item = items.find((activity) => activity.id === activityId);

  const ids: string[] = [];

  console.log("====================================");
  console.log("Start Register Notification");
  console.log("====================================");

  const [hours, minutes] = time.split(":").map(Number);
  logInfo(`activityName=${item?.name}`);
  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      data: { activityId },
      data: { activityId },
      title: item?.name ?? "Reminder",
      body: item?.description ?? "You have a scheduled activity.",
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: hours,
      minute: minutes,
    },
  });
  info("Scheduled activity notification Id: " + notificationId);
  ids.push(notificationId);

  return notificationId;
}

export async function cancelActivityNotifications(notificationIds: string[]) {
  info("Remove NotificationIds: " + notificationIds);
  for (const id of notificationIds) {
    await Notifications.cancelScheduledNotificationAsync(id);
  }
}
