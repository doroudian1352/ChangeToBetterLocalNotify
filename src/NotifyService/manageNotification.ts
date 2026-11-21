import { useEffect, useMemo, useState } from "react";

import { RemindActivityList } from "../operations/ActivityService";
import { SelectedActivity } from "../types/SelectedActivity";
import { RemindActivityDto } from "../types/CalendarModel";
import { GetUserCalendars } from "./CalendarService";
import { logInfo } from "../Utility/AppLogger";

import {
  cancelActivityNotifications,
  scheduleActivityNotification,
} from "./scheduler";
import { SaveCalendarAct } from "./CalendarService";

import { info } from "../logger";

export type SelectedDisplayActivity = {
  id: number;
  activityTitle: string;
  notificationId: string;
  time: string;
};

export function useActivities() {
  const [activities, setActivities] = useState<SelectedActivity[]>([]);
  const [userCalendar, setUserCalendar] = useState<SelectedDisplayActivity[]>(
    [],
  );
  const [remindActivities, setRemindActivities] = useState<RemindActivityDto[]>(
    [],
  );

  useEffect(() => {
    let isMounted = true;

    const loadRemindActivities = async () => {
      const data = await RemindActivityList();

      if (isMounted) {
        setRemindActivities(data);
      }
    };
    const loadUserCalendars = async () => {
      try {
        const calendars = await GetUserCalendars();

        setUserCalendar(calendars);
      } catch (error) {
        console.error("Failed to load user calendars", error);
      }
    };
    void loadRemindActivities();
    void loadUserCalendars();

    return () => {
      isMounted = false;
    };
  }, []);

  const selectedDisplay = useMemo<SelectedDisplayActivity[]>(
    () =>
      activities.map((activity) => {
        const item = remindActivities.find(
          (remindItem) => remindItem.id === activity.id,
        );

        return {
          id: item?.id ?? activity.id,
          activityTitle: item?.name ?? "",
          notificationId: activity.notificationIds[0] ?? "",
          time: activity.remindTimes[0] ?? "",
        };
      }),
    [activities, remindActivities],
  );

  const addActivity = async (id: number, time: string) => {
    try {
      info(`Adding activity ${id}`);

      // If already exists, cancel previous notifications
      const existing = activities.find((x) => x.id === id);

      if (existing) {
        await cancelActivityNotifications(existing.notificationIds);
      }

      const notifyId = await scheduleActivityNotification(id, time);
      console.log("====================================");
      console.log("Registered " + notifyId);
      console.log("====================================");
      logInfo("Registered " + notifyId);
      await SaveCalendarAct(time, notifyId, id);

      setActivities((prev) => [
        ...prev.filter((x) => x.id !== id),
        {
          id,
          // intervalMinutes,
          remindTimes: [time],
          notificationIds: new Array<string>().concat(notifyId),
        },
      ]);

      info(`Scheduled ${notifyId.length} notifications`);
    } catch (error) {
      console.error("addActivity failed", error);
    }
  };

  const removeActivity = async (id: number) => {
    try {
      const activity = userCalendar.find((x) => x.id === id);

      if (!activity) {
        return;
      }

      await cancelActivityNotifications(
        activity.notificationId ? [activity.notificationId] : [],
      );

      setActivities((prev) => prev.filter((x) => x.id !== id));

      info(`Removed activity ${id}`);
    } catch (error) {
      console.error("removeActivity failed", error);
    }
  };

  return {
    activities,
    selectedDisplay,
    addActivity,
    removeActivity,
  };
}
