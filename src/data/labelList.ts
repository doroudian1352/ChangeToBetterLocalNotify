//import AsyncStorage from "@react-native-async-storage/async-storage";
import { LabelData } from "../types";
import { imageMap } from "./imageMap";

//import { skillBoxes } from "./data/data";
const labelDescription_m = `
🖊️ Write your thoughts and emotions on paper:
Can provide a sense of release and allow you to express yourself freely.

💭 Remembering the good times:
Allows you to feel the positive influence someone has had on your life.

💌 Write a heartfelt letter to the person you miss:
Sharing how much they mean to you and how their absence has affected you.

⚠️ Attention:
Use time between 10–15 minutes
`.trim();
const labelDescription_d = `
🧠 Writing about your status:
Can bring your thoughts and feelings to the surface. Many people are surprised by what they write.
You may discover you're worried about something you didn’t realize was upsetting until you wrote it down.

⏳ It's OK to write about things that aren't positive:
But put a limit on it. Don't write for more than 20 minutes.

👁️ Try writing from a third-person perspective:
This can reveal alternative interpretations and reduce emotional intensity.
`.trim();
const labelDescription_ad = `
🎨 Spend time on activities you enjoy or used to enjoy:
Such as art, reading, or gardening.

📝 List three simple tasks or goals for the week:
For example, cleaning a room, cooking a new meal.

🤝 Meet up with supportive people.

🌿 Take mindful walks outdoors to reduce stress.
🧘 Practice deep breathing for 5 minutes.
🧘‍♀️ Follow a calming guided meditation or light yoga routine.
`.trim();

const cherishDescription = `
🌟 Write a brief sentence that illustrates how they remain with you in spirit,
guiding you each day.
`.trim();
const activity_m = `
🌈 Write a positive affirmation about life or your journey ahead.

💬 Example:
“Life is full of moments to cherish, and I have the strength to create new ones.”
`.trim();

const labelDescription_f = `
💰 Describe your current financial situation honestly:
What happened? How do you feel about it?

📚 What lessons have you learned from this experience?
How can these lessons help you in the future?

🧠 Write down a limiting belief you have about money or yourself.
Then rewrite it into a positive, empowering statement.
`.trim();
const labelDescription_af = `
🎓 Watch free financial literacy videos or take online courses on budgeting,
investing, and debt management.

📊 Create a mock budget and adjust it weekly
to see how planning can ease financial stress.

💼 Take free online courses related to your target industry and required skills.

🧘 Take time for yourself:
Meditate, learn stress management techniques, and listen to positive, uplifting music.
`.trim();

export const labelLists: LabelData[] = [
  {
    stepId: 1,
    detailId: 1,
    description: labelDescription_d,
    type: "writing",
    image: imageMap["Writing"],
  },
  {
    stepId: 1,
    detailId: 2,
    description: labelDescription_ad,
    type: "dolike",
    image: imageMap["WatchYourMind.jpg"],
  },
  {
    stepId: 2,
    detailId: 3,
    description: labelDescription_m,
    type: "writing",
    image: imageMap["Writing"],
  },
  {
    stepId: 2,
    detailId: 4,
    description: cherishDescription,
    type: "cherish",
    image: imageMap["Cherish"],
  },
  {
    stepId: 2,
    detailId: 5,
    description: activity_m,
    type: "dolike",
    image: imageMap["Dolike"],
  },
  {
    stepId: 3,
    detailId: 6,
    description: labelDescription_f,
    type: "writing",
    image: imageMap["Writing"],
  },
  {
    stepId: 3,
    detailId: 7,
    description: labelDescription_af,
    type: "dolike",
    image: imageMap["Dolike"],
  },
];
/*
export const getSkillBoxes = async (): Promise<SkillBox[]> => {
  try {
    return await getSkillBoxesFromOperation();
  } catch (error) {
    console.error(
      "Error fetching skill boxes:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return skillBoxes;
  }
};*/
