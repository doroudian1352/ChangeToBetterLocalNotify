import { createNavigationContainerRef, StackActions } from '@react-navigation/native';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import type { RootStackParamList } from '../types/NavigateParam';
import { destination, parseTarget, type Target } from './model';
import { ownerId } from './reminders';
export const navigationRef = createNavigationContainerRef<RootStackParamList>();
const pendingKey = 'wellbeing-pending-destination';
let flushing = false;
export function openTarget(target: Target) {
    if (!navigationRef.isReady())
        return;
    const route = destination(target);
    // Push preserves any unsaved writing already open underneath this destination.
    navigationRef.dispatch(StackActions.push(route.name, route.params));
}
export async function flushPendingDestination() {
    if (flushing || !navigationRef.isReady())
        return;
    const screen = navigationRef.getCurrentRoute()?.name;
    if (!screen || screen === 'Login' || screen === 'FirstPage')
        return;
    flushing = true;
    try {
        const raw = await AsyncStorage.getItem(pendingKey);
        if (!raw)
            return;
        const pending = JSON.parse(raw);
        const target = parseTarget(pending.target);
        if (!target) {
            await AsyncStorage.removeItem(pendingKey);
            return;
        }
        let owner: string;
        try {
            owner = await ownerId();
        }
        catch {
            navigationRef.navigate('Login');
            return;
        }
        await AsyncStorage.removeItem(pendingKey);
        if (pending.owner && pending.owner !== owner) {
            Alert.alert('Different account', 'This reminder belongs to another account. Sign in with that account to open its writing.');
            return;
        }
        openTarget(target);
    }
    catch {
        Alert.alert('Unable to open reminder', 'Open your reminders and try again.');
    }
    finally {
        flushing = false;
    }
}
export function listenForReminderTaps() {
    let active = true;
    const handled = new Set<string>();
    const handle = async (response: Notifications.NotificationResponse | null) => {
        if (!active || !response || response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER)
            return;
        const id = response.notification.request.identifier + ':' + response.notification.date;
        if (handled.has(id))
            return;
        handled.add(id);
        const data = response.notification.request.content.data;
        const target = parseTarget(data);
        if (!target)
            return;
        await AsyncStorage.setItem(pendingKey, JSON.stringify({ target, owner: data.ownerId }));
        await Notifications.clearLastNotificationResponseAsync();
        await flushPendingDestination();
    };
    const safeHandle = (r: Notifications.NotificationResponse | null) => { void handle(r).catch(() => Alert.alert('Unable to open reminder', 'Please open the Reminders section.')); };
    const subscription = Notifications.addNotificationResponseReceivedListener(safeHandle);
    void Notifications.getLastNotificationResponseAsync().then(safeHandle).catch(() => { });
    return () => { active = false; subscription.remove(); };
}
