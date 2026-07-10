import { RemindActivityDto } from "src/types/CalendarModel";
import { API_ROUTES } from "../routes/ApiRoute";

export const ActivityList = async (): Promise<string[]> => {
  try {
    const response = await fetch(API_ROUTES.SimpleActivities);
    if (!response.ok) {
      throw new Error("API request failed");
    }
    const data = await response.json();
    // Extract only the 'name' field from each object
    return data.map((item: { name: string }) => item.name);
  } catch (error) {
    console.warn("Failed to fetch from API, using local data:", error);
    return [];
  }
};
export const RemindActivityList = async (): Promise<RemindActivityDto[]> => {
  try {
    const response = await fetch(API_ROUTES.SimpleActivities);
    if (!response.ok) {
      throw new Error("API request failed");
    }
    const data = await response.json();
    // Extract only the 'name' field from each object
    return data;
  } catch (error) {
    console.warn("Failed to fetch from API, using local data:", error);
    return [];
  }
};
