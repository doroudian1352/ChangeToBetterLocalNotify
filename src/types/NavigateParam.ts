import type { Context, NeedCode, Target } from '../wellbeing/model';
export type RootStackParamList = {
  FirstPage: undefined; Login: undefined; Home: undefined; SkillBoxList: undefined;
  SkillBoxDetail: { skillId: number }; UsefulActivities: undefined; Mindset: undefined; Videos: undefined;
  Media: { helpNeed?: NeedCode; helpNeedId?: number | null; videoId?: number } | undefined;
  Calendar: undefined;
  NotificationScreen: { target?: Target; title?: string } | undefined;
  Suggestion: { need?: NeedCode };
  ActivityDetail: { activityId: number; helpNeedId?: number | null };
  Writing: (Context & { experienceId?: number; prompt?: string; step?: { title?: string }; guideCategory?: string; skillDetailId?: number }) | undefined;
};
