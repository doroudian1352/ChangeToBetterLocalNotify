import { useEffect, useMemo, useState } from "react";

import { RemindActivityList } from "../operations/ActivityService";
import { SelectedActivity } from "../types/SelectedActivity";
import { RemindActivityDto } from "../types/CalendarModel";

import {
  scheduleActivityNotifications,
  cancelActivityNotifications,
} from "./scheduler";
import { SaveCalendarAct } from "./CalendarService";

import { info } from "../logger";

export type SelectedDisplayActivity = {
  id: number;
  slogan: string;
  activity: string;
  intervalMinutes: number;
};

export function useActivities() {
  const [activities, setActivities] = useState<SelectedActivity[]>([]);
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

    void loadRemindActivities();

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
          slogan: item?.name ?? "",
          activity: item?.description ?? "",
          intervalMinutes: activity.intervalMinutes,
        };
      }),
    [activities, remindActivities],
  );

  const addActivity = async (id: number, intervalMinutes: number) => {
    try {
      info(`Adding activity ${id}`);

      // If already exists, cancel previous notifications
      const existing = activities.find((x) => x.id === id);

      if (existing) {
        await cancelActivityNotifications(existing.notificationIds);
      }

      const ids = await scheduleActivityNotifications(id, intervalMinutes);
      console.log("====================================");
      console.log("Registered " + ids);
      console.log("====================================");
      await SaveCalendarAct(`${intervalMinutes}`, ids.join(","), id);

      setActivities((prev) => [
        ...prev.filter((x) => x.id !== id),
        {
          id,
          intervalMinutes,
          notificationIds: ids,
        },
      ]);

      info(`Scheduled ${ids.length} notifications`);
    } catch (error) {
      console.error("addActivity failed", error);
    }
  };

  const removeActivity = async (id: number) => {
    try {
      const activity = activities.find((x) => x.id === id);

      if (!activity) {
        return;
      }

      await cancelActivityNotifications(activity.notificationIds);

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
