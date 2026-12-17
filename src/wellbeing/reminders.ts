import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { jwtDecode } from 'jwt-decode';
import { Platform } from 'react-native';
import { getToken } from '../operations/authService';
import { requestNotificationPermissions } from '../NotifyService/setup';
import { api } from './api';
import { isTime, parseTarget, type Target } from './model';
export async function ownerId(): Promise<string> {
    const token = await getToken();
    if (!token)
        throw new Error('Please sign in again.');
    const claims = jwtDecode<Record<string, unknown>>(token);
    if (typeof claims.exp === 'number' && claims.exp * 1000 <= Date.now())
        throw new Error('Please sign in again.');
    const id = claims['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] ?? claims.nameid ?? claims.userid ?? claims.sub;
    if (id == null)
        throw new Error('Please sign in again.');
    return String(id);
}
// Persist device ownership: a server notification ID may belong to another device.
const deviceKey = (owner: string) => `wellbeing-reminders:${owner}`;
async function deviceIds(owner: string): Promise<string[]> { return JSON.parse(await AsyncStorage.getItem(deviceKey(owner)) ?? '[]'); }
export async function localReminderIds() {
    if (Platform.OS === 'web')
        return new Set<string>();
    const pending = await Notifications.getAllScheduledNotificationsAsync();
    return new Set(pending.map(n => n.identifier));
}
export async function createReminder(target: Target, title: string, time: string) {
    if (!isTime(time) || !parseTarget(target))
        throw new Error('Choose a destination and enter a time such as 09:30.');
    if (Platform.OS === 'web')
        throw new Error('Open the mobile app to schedule a device reminder.');
    const owner = await ownerId();
    if (!await requestNotificationPermissions())
        throw new Error('Notifications are off. Enable them in your device settings to set a reminder.');
    const [hour, minute] = time.split(':').map(Number);
    const notificationId = await Notifications.scheduleNotificationAsync({ content: {
            title: 'A moment for you', body: title, sound: true, data: { ...target, ownerId: owner, wellbeing: true },
        }, trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: 'hourly-happiness' } });
    try {
        const registered = await Notifications.getAllScheduledNotificationsAsync();
        if (!registered.some(notification => notification.identifier === notificationId))
            throw new Error('Your phone could not register the alert. Please try setting the reminder again.');
        // Record locally before the API write so failed persistence never leaves an untracked notification.
        await AsyncStorage.setItem(deviceKey(owner), JSON.stringify([...await deviceIds(owner), notificationId]));
        return await api.addReminder(target, time, notificationId);
    }
    catch (error) {
        await Notifications.cancelScheduledNotificationAsync(notificationId);
        await AsyncStorage.setItem(deviceKey(owner), JSON.stringify((await deviceIds(owner)).filter(id => id !== notificationId)));
        throw error;
    }
}
export async function disableReminder(calendarId: number, notificationId: string) {
    const owner = await ownerId();
    const ids = await deviceIds(owner);
    if (!(await localReminderIds()).has(notificationId))
        throw new Error('This reminder was scheduled on another device. Turn it off on that device.');
    // Cancel first: never report success while a local notification remains scheduled.
    await Notifications.cancelScheduledNotificationAsync(notificationId);
    await api.notification(calendarId, '');
    await AsyncStorage.setItem(deviceKey(owner), JSON.stringify(ids.filter(id => id !== notificationId)));
}
