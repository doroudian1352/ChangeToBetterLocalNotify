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
  UserActivities,
  SelectCalendarAct,
} from "../../NotifyService/CalendarService";

import type {
  PersonalActivityDto,
  ScheduledActivity,
} from "../../types/CalendarModel";

const Calendar = () => {
  const [availableActivities, setAvailableActivities] = useState<
    PersonalActivityDto[]
  >([]);
  const [personalActivities, setPersonalActivities] = useState<
    ScheduledActivity[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [timeModalVisible, setTimeModalVisible] = useState(false);
  const [selectedActivity, setSelectedActivity] =
    useState<PersonalActivityDto | null>(null);

  const [selectedTime, setSelectedTime] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [isActivitiesExpanded, setIsActivitiesExpanded] = useState(false);

  useEffect(() => {
    const fetchActivities = async () => {
      setLoading(true);
      try {
        const data = await GetActivities();
        const userActivities = await UserActivities();
        // availableActivities: all activities from GetActivities (data)
        // personalActivities: user-specific activities from UserActivities
        console.log("userActivities", userActivities);
        setAvailableActivities(data);
        setPersonalActivities(userActivities);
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

  const handleAddActivity = (activity: PersonalActivityDto) => {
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
        id: selectedActivity.id ?? 0,
        activityId: selectedActivity.id ?? 0,
        activityName: selectedActivity.name,
        activitydescription: selectedActivity.description,
        scTime: selectedTime,
        scDate: selectedDate || undefined,
      };

      setPersonalActivities((prev) => [...prev, newScheduledActivity]);
      setTimeModalVisible(false);
      setSelectedActivity(null);
      setSelectedTime("");

      // Call SelectCalendarAct after adding the activity
      try {
        await SelectCalendarAct(
          selectedTime,
          selectedActivity.name,
          selectedActivity.id ?? 0,
        );
        console.log("Successfully scheduled activity with SelectCalendarAct");
      } catch (error) {
        console.error(
          "Failed to schedule activity with SelectCalendarAct:",
          error,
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
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Encourage Message Calendar</Text>
        </View>

        <View style={styles.dateSection}>
          <Text style={styles.sectionTitle}>Selected Date</Text>
          <Text style={styles.dateText}>
            {selectedDate
              ? new Date(selectedDate).toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })
              : "No date selected"}
          </Text>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#154411" />
            <Text style={styles.loadingText}>Loading activities...</Text>
          </View>
        ) : (
          <>
            <View style={styles.activitiesSection}>
              <TouchableOpacity
                style={styles.sectionHeader}
                onPress={() => setIsActivitiesExpanded(!isActivitiesExpanded)}
              >
                <Text style={styles.sectionTitle}>Available Activities</Text>
                <Icon
                  name={isActivitiesExpanded ? "chevron-up" : "chevron-down"}
                  size={24}
                  color="#154411"
                />
              </TouchableOpacity>

              {isActivitiesExpanded && (
                <View style={styles.activitiesList}>
                  {availableActivities.length === 0 ? (
                    <Text style={styles.emptyText}>
                      No activities available
                    </Text>
                  ) : (
                    availableActivities.map((activity, index) => (
                      <TouchableOpacity
                        key={index}
                        style={styles.activityCard}
                        onPress={() => handleAddActivity(activity)}
                      >
                        <View style={styles.activityCardContent}>
                          <Text style={styles.activityTitle}>
                            {activity.name || "Untitled Activity"}
                          </Text>
                          {activity.description && (
                            <Text style={styles.activityDescription}>
                              {activity.description}
                            </Text>
                          )}
                        </View>
                        <Icon
                          name="add-circle-outline"
                          size={20}
                          color="#154411"
                          style={styles.addIcon}
                        />
                      </TouchableOpacity>
                    ))
                  )}
                </View>
              )}
            </View>

            <View style={styles.scheduledSection}>
              <Text style={styles.sectionTitle}>Scheduled Activities</Text>
              {personalActivities.length === 0 ? (
                <Text style={styles.emptyText}>
                  No activities scheduled for this date
                </Text>
              ) : (
                personalActivities.map((pActivity, index) => (
                  <View key={index} style={styles.scheduledCard}>
                    <View style={styles.scheduledCardContent}>
                      <Text style={styles.scheduledActivityTitle}>
                        {pActivity.activityName || "Untitled Activity"}
                      </Text>
                      <Text style={styles.scheduledTime}>
                        {formatDateTime(pActivity.scDate, pActivity.scTime)}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() => handleRemoveActivity(index)}
                      style={styles.removeButton}
                    >
                      <Icon name="trash-outline" size={20} color="#d32f2f" />
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </View>
          </>
        )}
      </ScrollView>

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
            {selectedActivity && (
              <View style={styles.modalBody}>
                <Text style={styles.modalActivityTitle}>
                  {selectedActivity.name || "Untitled Activity"}
                </Text>
                {selectedActivity.description && (
                  <Text style={styles.modalActivityDescription}>
                    {selectedActivity.description}
                  </Text>
                )}
              </View>
            )}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Date</Text>
              <TextInput
                style={styles.input}
                value={selectedDate}
                onChangeText={(text) => setSelectedDate(text)}
                placeholder="YYYY-MM-DD"
                editable={false}
              />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Time</Text>
              <TextInput
                style={styles.input}
                value={selectedTime}
                onChangeText={setSelectedTime}
                placeholder="HH:mm (e.g., 14:30)"
                keyboardType="numeric"
                maxLength={5}
              />
              <Text style={styles.inputHint}>
                Enter time in 24-hour format (HH:mm)
              </Text>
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
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  header: {
    backgroundColor: "#154411",
    paddingVertical: 20,
    paddingHorizontal: 20,
    marginBottom: 20,
    borderRadius: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
  },
  dateSection: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    display: "none",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#154411",
    marginBottom: 8,
  },
  dateText: {
    fontSize: 16,
    color: "#333",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#666",
  },
  activitiesSection: {
    backgroundColor: "#fff",
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    overflow: "hidden",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  activitiesList: {
    padding: 8,
  },
  activityCard: {
    backgroundColor: "#f9f9f9",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  activityCardContent: {
    flex: 1,
    marginRight: 8,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#154411",
  },
  activityDescription: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  addIcon: {
    marginLeft: 8,
  },
  scheduledSection: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  scheduledCard: {
    backgroundColor: "#f9f9f9",
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  scheduledCardContent: {
    flex: 1,
  },
  scheduledActivityTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#154411",
    marginBottom: 4,
  },
  scheduledTime: {
    fontSize: 14,
    color: "#666",
  },
  removeButton: {
    padding: 8,
  },
  emptyText: {
    fontSize: 14,
    color: "#999",
    fontStyle: "italic",
    textAlign: "center",
    paddingVertical: 20,
  },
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
