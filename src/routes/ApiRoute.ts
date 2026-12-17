const BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL || "https://service.datafind.ir"
).replace(/\/$/, "");
//const BASE_URL = "http://10.41.16.196:2020";
//const BASE_URL = "http://192.168.1.2:2020";
//dotnet EndPoint.WebApi.dll --url http://10.41.16.196:2020
export const API_ROUTES = {
  WELLBEING_OPTIONS: `${BASE_URL}/Wellbeing/Options`,
  WRITING_GUIDES: `${BASE_URL}/Home/WritingGuides`,
  EXPERIENCE: (id: number) => `${BASE_URL}/Home/Exprience/${id}`,
  SKILL_BOXES: `${BASE_URL}/Step/MainList`,
  SKILL_VIDEOS: () => `${BASE_URL}/Home/UsefulData/`,
  SKILL_BOX_DETAILS: (skillId: number) =>
    `${BASE_URL}/Step/DetailsList/${skillId}`,
  ADD_EXPERIENCE: `${BASE_URL}/Home/Exprience`,
  List_EXPERIENCE: `${BASE_URL}/Home/ExprienceList`,
  Remove_EXPERIENCE: (id: number) => `${BASE_URL}/Home/Exprience/${id}`,
  Auth_Login: `${BASE_URL}/Authentication/signin`,
  Mindset_list: `${BASE_URL}/Home/Mindset`,
  UsefulActivity_list: `${BASE_URL}/Home/UsefulDataByTag`,
  Tags_list: `${BASE_URL}/Home/TagList`,
  WritingGuides_ByCategory: `${BASE_URL}/Home/WritingGuidesWithTag`,
  Guides_ByDetailId: `${BASE_URL}/Home/GuidesByDetailId`,
  Recommend_Guides: `${BASE_URL}/Recommend/GetNext`,
  SimpleActivities: `${BASE_URL}/Home/SimpleActivities`,
  CalendarActivity: `${BASE_URL}/Calendar/CalendarActivity`,
  AddCalendarNotify: `${BASE_URL}/Calendar/UpdateNotification`,
  UserCalendar: `${BASE_URL}/Calendar/UserCalendar`,
  UserCalendarActivities: `${BASE_URL}/Calendar/UserActivities`,
  SaveCalendarAct: `${BASE_URL}/Calendar/Calendar`,
} as const;
