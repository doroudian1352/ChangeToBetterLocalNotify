import { GuidesModel } from "../types";
import { API_ROUTES } from "../routes/ApiRoute";

export const NexRecommends = async (
  currentPriority: number,
  hasChallenge: boolean,
  category: string
): Promise<GuidesModel[]> => {
  try {
    console.log("NexRecommends");
    console.log("category", category);
    console.log(API_ROUTES.Recommend_Guides);

    const response = await fetch(API_ROUTES.Recommend_Guides, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ currentPriority, hasChallenge, category }),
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
