import { useDispatch } from "react-redux";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { userLogout } from "@/src/stores/Slices/usersSlice";
import { USER_SESSION } from "@/constants/CONFIG_KEYS";
import { OneSignal } from 'react-native-onesignal'


const useLogout = () => {
  const dispatch = useDispatch();
  const actionLogout = async () => {
    dispatch(userLogout());
    try {
      OneSignal.logout()
      console.log('External User ID removed successfully')
    } catch (error) {
      console.error('Failed to remove External User ID:', error)
    }
    // Popup({ title: 'You have been logged out successfully' })
    await AsyncStorage.removeItem(USER_SESSION);
  };
  return {actionLogout};
};

export default useLogout;
