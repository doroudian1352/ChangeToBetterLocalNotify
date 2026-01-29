export interface Step {
  title: string;
  videoTitle: string;
  videoUrl: string;
}
export interface VideoData {
  title: string;
  videoTitle: string;
  videoUrl: string;
  description?: string;
  shortDescription?: string;
  dataImageUrl?: string;
}

export interface Experience {
  id: number;
  message: string;
  shortMessage: string;
  exprienceTypeId: number;
  exprienceTypeTitle: string;
}
export interface GuidesModel {
  guide: string;
  priority: number;
  tag: string;
  tagId: number;
}
export interface Example {
  title: string;
  description: string;
  videoTitle: string;
  videoUrl: string;
}

export interface SkillBoxDetailObject {
  id: number;
  title: string;
  description: string;
  image?: string;
  type: "steps" | "examples" | "mindset" | "goal";
  content: Step[] | Example[];
  keyConcepts: string[];
}

export interface LoginResponse {
  isSuccess: boolean;
  message?: string;
  data?: {
    userId: string;
    name: string;
    email: string;
  };
}
export interface LabelData {
  stepId: number;
  detailId: number;
  description: string;
  type: "writing" | "cherish" | "dolike";
  image?: string;
}
