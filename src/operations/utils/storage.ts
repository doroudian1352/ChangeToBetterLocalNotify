// utils/storage.ts

export const saveUserProfile = async (profile: any) => {
  localStorage.setItem("userProfile", JSON.stringify(profile));
};

export const getUserProfile = async () => {
  const profile = localStorage.getItem("userProfile");
  return profile ? JSON.parse(profile) : null;
};

export const clearUserProfile = async () => {
  localStorage.removeItem("userProfile");
};
