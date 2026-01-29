import type {
  SkillBoxDetailObject,
  Experience,
  LabelData,
  VideoData,
} from "../types";
import { skillBoxes as localSkillBoxes } from "../data/data";
import { labelLists as localLabelLists } from "../data/labelList";
import { API_ROUTES } from "../routes/ApiRoute";
import { getDecodedToken, getToken } from "./authService";

export const getSkillBoxes = async (): Promise<SkillBoxDetailObject[]> => {
  try {
    const response = await fetch(API_ROUTES.SKILL_BOXES);
    if (!response.ok) {
      throw new Error("API request failed");
    }
    return await response.json();
  } catch (error) {
    console.warn("Failed to fetch from API, using local data:", error);
    return localSkillBoxes;
  }
};
export const getSkillBoxeِDetails = async (
  skillId: number
): Promise<SkillBoxDetailObject[]> => {
  try {
    const response = await fetch(API_ROUTES.SKILL_BOX_DETAILS(skillId));
    if (!response.ok) {
      throw new Error("API request failed");
    }
    const data = await response.json();
    console.log(data);
    return data;
  } catch (error) {
    console.warn("Failed to fetch from API, using local data:", error);
    return localSkillBoxes; //.filter((box) => box.id === skillId);
  }
};
export const getSkillBoxVideos = async (
  skillId: number
): Promise<VideoData[]> => {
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
export const getLabelLists = async (detailId: number): Promise<LabelData[]> => {
  try {
    const response = localLabelLists.filter(
      (label) => label.detailId === detailId
    );
    return response;
  } catch (error) {
    console.warn("Failed to fetch label lists, using local data:", error);
    return localLabelLists;
  }
};
export const addExperience = async (
  message: string,
  typeid: number,
  stepDetailId: number,
  tagId: number
): Promise<any> => {
  console.log("tagId", tagId);
  const token = await getToken();
  //const decodedToken = await getDecodedToken();
  // console.log("decodedToken", decodedToken);
  console.log(
    "addExperience",
    JSON.stringify({
      message,
      typeid,
      stepDetailId,
      tagId,
      userId: 0,
    })
  );
  const response = await fetch(API_ROUTES.ADD_EXPERIENCE, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token && {
        Authorization: `Bearer ${token}`,
      }),
    },
    body: JSON.stringify({
      message,
      typeid,
      stepDetailId,
      tagId,
      userId: 0,
    }),
  });
  if (!response.ok) {
    throw new Error("Failed to add experience");
  }
  return response.json();
};

export const getExperiences = async (): Promise<Experience[]> => {
  try {
    const token = await getToken();
    console.log("getExperiences", token);
    const response = await fetch(API_ROUTES.List_EXPERIENCE, {
      headers: {
        "Content-Type": "application/json",
        ...(token && {
          Authorization: `Bearer ${token}`,
        }),
      },
    });
    if (!response.ok) {
      throw new Error("Failed to fetch experiences");
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching experiences:", error);
    throw error;
  }
};
