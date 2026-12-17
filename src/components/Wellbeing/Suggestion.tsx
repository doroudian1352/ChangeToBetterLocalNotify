import { useEffect, useState } from 'react';
import { Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../types/NavigateParam';
import { api } from '../../wellbeing/api';
import { needs, type Activity } from '../../wellbeing/model';
import { Button, Card, ErrorNotice, Page, s } from './UI';
export default function Suggestion({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'Suggestion'>) {
    const need = needs.find(n => n.code === route.params.need);
    const [needId, setNeedId] = useState<number>();
    const [alternatives, setAlternatives] = useState(false);
    const [activities, setActivities] = useState<Activity[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [retry, setRetry] = useState(0);
    useEffect(() => {
        let active = true;
        setError(null);
        void Promise.all([api.options(), api.activities(need?.code)]).then(([options, rows]) => {
            if (active) {
                setNeedId(options.helpNeeds.find(n => n.code === need?.code)?.id);
                setActivities(rows);
            }
        }).catch(e => { if (active)
            setError(e.message); });
        return () => { active = false; };
    }, [need?.code, retry]);
    const prompt = need?.example ?? 'What is one thing on your mind right now? A few words are enough.';
    return <Page title={need?.title ?? 'Let’s start small'} subtitle="You can stop whenever you need to.">
    <Card><Text style={s.muted}>A simple starting point · Writing</Text><Text style={s.heading}>{prompt}</Text>
      <Button label="Start writing" onPress={() => navigation.navigate('Writing', { helpNeedId: needId, prompt })}/>
      <Button secondary label="Remind me later" onPress={() => navigation.navigate('NotificationScreen', { target: { actionType: 'StartWriting', helpNeedId: needId }, title: 'A moment to write' })}/>
    </Card><ErrorNotice error={error} retry={() => setRetry(v => v + 1)}/>
    {error && <Text style={s.muted}>You can still write freely. Related suggestions need a connection to the updated service.</Text>}
    <Button secondary label={alternatives ? 'Hide alternatives' : 'Try something else'} onPress={() => setAlternatives(v => !v)}/>
    {alternatives && <><Button label="Watch a useful video" onPress={() => navigation.navigate('Media', { helpNeed: need?.code, helpNeedId: needId })}/>
      {activities.slice(0, 3).map(activity => <Card key={activity.id}><Text style={s.heading}>{activity.name}</Text><Text style={s.text}>{activity.description}</Text><Button secondary label="Try this activity" onPress={() => navigation.navigate('ActivityDetail', { activityId: activity.id, helpNeedId: needId })}/></Card>)}
      {!activities.length && !error && <Text style={s.muted}>No related activities are available yet. Writing and videos are still here for you.</Text>}</>}
  </Page>;
}
