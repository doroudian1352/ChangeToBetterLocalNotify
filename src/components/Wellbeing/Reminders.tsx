import { useCallback, useEffect, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../types/NavigateParam';
import { api } from '../../wellbeing/api';
import { createReminder, disableReminder, localReminderIds } from '../../wellbeing/reminders';
import { isTime, parseTarget, type Activity, type Reminder, type Target } from '../../wellbeing/model';
import { openTarget } from '../../wellbeing/navigation';
import { Button, Card, ErrorNotice, Loading, Page, s } from './UI';
export default function Reminders({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'NotificationScreen'>) {
    const [target, setTarget] = useState<Target | undefined>(route.params?.target);
    const [title, setTitle] = useState(route.params?.title ?? 'A moment to write');
    const [time, setTime] = useState('09:00');
    const [rows, setRows] = useState<Reminder[]>([]);
    const [activities, setActivities] = useState<Activity[]>([]);
    const [ownIds, setOwnIds] = useState<Set<string>>(new Set());
    const [showActivities, setShowActivities] = useState(false);
    const [busy, setBusy] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    useEffect(() => { setTarget(route.params?.target); setTitle(route.params?.title ?? 'A moment to write'); setSuccess(false); }, [route.params]);
    const load = useCallback(async () => { setLoading(true); setError(null); try {
        const [r, ids] = await Promise.all([api.reminders(), localReminderIds()]);
        setRows(r);
        setOwnIds(ids);
    }
    catch (e) {
        setError((e as Error).message);
    }
    finally {
        setLoading(false);
    } }, []);
    useFocusEffect(useCallback(() => { void load(); }, [load]));
    const add = async () => {
        if (!target || busy)
            return;
        setBusy(true);
        setError(null);
        setSuccess(false);
        try {
            await createReminder(target, title, time);
            setSuccess(true);
            setTarget(undefined);
            await load();
        }
        catch (e) {
            setError((e as Error).message);
        }
        finally {
            setBusy(false);
        }
    };
    const off = async (row: Reminder) => { setBusy(true); setError(null); try {
        await disableReminder(row.calendarId, row.notificationId!);
        await load();
    }
    catch (e) {
        setError((e as Error).message);
    }
    finally {
        setBusy(false);
    } };
    const chooseActivities = async () => { setShowActivities(true); setError(null); try {
        setActivities(await api.activities());
    }
    catch (e) {
        setError((e as Error).message);
    } };
    return <Page companion="reminders" accent="violet" icon="bell-ring-outline" title="Make time for you." subtitle="A gentle nudge, at the right moment.">
    <ErrorNotice error={error} retry={() => void load()}/>{success && <Text accessibilityLiveRegion="polite" style={s.text}>Your daily reminder is set on this phone.</Text>}
    {target ? <Card><Text style={s.heading}>{title}</Text><Text style={s.text}>Every day at (24-hour time)</Text>
      <TextInput accessibilityLabel="Reminder time in HH:mm format" style={s.input} value={time} onChangeText={setTime} placeholder="09:30" maxLength={5} autoCorrect={false}/>
      {!isTime(time) && <Text style={s.error}>Use HH:mm, for example 09:30 or 20:00.</Text>}
      <Button label={busy ? 'Setting reminder…' : 'Set daily reminder'} disabled={busy || !isTime(time)} onPress={() => void add()}/>
      <Button secondary label="Cancel" disabled={busy} onPress={() => setTarget(undefined)}/>
    </Card> : <Card><Text style={s.heading}>Add a reminder</Text><View style={s.row}>
      <Button secondary icon="pencil-outline" label="Writing" onPress={() => { setTarget({ actionType: 'StartWriting' }); setTitle('A moment to write'); setSuccess(false); }}/>
      <Button secondary icon="play-circle-outline" label="Video" onPress={() => navigation.navigate('Media')}/>
      <Button secondary icon="walk" label="Activity" onPress={() => void chooseActivities()}/>
    </View>{showActivities && <>{activities.length === 0 && <Text style={s.muted}>No activities to show yet.</Text>}{activities.map(a => <Button key={a.id} secondary label={a.name} onPress={() => { setTarget({ actionType: 'Activity', activityId: a.id }); setTitle(a.name); setShowActivities(false); setSuccess(false); }}/>)}</>}</Card>}
    <Text style={s.heading}>Saved reminders</Text>{loading && <Loading />}
    {!loading && !rows.length && !error && <Text style={s.text}>No reminders yet. Start with one that feels helpful.</Text>}
    {rows.map(row => {
            const destinationTarget = parseTarget(row);
            const label = row.activityTitle || ({ WatchVideo: 'Watch a video', StartWriting: 'A moment to write', ContinueWriting: 'Continue your writing', Activity: 'Your activity' }[row.actionType] ?? 'Your activity');
            return <Card key={row.calendarId}><Text style={s.heading}>{label}</Text><Text style={s.text}>{row.time} · {row.notificationId ? ownIds.has(row.notificationId) ? 'Daily on this device' : 'Scheduled on another device or an earlier app version' : 'Turned off'}</Text>
        {destinationTarget && <Button secondary label="Open" onPress={() => openTarget(destinationTarget)}/>}
        {row.notificationId && ownIds.has(row.notificationId) && <Button secondary label="Turn off" disabled={busy} onPress={() => void off(row)}/>}
      </Card>;
        })}
  </Page>;
}
