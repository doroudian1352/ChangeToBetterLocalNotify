import { PersonalActivityDto } from "src/types/CalendarModel";
import { getToken } from "../operations/authService";
import { API_ROUTES } from "../routes/ApiRoute";
import type { ScheduledActivity } from "../types/CalendarModel";
import { ScheduleDailyActivityNotification } from "../operations/notificationService";
import type { SelectedDisplayActivity } from "./manageNotification";

export const GetConstActivities = async (): Promise<PersonalActivityDto[]> => {
  return [
    { id: 1, key: "reading", name: "مطالعه", description: "خواندن یک کتاب" },
    {
      id: 2,
      key: "writing",
      name: "نوشتن",
      description: "نوشتن یک پست وبلاگ",
    },
    {
      id: 3,
      key: "meditation",
      name: "مدیتیشن",
      description: "۱۰ دقیقه مدیتیشن کردن",
    },
    {
      id: 4,
      key: "exercise",
      name: "ورزش",
      description: "۳۰ دقیقه پیاده‌روی",
    },
    {
      id: 5,
      key: "socializing",
      name: "ارتباط اجتماعی",
      description: "ملاقات با یک دوست برای قهوه",
    },
    { id: 6, key: "gaming", name: "بازی", description: "۱ ساعت بازی ویدیویی" },
    {
      id: 7,
      key: "cooking",
      name: "آشپزی",
      description: "پختن یک دستور غذای جدید",
    },
    {
      id: 8,
      key: "learning",
      name: "یادگیری",
      description: "یادگیری یک مهارت جدید",
    },
    { id: 9, key: "cleaning", name: "نظافت", description: "تمیز کردن خانه" },
    {
      id: 10,
      key: "gardening",
      name: "باغبانی",
      description: "کاشتن یک گیاه جدید",
    },

    /*{ id: 1, title: "Reading", description: "Read a book" },
    { id: 2, title: "Writing", description: "Write a blog post" },
    { id: 3, title: "Meditation", description: "Meditate for 10 minutes" },
    { id: 4, title: "Exercise", description: "Go for a 30-minute walk" },
    { id: 5, title: "Socializing", description: "Meet a friend for coffee" },
    { id: 6, title: "Gaming", description: "Play a video game for 1 hour" },
    { id: 7, title: "Cooking", description: "Cook a new recipe" },
    { id: 8, title: "Learning", description: "Learn a new skill" },
    { id: 9, title: "Cleaning", description: "Clean your home" },
    { id: 10, title: "Gardening", description: "Plant a new plant" },*/
  ];
};

export const GetActivities = async (): Promise<PersonalActivityDto[]> => {
  try {
    const token = await getToken();
    console.log("GetActivities (PersonalActivityDto) ", token);
    const response = await fetch(API_ROUTES.SimpleActivities, {
      headers: {
        "Content-Type": "application/json",
        ...(token && {
          Authorization: `Bearer ${token}`,
        }),
      },
    });
    if (!response.ok) {
      throw new Error("Failed to fetch activities");
    }
    const data = await response.json();
    // Map API response into PersonalActivityDto shape
    return (data as any[]).map((item) => ({
      id: item.id,
      key: item.key ?? item.name,
      name: item.name,
      description: item.description,
    }));
  } catch (error) {
    console.error("Error fetching activities:", error);
    throw error;
  }
};

export const SaveCalendarAct = async (
  times: string,
  notificationIds: string,
  activityId: number,
): Promise<any> => {
  const token = await getToken();
  //const decodedToken = await getDecodedToken();
  // console.log("decodedToken", decodedToken);
  console.log(
    "SelectCalendarAct",
    JSON.stringify({
      times,
      activityId,
    }),
  );
  var scTime = times;
  var notificationId = notificationIds;
  const response = await fetch(API_ROUTES.SaveCalendarAct, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token && {
        Authorization: `Bearer ${token}`,
      }),
    },
    body: JSON.stringify({
      scTime,
      activityId,
      notificationId,
    }),
  });
  if (!response.ok) {
    throw new Error("Failed to add SelectCalendarAct");
  }
  return response.json();
};

export const RegisterCalendarAct = async (
  time: string,
  alias: string,
  activityId: number,
): Promise<any> => {
  const token = await getToken();
  //const decodedToken = await getDecodedToken();
  // console.log("decodedToken", decodedToken);
  console.log(
    "RegisterCalendarAct",
    JSON.stringify({
      time,
      activityId,
    }),
  );
  const [hourStr, minuteStr] = time.split(":");
  const hour = parseInt(hourStr, 10);
  const minute = parseInt(minuteStr, 10);
  const notificationId = await ScheduleDailyActivityNotification(
    alias,
    hour,
    minute,
    activityId,
  );
  const response = await fetch(API_ROUTES.SaveCalendarAct, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token && {
        Authorization: `Bearer ${token}`,
      }),
    },
    body: JSON.stringify({
      time,
      activityId,
      notificationId,
    }),
  });
  if (!response.ok) {
    throw new Error("Failed to fetch user calendars");
  }
  return response.json();
};

export const GetUserCalendars = async (): Promise<SelectedDisplayActivity[]> => {
  const token = await getToken();

  console.log("GetUserCalendars");

  const response = await fetch(API_ROUTES.UserCalendarActivities, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token && {
        Authorization: `Bearer ${token}`,
      }),
    },
  });
  if (!response.ok) {
    throw new Error("Failed to add RegisterCalendarAct");
  }
  return response.json();
};
export const UserActivities = async (): Promise<ScheduledActivity[]> => {
  try {
    console.log("UserCalendar");
    const token = await getToken();
    const response = await fetch(API_ROUTES.UserCalendar, {
      headers: {
        "Content-Type": "application/json",
        ...(token && {
          Authorization: `Bearer ${token}`,
        }),
      },
    });
    if (!response.ok) {
      throw new Error("API request failed");
    }
    const data = await response.json();
    // Map API response into ScheduledActivity shape
    return (data as any[]).map((item) => ({
      id: item.id ?? item.activityId,
      activityId: item.activityId ?? item.id,
      activityName: item.activityName ?? item.name,
      activitydescription: item.activitydescription ?? item.description,
      scTime: item.scTime ?? item.scheduledTime ?? "",
      scDate: item.scDate ?? item.scheduledDate,
    }));
  } catch (error) {
    console.warn("Failed to fetch user activities:", error);
    return [];
  }
};
