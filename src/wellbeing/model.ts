export type NeedCode = 'clear-my-mind' | 'feel-calmer' | 'find-motivation';
export interface Lookup {
    id: number;
    code: string;
    title: string;
}
export interface Options {
    helpNeeds: Lookup[];
    writingOptions: Lookup[];
}
export interface Context {
    helpNeedId?: number | null;
    writingOptionId?: number | null;
    sourceUsefulDataId?: number | null;
    relatedActivityId?: number | null;
    stepDetailId?: number | null;
    tagId?: number | null;
    exprienceTypeId?: number;
}
export interface Entry extends Context {
    id: number;
    message: string;
    createdAtUtc?: string;
}
export interface Guide {
    id: number;
    guide: string;
    priority: number;
}
export interface VideoItem {
    id: number;
    title: string;
    videoUrl: string;
    dataImageUrl?: string;
    shortDescription?: string;
    durationSeconds?: number;
    takeaway?: string;
}
export interface Activity {
    id: number;
    name: string;
    description: string;
}
export type ActionType = 'Activity' | 'WatchVideo' | 'StartWriting' | 'ContinueWriting';
export interface Target {
    actionType: ActionType;
    activityId?: number;
    usefulDataId?: number;
    experienceId?: number;
    helpNeedId?: number | null;
    writingOptionId?: number | null;
    sourceUsefulDataId?: number | null;
}
export interface Reminder extends Target {
    calendarId: number;
    id: number;
    time: string;
    activityTitle?: string;
    notificationId?: string;
}
export const needs: {
    code: NeedCode;
    title: string;
    description: string;
    example: string;
}[] = [
    { code: 'clear-my-mind', title: 'Clear my mind', description: 'Put thoughts in order and find a next step.', example: 'Write down what is taking up space in your mind.' },
    { code: 'feel-calmer', title: 'Feel calmer', description: 'Take a gentle pause or express what you feel.', example: 'Describe how you feel, without needing to solve it.' },
    { code: 'find-motivation', title: 'Find motivation', description: 'Find a manageable way to begin.', example: 'What is one small thing you could begin?' },
];
export const optionLabels: Record<string, string> = {
    'my-activity': 'About an activity', 'my-feelings': 'How I feel', 'what-happened': 'What brought this on?',
    'my-next-step': 'My next step', 'just-write': 'Just write',
};
export const isTime = (time: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(time);
const positive = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v > 0;
// Notifications are external input; never navigate using an unchecked object.
export function parseTarget(value: unknown): Target | null {
    if (!value || typeof value !== 'object')
        return null;
    const d = value as Record<string, unknown>;
    const action = d.actionType ?? (positive(d.activityId) ? 'Activity' : null);
    const target: Target = { actionType: action as ActionType };
    for (const key of ['activityId', 'usefulDataId', 'experienceId', 'helpNeedId', 'writingOptionId', 'sourceUsefulDataId'] as const) {
        if (d[key] != null) {
            if (!positive(d[key]))
                return null;
            target[key] = d[key];
        }
    }
    switch (action) {
        case 'Activity': return target.activityId && !target.usefulDataId && !target.experienceId && !target.writingOptionId ? target : null;
        case 'WatchVideo': return target.usefulDataId && !target.activityId && !target.experienceId && !target.writingOptionId ? target : null;
        case 'StartWriting': return !target.activityId && !target.usefulDataId && !target.experienceId ? target : null;
        case 'ContinueWriting': return target.experienceId && !target.activityId && !target.usefulDataId && !target.writingOptionId ? target : null;
        default: return null;
    }
}
export function destination(target: Target) {
    switch (target.actionType) {
        case 'Activity': return { name: 'ActivityDetail' as const, params: { activityId: target.activityId!, helpNeedId: target.helpNeedId } };
        case 'WatchVideo': return { name: 'Media' as const, params: { videoId: target.usefulDataId!, helpNeedId: target.helpNeedId } };
        default: return { name: 'Writing' as const, params: { experienceId: target.experienceId, helpNeedId: target.helpNeedId, writingOptionId: target.writingOptionId, sourceUsefulDataId: target.sourceUsefulDataId } };
    }
}
