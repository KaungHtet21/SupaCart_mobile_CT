import { USER_SESSION } from "@/constants/CONFIG_KEYS";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSelector } from "react-redux";

export const storeUserSession = async (userSession) => {
  try {
    await AsyncStorage.setItem(USER_SESSION, JSON.stringify(userSession));
    console.log("User session saved to AsyncStorage");
    return userSession;
  } catch (error) {
    console.log("Error saving user session to AsyncStorage:", error);
  }
};

export const useToken = () => {
  const userSelect = useSelector((state: any) => state?.user);
  const isAuthenticated = userSelect?.token;
  return {
    userSession: userSelect,
    user: userSelect?.user,
    userId: userSelect?.user?._id,
    isAuthenticated,
  };
};

export const removeUserSession = async () => {
  try {
    await AsyncStorage.removeItem(USER_SESSION);
    // apolloClient().resetStore() // Clear the cache
    console.log("User session removed from encrypted storage");
  } catch (error) {
    console.log("Error removing user session from encrypted storage:", error);
  }
};
