export interface PersonalActivityDto {
  id?: number; // corresponds to long? in C#
  key: string;
  title: string;
  description: string;
}

export interface ScheduledActivity extends CalendarActivityDto {
  scheduledTime: string; // Time in HH:mm format
  scheduledDate?: string; // Date in YYYY-MM-DD format (optional)
}
export interface CalendarActivityDto {
  id: number; // corresponds to long? in C#
  name: string;
  description: string;
}
