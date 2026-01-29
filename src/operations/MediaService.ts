import type { VideoData } from "../types";
import { skillBoxes as localSkillBoxes } from "../data/data";
import { API_ROUTES } from "../routes/ApiRoute";
import { SpeakerDto } from "src/types/MediaModel";

export const GetVideos = async (skillId: number): Promise<VideoData[]> => {
  try {
    console.log(API_ROUTES.SKILL_VIDEOS());
    const response = await fetch(API_ROUTES.SKILL_VIDEOS());
    console.log(response);
    if (!response.ok) throw new Error("API request failed");
    return await response.json();
  } catch (error) {
    console.warn("Failed to fetch videos, using local data:", error);
    const skillBox = localSkillBoxes.find((box) => box.id === skillId);
    return skillBox?.content || [];
  }
};

export const GetSpeakers = async (): Promise<SpeakerDto[]> => {
  return [
    { id: 1, title: "robbines", description: "آنتونی رابینز" },
    { id: 2, title: "hardy", description: "دارن هاردی" },
    { id: 3, title: "tops", description: "افراد موفق" },
  ];
  /*try {
  
    
    console.log(API_ROUTES.SKILL_VIDEOS());
    const response = await fetch(API_ROUTES.SKILL_VIDEOS());
    console.log(response);
    if (!response.ok) throw new Error("API request failed");
    return await response.json();
  } catch (error) {
    console.warn("Failed to fetch videos, using local data:", error);
    const skillBox = localSkillBoxes.find((box) => box.id === skillId);
    return skillBox?.content || [];*/
};
