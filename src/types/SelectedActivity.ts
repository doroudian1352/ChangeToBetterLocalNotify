/*export type SelectedActivity = {
  id: number;
  intervalMinutes: number;
  notificationIds: string[];
};*/
export type SelectedActivity = {
  id: number;
  // intervalMinutes: number;
  remindTimes: string[];
  notificationIds: string[];
};
export type SelectedCActivity = {
  id: number;
  remindTimes: string[];
};
