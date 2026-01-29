import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TextInput,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import {
  GetActivities,
  SelectCalendarAct,
} from "../../operations/CalendarService";
import type {
  CalendarActivityDto,
  ScheduledActivity,
} from "../../types/CalendarModel";

const Calendar = () => {
  const [availableActivities, setAvailableActivities] = useState<
    CalendarActivityDto[]
  >([]);
  const [personalActivities, setPersonalActivities] = useState<
    ScheduledActivity[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [timeModalVisible, setTimeModalVisible] = useState(false);
  const [selectedActivity, setSelectedActivity] =
    useState<CalendarActivityDto | null>(null);

  const [selectedTime, setSelectedTime] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [isActivitiesExpanded, setIsActivitiesExpanded] = useState(false);

  useEffect(() => {
    const fetchActivities = async () => {
      setLoading(true);
      try {
        const data = await GetActivities();
        setAvailableActivities(data);
      } catch (error) {
        console.error("Failed to load activities:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchActivities();
  }, []);

  // Initialize today's date in YYYY-MM-DD format
  useEffect(() => {
    const today = new Date();
    const dateString = today.toISOString().split("T")[0];
    setSelectedDate(dateString);
  }, []);

  const handleAddActivity = (activity: CalendarActivityDto) => {
    setSelectedActivity(activity);
    setSelectedTime("");
    setTimeModalVisible(true);
  };

  const handleConfirmTime = async () => {
    if (selectedActivity && selectedTime) {
      // Validate time format (HH:mm)
      const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
      if (!timeRegex.test(selectedTime)) {
        alert("Please enter time in HH:mm format (e.g., 14:30)");
        return;
      }
      console.log("start Confirm");
      const newScheduledActivity: ScheduledActivity = {
        ...selectedActivity,
        scheduledTime: selectedTime,
        scheduledDate: selectedDate || undefined,
      };

      setPersonalActivities((prev) => [...prev, newScheduledActivity]);
      setTimeModalVisible(false);
      setSelectedActivity(null);
      setSelectedTime("");

      // Call SelectCalendarAct after adding the activity
      try {
        await SelectCalendarAct(
          selectedTime,
          selectedActivity.id // Assuming selectedActivity has a 'subjectId' property
        );
        console.log("Successfully scheduled activity with SelectCalendarAct");
      } catch (error) {
        console.error(
          "Failed to schedule activity with SelectCalendarAct:",
          error
        );
        // Handle the error appropriately (e.g., display an error message)
      }
    }
  };

  const handleRemoveActivity = (index: number) => {
    setPersonalActivities((prev) => prev.filter((_, i) => i !== index));
  };

  const formatDateTime = (date?: string, time?: string) => {
    if (!date && !time) return "";
    if (date && time) {
      const dateObj = new Date(date);
      const formattedDate = dateObj.toLocaleDateString(); // Or use a specific format
      return `${formattedDate} ${time}`;
    }
    return "";
  };

  return (
    <ScrollView>
      <Modal
        animationType="fade"
        transparent={true}
        visible={timeModalVisible}
        onRequestClose={() => {
          setTimeModalVisible(false);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Schedule Activity</Text>
              <TouchableOpacity onPress={() => setTimeModalVisible(false)}>
                <Icon name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Date</Text>
              <TextInput
                style={styles.input}
                value={selectedDate}
                onChangeText={(text) => setSelectedDate(text)}
                placeholder="MM/DD/YYYY"
                editable={false} // Make it read-only
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Time</Text>
              <TextInput
                style={styles.input}
                value={selectedTime}
                onChangeText={setSelectedTime}
                placeholder="HH:mm"
                keyboardType="numeric"
                maxLength={5}
              />
            </View>
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={handleConfirmTime}
            >
              <Text style={styles.confirmButtonText}>Confirm</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};
const styles = StyleSheet.create({
  // ... (existing styles) ...
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    width: Dimensions.get("window").width - 40,
    maxHeight: Dimensions.get("window").height * 0.7,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#154411",
  },
  closeButton: {
    padding: 4,
  },
  modalBody: {
    padding: 20,
  },
  modalActivityTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#154411",
    marginBottom: 8,
  },
  modalActivityDescription: {
    fontSize: 14,
    color: "#666",
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "500",
    color: "#154411",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#fff",
  },
  inputHint: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
  },
  confirmButton: {
    backgroundColor: "#154411",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  confirmButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
export default Calendar;
