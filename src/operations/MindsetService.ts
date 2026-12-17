import type { MindsetDto } from "../types/MindsModel";

import { API_ROUTES } from "../routes/ApiRoute";
import { GuidesModel, VideoData } from "../types";

export const GetMindsets = async (): Promise<MindsetDto[]> => {
  try {
    const response = await fetch(API_ROUTES.Mindset_list);
    if (!response.ok) {
      throw new Error("API request failed");
    }
    return await response.json();
  } catch (error) {
    console.warn("Failed to fetch from API, using local data:", error);
    return [];
  }
};

export const GetUsefulActivities = async (
  tag: string
): Promise<MindsetDto[]> => {
  try {
    const response = await fetch(API_ROUTES.UsefulActivity_list, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ tag }),
    });
    if (!response.ok) {
      console.log(response);
      throw new Error("API request failed");
    }
    console.log(tag);
    return await response.json();
  } catch (error) {
    console.warn("Failed to fetch from API, using local data:", error);
    return [];
  }
};

export const GetVideos = async (_tag?: string): Promise<VideoData[]> => {
  try {
    console.log(API_ROUTES.SKILL_VIDEOS());

    const response = await fetch(API_ROUTES.SKILL_VIDEOS());
    console.log("GetVideos");
    // console.log(response);
    // console.log("after Response");

    if (!response.ok) throw new Error("API request failed");
    return await response.json();
  } catch (error) {
    console.warn("Failed to fetch videos, using local data:", error);
    return [];
  }
};
export const GetTags = async (): Promise<string[]> => {
  try {
    console.log("GetTags");
    console.log(API_ROUTES.Tags_list);

    const response = await fetch(API_ROUTES.Tags_list);
    console.log(response);

    if (!response.ok) {
      throw new Error("GetTags API request failed");
    }
    console.log("After Log Tag Response");

    return await response.json();
  } catch (error) {
    console.log("GetTags");
    console.log("GetTags Failed to fetch from API, using local data:", error);
    return [];
  }
};
export const GetGuides = async (category: string): Promise<GuidesModel[]> => {
  try {
    console.log("GetGuides");
    console.log("category", category);
    console.log(API_ROUTES.WritingGuides_ByCategory);

    const response = await fetch(API_ROUTES.WritingGuides_ByCategory, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ category }),
    });
    console.log(response);

    if (!response.ok) {
      throw new Error("GetGuides API request failed");
    }
    console.log("After Log GetGuides Response");

    return await response.json();
  } catch (error) {
    console.log("GetGuides");
    console.log("GetGuides Failed to fetch from API, using local data:", error);
    return [];
  }
};
export const GetGuidesByDetailId = async (
  detail: number
): Promise<GuidesModel[]> => {
  try {
    console.log("GetGuides");
    console.log("detail", detail);
    console.log(API_ROUTES.Guides_ByDetailId);

    const response = await fetch(API_ROUTES.Guides_ByDetailId, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ detail }),
    });
    console.log(response);

    if (!response.ok) {
      throw new Error("GetGuides API request failed" + response);
    }
    console.log("After Log GetGuides Response");

    return await response.json();
  } catch (error) {
    console.log("GetGuides");
    console.log("GetGuides Failed to fetch from API, using local data:", error);
    return [];
  }
};
export const GetCategory = async (skillId: number): Promise<string> => {
  try {
    if (skillId == 1) return "Change_state";
    if (skillId == 2) return "Missed_Dear";
    if (skillId == 3) return "Financial_problem";
    return "";
  } catch (error) {
    console.log("GetGuides");
    console.log("GetGuides Failed to fetch from API, using local data:", error);
    return "";
  }
};
