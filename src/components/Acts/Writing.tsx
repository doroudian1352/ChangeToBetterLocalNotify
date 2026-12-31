import { useEffect, useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { usePreventRemove } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../types/NavigateParam';
import { api } from '../../wellbeing/api';
import { optionLabels, type Context, type Entry, type Guide, type Options } from '../../wellbeing/model';
import { Button, Card, ErrorNotice, Glyph, Loading, Page, colors, s } from '../Wellbeing/UI';
export default function Writing({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'Writing'>) {
    const params = route.params;
    const [options, setOptions] = useState<Options>();
    const [context, setContext] = useState<Context>({});
    const [id, setId] = useState<number>();
    const [message, setMessage] = useState('');
    const [saved, setSaved] = useState('');
    const [savedContext, setSavedContext] = useState('{}');
    const [guides, setGuides] = useState<Guide[]>([]);
    const [index, setIndex] = useState(0);
    const [history, setHistory] = useState<Entry[] | null>(null);
    const [tab, setTab] = useState<'write' | 'history'>('write');
    const [busy, setBusy] = useState(false);
    const [loadingEntry, setLoadingEntry] = useState(false);
    const [entryReady, setEntryReady] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [guideError, setGuideError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [retry, setRetry] = useState(0);
    const [topicsOpen, setTopicsOpen] = useState(false);
    const [editorFocused, setEditorFocused] = useState(false);
    const selectedTopic = options?.writingOptions.find(option => option.id === context.writingOptionId);
    const topicLabel = context.writingOptionId == null ? 'Free writing' : selectedTopic ? optionLabels[selectedTopic.code] ?? selectedTopic.title : 'Selected topic';
    const selectTopic = (writingOptionId: number | null) => {
        setContext(c => ({ ...c, writingOptionId }));
        setTopicsOpen(false);
        setSuccess(false);
    };
    const dirty = message !== saved || (message.trim().length > 0 && JSON.stringify(context) !== savedContext);
    usePreventRemove(dirty, ({ data }) => Alert.alert('Keep your writing?', 'Your changes have not been saved.', [
        { text: 'Keep writing', style: 'cancel' }, { text: 'Discard changes', style: 'destructive', onPress: () => navigation.dispatch(data.action) },
    ]));
    useEffect(() => { let active = true; void api.options().then(v => { if (active)
        setOptions(v); }).catch(e => { if (active)
        setGuideError(e.message); }); return () => { active = false; }; }, [retry]);
    useEffect(() => {
        let active = true;
        setError(null);
        setEntryReady(false);
        setLoadingEntry(true);
        setSuccess(false);
        setTab('write');
        setTopicsOpen(false);
        const initial: Context = { helpNeedId: params?.helpNeedId, writingOptionId: params?.writingOptionId, sourceUsefulDataId: params?.sourceUsefulDataId, relatedActivityId: params?.relatedActivityId, stepDetailId: params?.skillDetailId || params?.stepDetailId || null };
        const load = async () => {
            const entry = params?.experienceId ? await api.entry(params.experienceId) : undefined;
            if (!active)
                return;
            const c: Context = entry ? { helpNeedId: entry.helpNeedId, writingOptionId: entry.writingOptionId, sourceUsefulDataId: entry.sourceUsefulDataId, relatedActivityId: entry.relatedActivityId, stepDetailId: entry.stepDetailId, tagId: entry.tagId, exprienceTypeId: entry.exprienceTypeId } : initial;
            setContext(c);
            setSavedContext(JSON.stringify(c));
            setId(entry?.id);
            setMessage(entry?.message ?? '');
            setSaved(entry?.message ?? '');
            setEntryReady(true);
        };
        void load().catch(e => { if (active)
            setError(e.message); }).finally(() => { if (active)
            setLoadingEntry(false); });
        return () => { active = false; };
    }, [params, retry]);
    useEffect(() => {
        if (!options)
            return;
        let active = true;
        setGuideError(null);
        setGuides([]);
        setIndex(0);
        const need = options.helpNeeds.find(n => n.id === context.helpNeedId)?.code;
        void api.guides(need, context.writingOptionId).then(rows => { if (active)
            setGuides(rows); }).catch(e => { if (active)
            setGuideError(e.message); });
        return () => { active = false; };
    }, [options, context.helpNeedId, context.writingOptionId]);
    const loadHistory = async () => { setTab('history'); setError(null); setHistory(null); try {
        setHistory(await api.entries());
    }
    catch (e) {
        setError((e as Error).message);
    } };
    const removeEntry = async (entryId: number) => {
        setBusy(true);
        setError(null);
        try {
            const result = await api.DeleteEntry(entryId);
            if (result === false || (result && typeof result === 'object' && 'isSuccess' in result && !result.isSuccess))
                throw new Error('Could not remove this entry. Please try again.');
            setHistory(rows => rows?.filter(row => row.id !== entryId) ?? null);
            if (entryId === id) {
                setId(undefined);
                setSaved('');
                if (!dirty) setMessage('');
                setSuccess(false);
            }
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setBusy(false);
        }
    };
    const confirmRemoval = (entryId: number) => Alert.alert(
        'Remove this entry?',
        'This will permanently delete the saved writing.',
        [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Remove', style: 'destructive', onPress: () => void removeEntry(entryId) },
        ],
    );
    const save = async () => { setBusy(true); setError(null); try {
        const entryId = await api.saveEntry(message.trim(), context, id);
        setId(entryId);
        setMessage(message.trim());
        setSaved(message.trim());
        setSavedContext(JSON.stringify(context));
        setSuccess(true);
    }
    catch (e) {
        setError((e as Error).message);
    }
    finally {
        setBusy(false);
    } };
    return <Page compactHeader={editorFocused && tab === 'write'} companion="writing" accent="green" iconColor="#ea580c" icon="pencil-outline" title="Make room for your thoughts." subtitle="A few words can be a fresh start.">
    <View style={s.row}><Button disabled={busy} secondary={tab !== 'write'} icon="pencil-outline" label="Write" onPress={() => setTab('write')}/><Button disabled={busy} secondary={tab !== 'history'} icon="notebook-outline" label="My writing" onPress={() => { if (tab !== 'history') void loadHistory(); }}/></View>
    <ErrorNotice error={error} retry={!entryReady ? () => setRetry(v => v + 1) : tab === 'history' ? () => void loadHistory() : undefined}/>
    {tab === 'history' ? <>{!history && !error && <Loading />}{history?.length === 0 && <Text style={s.text}>Your saved writing will appear here.</Text>}{history?.map(entry => <Card key={entry.id}><Text numberOfLines={3} style={s.text}>{entry.message}</Text>
      <View style={[s.row, { alignItems: 'stretch' }]}>
        <View style={{ flex: 1, minWidth: 125 }}>
          <Button secondary disabled={busy} label="Continue writing" onPress={() => navigation.push('Writing', { experienceId: entry.id })}/>
        </View>
        <Button disabled={busy} backgroundColor={colors.red} icon="trash-can-outline" label="Remove" onPress={() => confirmRemoval(entry.id)}/>
      </View>
    </Card>)}</> : <>
      {loadingEntry && <Loading />}{entryReady && <>
        {!!context.sourceUsefulDataId && <Text style={s.muted}>Reflecting on a video · choose any writing option.</Text>}
        <Text style={s.heading}>What would you like to write about?</Text>
        <View>
          <TouchableOpacity
            accessibilityRole="combobox"
            accessibilityLabel="Writing topic"
            accessibilityValue={{ text: topicLabel }}
            accessibilityState={{ expanded: topicsOpen, disabled: busy }}
            disabled={busy}
            onPress={() => setTopicsOpen(open => !open)}
            style={[s.input, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderColor: colors.orange, borderWidth: 2 }]}
          >
            <Text style={[s.text, { flex: 1 }]}>{topicLabel}</Text>
            <Glyph name={topicsOpen ? 'chevron-up' : 'chevron-down'} />
          </TouchableOpacity>
          {topicsOpen && <ScrollView nestedScrollEnabled keyboardShouldPersistTaps="handled" style={{ maxHeight: 260, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DDE1E7', borderRadius: 16 }}>
            {[{ id: null, title: 'Free writing' }, ...(options?.writingOptions.map(option => ({ id: option.id, title: optionLabels[option.code] ?? option.title })) ?? [])].map(option => {
              const selected = (context.writingOptionId ?? null) === option.id;
              return <TouchableOpacity key={option.id ?? 'free'} accessibilityRole="radio" accessibilityState={{ checked: selected }} onPress={() => selectTopic(option.id)} style={{ minHeight: 50, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: selected ? colors.gold : '#FFFFFF' }}>
                <Text style={[s.text, { flex: 1 }]}>{option.title}</Text>
                {selected && <Glyph name="check" size={20} />}
              </TouchableOpacity>;
            })}
          </ScrollView>}
        </View>
        <ErrorNotice error={guideError}/>
        <View style={{ borderRadius: 22, borderWidth: 1, borderColor: colors.gold, backgroundColor: '#FFFFFF', padding: 16, gap: 16 }}>
          {!editorFocused && <View style={{ backgroundColor: colors.pale, borderRadius: 16, padding: 16, gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Glyph name="lightbulb-on-outline" color={colors.primary} size={24}/>
              <Text accessibilityRole="header" style={[s.heading, { flex: 1, fontSize: 18 }]}>Need an idea? Try this</Text>
            </View>
            <Text style={s.text}>{guides[index]?.guide?.trim() || params?.prompt?.trim() || 'What is on your mind today?'}</Text>
            <Text style={s.muted}>Answer below, or write freely about anything on your mind.</Text>
            {guides.length > 1 && <Button secondary icon="refresh" label="Try another question" onPress={() => setIndex(v => (v + 1) % guides.length)}/>}
          </View>}
          <Text accessibilityRole="header" style={s.heading}>Your words</Text>
          <TextInput accessibilityLabel="Your writing" style={[s.input, { minHeight: editorFocused ? 360 : 200, textAlignVertical: 'top' }]} placeholder="Write your thoughts here…" multiline maxLength={4000} value={message} editable={!busy} onFocus={() => setEditorFocused(true)} onBlur={() => setEditorFocused(false)} onChangeText={value => { setMessage(value); setSuccess(false); }}/>
        </View>
        <Text style={s.muted}>{message.length}/4000</Text><Button label={busy ? 'Saving…' : id ? 'Save changes' : 'Save writing'} disabled={busy || !message.trim()} onPress={() => void save()}/>
        {success && <Text accessibilityLiveRegion="polite" style={s.text}>Saved. Thank you for taking this moment for yourself.</Text>}
        {!!id && !dirty && <Button secondary icon="bell-plus-outline" label="Remind me to continue" onPress={() => navigation.navigate('NotificationScreen', { title: 'Continue your writing', target: { actionType: 'ContinueWriting', experienceId: id, helpNeedId: context.helpNeedId } })}/>}
      </>}
    </>}
  </Page>;
}
