import { useEffect, useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { RemindActivityList } from "../../operations/ActivityService";
import { RemindActivityDto } from "../../types/CalendarModel";
import { SelectedActivity } from "../../types/SelectedActivity";
import { GetUserCalendars } from "src/NotifyService/CalendarService";
import { SelectedDisplayActivity } from "src/NotifyService/manageNotification";

type Props = {
  visible: boolean;
  activities: SelectedActivity[];

  onAddActivity: (id: number, remindTime: string) => void;

  onRemoveActivity: (id: number) => void;

  onClose: () => void;
};

export default function ActivityPickerModal({
  visible,
  activities,
  onAddActivity,
  onRemoveActivity,
  onClose,
}: Props) {
  const [activitiesList, setActivitiesList] = useState<RemindActivityDto[]>([]);
  const [userActivities, setUserActivities] = useState<
    SelectedDisplayActivity[]
  >([]);
  const [selectedActivityId, setSelectedActivityId] = useState<number | null>(
    null,
  );

  const [selectedRemindTimes, setSelectedRemindTimes] = useState<
    Record<number, string>
  >({});
  const REMIND_TIMES = ["07:30", "11:00", "14:00", "16:00", "21:00"];

  useEffect(() => {
    const loadActivities = async () => {
      const data = await RemindActivityList();
      setActivitiesList(data);
    };

    const loadUserCalendars = async () => {
      try {
        const calendars = await GetUserCalendars();
        setUserActivities(calendars);
      } catch (error) {
        console.error("Failed to load user calendars", error);
      }
    };

    void loadActivities();
    void loadUserCalendars();
  }, []);

  const isSelected = (id: number) => activities.some((x) => x.id === id);

  const isTimeUsed = (time: string) => {
    return userActivities.some((activity) => activity.time === time);
  };

  const getRemindTimes = (id: number) =>
    activities.find((x) => x.id === id)?.remindTimes.join(", ") ?? "";

  const selectedRemindTime =
    selectedActivityId === null
      ? ""
      : (selectedRemindTimes[selectedActivityId] ?? "");

  const handleSaveRemindTimes = () => {
    if (selectedActivityId === null) return;

    if (selectedRemindTime.length === 0) return;

    onAddActivity(selectedActivityId, selectedRemindTime);

    setSelectedRemindTimes((prev) => {
      const next = { ...prev };
      delete next[selectedActivityId];
      return next;
    });
    setSelectedActivityId(null);
  };

  const handlePressActivity = (id: number) => {
    if (isSelected(id)) {
      onRemoveActivity(id);
      return;
    }

    setSelectedActivityId(id);
  };

  const toggleRemindTime = (time: string) => {
    if (selectedActivityId === null) return;

    setSelectedRemindTimes((prev) => ({
      ...prev,
      [selectedActivityId]: prev[selectedActivityId] === time ? "" : time,
    }));
  };
  return (
    <>
      <Modal visible={visible} animationType="slide">
        <View style={styles.container}>
          <Text style={styles.title}>Choose Activities</Text>

          <FlatList
            data={activitiesList}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => {
              const selected = isSelected(item.id);

              return (
                <Pressable
                  style={[styles.row, selected && styles.selectedRow]}
                  onPress={() => handlePressActivity(item.id)}
                >
                  <Text style={styles.activity}>{item.name}</Text>
                  <Text style={styles.description}>{item.description}</Text>

                  {selected && (
                    <Text style={styles.interval}>
                      {getRemindTimes(item.id)}
                    </Text>
                  )}
                </Pressable>
              );
            }}
          />

          <Pressable style={styles.doneButton} onPress={onClose}>
            <Text style={styles.doneButtonText}>Done</Text>
          </Pressable>
        </View>
      </Modal>

      <Modal
        visible={selectedActivityId !== null}
        transparent
        animationType="fade"
      >
        <View style={styles.overlay}>
          <View style={styles.dialog}>
            <Text style={styles.dialogTitle}>Reminder Interval</Text>

            <View style={styles.timeContainer}>
              {REMIND_TIMES.map((time) => {
                const selected = selectedRemindTime === time;
                const timeUsed = isTimeUsed(time);
                return (
                  <Pressable
                    key={time}
                    disabled={timeUsed}
                    onPress={() => {
                      if (!timeUsed) {
                        toggleRemindTime(time);
                      }
                    }}
                    style={[
                      styles.timeChip,
                      selected && styles.selectedTimeChip,
                      timeUsed && styles.disabledTimeChip,
                    ]}
                  >
                    <Text
                      style={[
                        styles.timeChipText,
                        selected && styles.selectedTimeChipText,
                        timeUsed && styles.disabledTimeChipText,
                      ]}
                    >
                      {time}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.dialogButtons}>
              <Pressable
                style={styles.cancelButton}
                onPress={() => {
                  if (selectedActivityId !== null) {
                    setSelectedRemindTimes((prev) => {
                      const next = { ...prev };
                      delete next[selectedActivityId];
                      return next;
                    });
                  }
                  setSelectedActivityId(null);
                }}
              >
                <Text>Cancel</Text>
              </Pressable>

              <Pressable
                style={styles.saveButton}
                onPress={handleSaveRemindTimes}
              >
                <Text
                  style={{
                    color: "#fff",
                  }}
                >
                  Save
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a2e",
    paddingTop: 60,
    paddingHorizontal: 20,
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 20,
  },

  row: {
    backgroundColor: "#16213e",
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
  },

  selectedRow: {
    borderWidth: 2,
    borderColor: "#f97316",
  },

  activity: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },

  description: {
    color: "#cbd5e1",
    fontSize: 13,
    marginTop: 6,
  },

  interval: {
    color: "#f97316",
    marginTop: 4,
  },

  doneButton: {
    backgroundColor: "#f97316",
    padding: 16,
    borderRadius: 12,
    marginVertical: 20,
    alignItems: "center",
  },

  doneButtonText: {
    color: "#fff",
    fontWeight: "700",
  },

  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },

  dialog: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
  },

  dialogTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 15,
  },

  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
  },

  helpText: {
    marginTop: 8,
    color: "#666",
  },

  dialogButtons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 20,
  },

  cancelButton: {
    marginRight: 10,
    padding: 10,
  },

  saveButton: {
    backgroundColor: "#f97316",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  timeContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 10,
  },
  timeChip: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
    margin: 5,
  },

  selectedTimeChip: {
    backgroundColor: "#f97316",
    borderColor: "#f97316",
  },

  timeChipText: {
    color: "#333",
  },

  selectedTimeChipText: {
    color: "#fff",
    fontWeight: "600",
  },
  disabledTimeChip: {
    backgroundColor: "#e5e7eb",
    borderColor: "#d1d5db",
  },

  disabledTimeChipText: {
    color: "#9ca3af",
  },
});
