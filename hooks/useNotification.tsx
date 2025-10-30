import { useNavigation } from '@react-navigation/native';
import { useEffect } from 'react';
import { OneSignal } from 'react-native-onesignal';
import { useRouter } from 'expo-router';

export const useNotification = () => {
    const router = useRouter();

    useEffect(() => {
        OneSignal.initialize('3e18ff77-319f-420a-8b85-22e1023c2a97');
        OneSignal.Debug.setLogLevel(6);

        OneSignal.Notifications.requestPermission(false).then((response) => {
            console.log('Push Notification Permission Granted:', response);
        });
        // Add notification event listeners
        const onNotificationOpened = (event) => {
            // const { additionalData } = event.notification;
            // const { screen, routeParamId, type } = additionalData || {};
            // const itemId = additionalData?.itemId;
            // if (screen && routeParamId) {
            //     if (type === 'chat' && !itemId) {
            //         console.log('Chat not found!');
            //     } else {
            //         navigation.navigate(screen, {
            //             [routeParamId]: itemId,
            //         });
            //     }
            // } else {
            //     console.error(
            //         'Missing screen or routeParamId in additionalData'
            //     );
            // }
        };
        const onNotificationReceived = (event) => {
            // Get the notification details
            const notification = event.getNotification();
            console.log('Foreground Notification Data:', notification);
            // Don't prevent default - allow notification to display
            return false; // Return false to allow the notification to be displayed
        };
        OneSignal.Notifications.addEventListener('click', onNotificationOpened);

        OneSignal.Notifications.addEventListener(
            'foregroundWillDisplay',
            onNotificationReceived
        );
        return () => {
            OneSignal.Notifications.removeEventListener(
                'foregroundWillDisplay',
                onNotificationReceived
            );
            OneSignal.Notifications.removeEventListener(
                'click',
                onNotificationOpened
            );
        };
    }, []);
};
