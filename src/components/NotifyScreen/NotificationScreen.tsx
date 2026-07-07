import { useEffect, useState } from "react";
import { View } from "react-native";

import NotifyHome from "./NotifyHome";
import SelectForNotifyModal from "./SelectForNotifyModal";

import {
  configureNotificationHandler,
  requestNotificationPermissions,
} from "../../NotifyService/setup";

import { useActivities } from "../../NotifyService/manageNotification";

export default function NotificationScreen() {
  const [showPicker, setShowPicker] = useState(false);
  const [enabled, setEnabled] = useState(false);

  const { activities, selectedDisplay, addActivity, removeActivity } =
    useActivities();

  useEffect(() => {
    void (async () => {
      configureNotificationHandler();

      const granted = await requestNotificationPermissions();

      setEnabled(granted);
    })();
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <NotifyHome
        enabled={enabled}
        selected={selectedDisplay}
        statusMessage=""
        onChooseActivities={() => setShowPicker(true)}
        onToggleNotifications={() => setEnabled((x) => !x)}
        onRemoveActivity={removeActivity}
      />

      <SelectForNotifyModal
        visible={showPicker}
        activities={activities}
        onAddActivity={addActivity}
        onRemoveActivity={removeActivity}
        onClose={() => setShowPicker(false)}
      />
    </View>
  );
}
