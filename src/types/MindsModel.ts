export interface MindsetDto {
  id?: number; // corresponds to long? in C#
  title: string;
  description: string;
  shortDescription?: string; // computed in backend, can be optional
  dataImageUrl?: string | null;
  videoUrl?: string | null;
  mindSubject: number;
  mindSubjectDesc?: string; // computed in backend, can be optional
}
export interface VideoDto {
  title: string;
  videoUrl: string;
}
