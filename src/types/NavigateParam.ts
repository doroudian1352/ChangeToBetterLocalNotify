export type RootStackParamList = {
  FirstPage: undefined;
  Login: undefined;
  Home: undefined;
  SkillBoxList: undefined;
  SkillBoxDetail: { skillId: number };
  UsefulActivities: undefined;
  Mindset: undefined;
  Videos: undefined;
  Media: undefined;
  Calendar: undefined;
  NotificationScreen: undefined;
  Writing:
    | undefined
    | {
        step?: any;
        guideCategory?: string;
        skillDetailId?: number;
      };
};
