export interface PersonalActivityDto {
  id?: number; // corresponds to long? in C#
  key: string;
  name: string;
  description: string;
}

export interface ScheduledActivity extends CalendarActivityDto {
  scTime: string; // Time in HH:mm format
  scDate?: string; // Date in YYYY-MM-DD format (optional)
}
export interface CalendarActivityDto {
  id: number; // corresponds to long? in C#
  activityId: number; // corresponds to long? in C#
  activityName: string;
  activitydescription: string;
}

export interface RemindActivityDto {
  id: number; // corresponds to long? in C#
  name: string;
  description: string;
}
// ---- Types (optional but recommended) ----
export interface NotificationActivity {
  id: number;
  title: string;
  date: Date;
  notificationId?: string | null;
}
