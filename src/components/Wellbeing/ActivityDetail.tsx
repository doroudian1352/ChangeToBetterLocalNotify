import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../types/NavigateParam';
import type { Activity } from '../../wellbeing/model';
import { api } from '../../wellbeing/api';
import { Button, Card, ErrorNotice, Loading, Page, s } from './UI';
export default function ActivityDetail({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'ActivityDetail'>) {
    const [activity, setActivity] = useState<Activity>();
    const [error, setError] = useState<string | null>(null);
    const [retry, setRetry] = useState(0);
    useEffect(() => {
        let active = true;
        setActivity(undefined);
        setError(null);
        void api.activities().then(rows => { if (!active)
            return; const item = rows.find(a => a.id === route.params.activityId); if (!item)
            throw new Error('This activity is no longer available.'); setActivity(item); }).catch(e => { if (active)
            setError(e.message); });
        return () => { active = false; };
    }, [route.params.activityId, retry]);
    return <Page title={activity?.name ?? 'Your activity'} subtitle="Try what feels manageable today.">
    <ErrorNotice error={error} retry={() => setRetry(v => v + 1)}/>{!activity && !error && <Loading />}
    {activity && <Card><Text style={s.text}>{activity.description}</Text>
      <Button label="Write about this activity" onPress={() => navigation.navigate('Writing', { relatedActivityId: activity.id, helpNeedId: route.params.helpNeedId })}/>
      <Button secondary label="Remind me" onPress={() => navigation.navigate('NotificationScreen', { title: activity.name, target: { actionType: 'Activity', activityId: activity.id, helpNeedId: route.params.helpNeedId } })}/>
    </Card>}
  </Page>;
}
