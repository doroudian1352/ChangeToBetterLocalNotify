import { useMemo, useState } from "react";

import { HOURLY_ITEMS } from "../data/hourlyContent";
import { SelectedActivity } from "../types/SelectedActivity";

import {
  scheduleActivityNotifications,
  cancelActivityNotifications,
} from "./scheduler";

import { info } from "../logger";

export type SelectedDisplayActivity = {
  index: number;
  slogan: string;
  activity: string;
  intervalMinutes: number;
};

export function useActivities() {
  const [activities, setActivities] = useState<SelectedActivity[]>([]);

  const selectedDisplay = useMemo<SelectedDisplayActivity[]>(
    () =>
      activities.map((activity) => {
        const item = HOURLY_ITEMS[activity.index];

        return {
          index: activity.index,
          slogan: item.slogan,
          activity: item.activity,
          intervalMinutes: activity.intervalMinutes,
        };
      }),
    [activities],
  );

  const addActivity = async (index: number, intervalMinutes: number) => {
    try {
      info(`Adding activity ${index}`);

      // If already exists, cancel previous notifications
      const existing = activities.find((x) => x.index === index);

      if (existing) {
        await cancelActivityNotifications(existing.notificationIds);
      }

      const ids = await scheduleActivityNotifications(index, intervalMinutes);

      setActivities((prev) => [
        ...prev.filter((x) => x.index !== index),
        {
          index,
          intervalMinutes,
          notificationIds: ids,
        },
      ]);

      info(`Scheduled ${ids.length} notifications`);
    } catch (error) {
      console.error("addActivity failed", error);
    }
  };

  const removeActivity = async (index: number) => {
    try {
      const activity = activities.find((x) => x.index === index);

      if (!activity) {
        return;
      }

      await cancelActivityNotifications(activity.notificationIds);

      setActivities((prev) => prev.filter((x) => x.index !== index));

      info(`Removed activity ${index}`);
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
