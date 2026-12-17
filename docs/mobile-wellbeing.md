# Mobile wellbeing flow

The app keeps three independent Home entry points: Videos, Writing and Reminders. The need choices below them are extra guided routes into those same sections. Users do not have to choose a need to browse, write or set a reminder.

## Behavior

- Home offers Clear my mind, Feel calmer, Find motivation, and an unsure option. Each starts with one simple writing suggestion. Try something else reveals related videos and up to three classified activities. This is a deterministic starting rule, not inferred emotional profiling.
- Writing loads reference options/guides from the API, shows one optional prompt at a time, and stores a single entry. A need does not imply a writing option. Entries can reference videos/activities, be reopened, and updated without creating duplicates. The text limit is 4,000 characters. Failed requests retain the text in the mounted screen; back navigation asks before discarding changes. Drafts are not persisted across app termination.
- Videos have optional need filters, duration and takeaway. The detail view offers Write about this and Remind me to watch. Closing playback returns to these actions. No writing option is imposed by a video.
- Reminders support Activity, WatchVideo, StartWriting and ContinueWriting. This version offers a daily time in HH:mm format, creating one Calendar row per reminder. The separate backend UsersCalendar multi-time store is not used by this UI.
- Notification permission is requested when scheduling. The payload retains destination/context and account identity. Tap handling covers a live listener and the last response at cold start, queues through login, deduplicates the same response, and rejects account mismatches. Opening a destination pushes a screen so another open writing draft is preserved.
- Turn off cancels the device notification and clears that calendar row's NotificationId; the row remains as history. The backend has no delete-calendar endpoint, so the UI does not claim to delete it. To change time, turn off the old reminder and set a new one. Other devices' notifications cannot be canceled from this device.
- Save failures cancel only the newly scheduled local notification. Old hourly utilities cancel only their tagged group, never all app notifications. Existing notifications with no destination payload cannot acquire an exact target automatically; turn them off and recreate them in the updated app. Legacy payloads containing ActivityId are supported.
- No automatic welcome audio plays. Main actions remain available through text with accessible labels and touch targets.

## Backend prerequisites

Deploy the backend migration and API changes described in the backend project's docs/wellbeing-backend.md first. Classify real videos, activities and guides; the app does not guess classifications or substitute fake API records. Empty filtered content displays an empty state. Lookup failures show a retry/error and writing can still be entered freely.

The API defaults to https://service.datafind.ir. To use a development backend, set EXPO_PUBLIC_API_URL before starting Expo. This is a public build setting, not a secret. Do not put credentials in it. The URL must be reachable from the phone; localhost on a phone is the phone itself. Prefer HTTPS.

No application database or deployed service was modified by the mobile implementation. Tests use mocked network/native APIs, not real user records.

## Development and validation

```powershell
npm run start
npm run typecheck:mobile
npm run test:wellbeing
npm run bundle:android
```

The native typecheck includes App.tsx and its complete import graph. The original Vite/all-src build configuration still includes unused legacy web/MUI files and an incompatible ignoreDeprecations setting; it is not the Expo validation command. No dependencies were added.

The 43 automated tests cover destination validation, legacy payload compatibility, independent home need/writing option, exact routing, permission refusal, scheduling time, failed-save cleanup, targeted cancellation, device ownership, writing create/update, API errors, filter parameters, login deferral, account mismatch and duplicate tap handling.

Notification implementation references: https://docs.expo.dev/versions/v54.0.0/sdk/notifications/ and installed expo-notifications TypeScript definitions.

## Physical-device acceptance checks

1. Open each of the three sections without selecting a need; return to Home and try all three guided choices plus the unsure choice.
2. Save writing, open it from history, edit it and verify only that entry changes. Leave an unsaved draft, then open a notification; returning should retain the draft.
3. Play a video, close it, write about it using any option, and verify SourceUsefulDataId in the saved entry.
4. Schedule each of the four destinations a few minutes ahead. Test tapping while foregrounded, backgrounded and after the app is closed, including an expired login.
5. Deny notification permission; there must be no successful scheduling message or saved active reminder. Simulate API failure and confirm the newly scheduled notification is canceled.
6. Turn off one reminder and verify another remains scheduled. Check time zone/DST changes and Android device power-saving behavior on the intended devices.
7. Test a removed video/activity and a writing ID owned by a different account. Display an unavailable error, never an unrelated entry.

No Android device or emulator was connected during implementation. Automated checks and a JavaScript bundle do not establish native notification delivery or playback behavior; complete these acceptance checks on a development build.

## Theme and rendering update

The shared screens now use vivid blue, orange accents, Material Community icons and bordered cards. Home keeps three direct section tiles and shorter guided-choice cards. The Videos route explicitly accepts missing params. The shared error notice no longer renders a raw whitespace string outside Text; regression checks cover missing-param loading, empty, loaded and failed API states. Native TypeScript checks and the Android bundle build pass. Home was also reviewed through a 390px React Native Web static preview; this does not replace physical-device checks.
