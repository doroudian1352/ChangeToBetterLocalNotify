import { SkillBoxDetailObject } from "../types";

//import { skillBoxes } from "./data/data";

export const skillBoxes: SkillBoxDetailObject[] = [
  {
    id: 1,
    title: "Change your mood when you depressed",
    description:
      "Learn effective techniques to manage and improve your mood during depression",
    type: "steps" as const,
    content: [
      {
        title: "Step 1: Acknowledge Your Feelings",
        videoTitle: "Understanding Depression",
        videoUrl: "https://example.com/video1",
      },
      {
        title: "Step 2: Practice Mindfulness",
        videoTitle: "Mindfulness Techniques",
        videoUrl: "https://example.com/video2",
      },
      {
        title: "Step 3: Take Action",
        videoTitle: "Action Steps for Recovery",
        videoUrl: "https://example.com/video3",
      },
    ],
    keyConcepts: ["Emotional Awareness", "Mindfulness", "Positive Action"],
  },
  {
    id: 2,
    title: "Manage your status when have financial problem",
    description:
      "Practical steps to handle financial stress and improve your situation",
    type: "steps" as const,
    content: [
      {
        title: "Step 1: Assess Your Situation",
        videoTitle: "Financial Assessment Guide",
        videoUrl: "https://example.com/video4",
      },
      {
        title: "Step 2: Create a Budget",
        videoTitle: "Budgeting Basics",
        videoUrl: "https://example.com/video5",
      },
      {
        title: "Step 3: Develop a Plan",
        videoTitle: "Financial Planning Strategies",
        videoUrl: "https://example.com/video6",
      },
    ],
    keyConcepts: ["Financial Assessment", "Budgeting", "Planning"],
  },
  {
    id: 3,
    title: "Manage your status when miss dear",
    description: "Coping strategies for dealing with the loss of loved ones",
    type: "steps" as const,
    content: [
      {
        title: "Step 1: Express Your Feelings",
        videoTitle: "Coping with Loss",
        videoUrl: "https://example.com/video7",
      },
      {
        title: "Step 2: Connect with Others",
        videoTitle: "Building Support Networks",
        videoUrl: "https://example.com/video8",
      },
      {
        title: "Step 3: Create New Memories",
        videoTitle: "Moving Forward",
        videoUrl: "https://example.com/video9",
      },
    ],
    keyConcepts: ["Emotional Expression", "Social Support", "Healing"],
  },
  {
    id: 4,
    title: "Mindset",
    description: "Develop a positive and growth-oriented mindset",
    type: "examples" as const,
    content: [
      {
        title: "Growth Mindset",
        description:
          "Learn how to develop a growth mindset and embrace challenges as opportunities for learning.",
        videoTitle: "Developing Growth Mindset",
        videoUrl: "https://example.com/video10",
      },
      {
        title: "Positive Thinking",
        description:
          "Techniques for maintaining a positive outlook and overcoming negative thought patterns.",
        videoTitle: "Positive Thinking Strategies",
        videoUrl: "https://example.com/video11",
      },
    ],
    keyConcepts: ["Growth Mindset", "Positive Thinking", "Resilience"],
  },
  {
    id: 5,
    title: "Flow",
    description:
      "Master the art of achieving flow state in your daily activities",
    type: "examples" as const,
    content: [
      {
        title: "Finding Your Flow State",
        description:
          "Learn how to enter and maintain a state of flow for optimal performance and creativity.",
        videoTitle: "Flow State Mastery",
        videoUrl: "https://example.com/video12",
      },
      {
        title: "Flow in Daily Life",
        description:
          "Practical techniques for incorporating flow into your everyday activities.",
        videoTitle: "Daily Flow Practices",
        videoUrl: "https://example.com/video13",
      },
    ],
    keyConcepts: ["Flow State", "Focus", "Productivity"],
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
