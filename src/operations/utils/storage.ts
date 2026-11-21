import AsyncStorage from "@react-native-async-storage/async-storage";

const USER_PROFILE_KEY = "user_profile";

export const saveUserProfile = async (profile: unknown) => {
  await AsyncStorage.setItem(USER_PROFILE_KEY, JSON.stringify(profile));
};

export const getUserProfile = async <T = unknown>(): Promise<T | null> => {
  const profile = await AsyncStorage.getItem(USER_PROFILE_KEY);
  if (!profile) return null;

  try {
    return JSON.parse(profile) as T;
  } catch {
    await AsyncStorage.removeItem(USER_PROFILE_KEY);
    return null;
  }
};

export const clearUserProfile = async () => {
  await AsyncStorage.removeItem(USER_PROFILE_KEY);
};
