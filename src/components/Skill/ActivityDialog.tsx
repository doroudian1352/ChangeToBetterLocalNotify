import React, { useState, useEffect, useRef } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Animated,
  Image,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { ActivityList } from "../../operations/ActivityService";
import { NexRecommends } from "../../operations/RecommendService";
import { GuidesModel } from "../../types";
import { imageMap } from "../../data/imageMap";

interface ActivityDialogProps {
  open: boolean;
  onClose: () => void;
  step: { id?: number; title?: string } | null;
}

type ActivityType = "simple" | "challenge" | null;

const ActivityDialog: React.FC<ActivityDialogProps> = ({
  open,
  onClose,
  step,
}) => {
  const [currentStep, setCurrentStep] = useState<
    "selection" | "activities" | "recommendations"
  >("selection");
  const [activities, setActivities] = useState<string[]>([]);
  const [recommendations, setRecommendations] = useState<GuidesModel[]>([]);
  const [loading, setLoading] = useState(false);
  const blinkAnimation = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (open) {
      // Reset state when dialog opens
      setCurrentStep("selection");
      setActivities([]);
      setRecommendations([]);
    }
  }, [open]);

  useEffect(() => {
    if (currentStep === "activities") {
      // Start blinking animation when activities are shown
      const blink = () => {
        Animated.sequence([
          Animated.timing(blinkAnimation, {
            toValue: 0.3,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(blinkAnimation, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ]).start(() => blink());
      };
      blink();
    } else {
      // Stop blinking animation
      blinkAnimation.setValue(1);
    }
  }, [currentStep, blinkAnimation]);

  const handleTypeSelection = async (type: ActivityType) => {
    setLoading(true);

    try {
      // Step 1: Get activities list
      const activityList = await ActivityList();
      setActivities(activityList);

      // Step 2: Get recommendations        Select the type of activity that matches your current energy level.

      const hasChallenge = type === "challenge" ? 1 : 0;
      const recs = await NexRecommends(1, hasChallenge === 1, "Change_State");
      setRecommendations(recs);

      setCurrentStep("activities");
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleActivitySelection = async () => {
    setLoading(true);
    try {
      const recs = await NexRecommends(2, false, "Change_state");
      setRecommendations(recs);
      setCurrentStep("recommendations");
    } catch (error) {
      console.error("Error fetching recommendations:", error);
    } finally {
      setLoading(false);
    }
  };

  const renderSelectionStep = () => (
    <View style={styles.content}>
      <Text style={styles.stepTitle}>Choose Your Activity Type</Text>
      <Text style={styles.description}></Text>

      <TouchableOpacity
        style={[styles.typeButton, styles.simpleButton]}
        onPress={() => handleTypeSelection("simple")}
      >
        <Text style={styles.typeButtonText}>Simple 💛</Text>
        <Text style={styles.typeButtonSubtext}>
          If you're not ready, select Simple Activities
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.typeButton, styles.challengeButton]}
        onPress={() => handleTypeSelection("challenge")}
      >
        <Text style={styles.typeButtonText}>Challenge 🌟</Text>
        <Text style={styles.typeButtonSubtext}>
          If you feel a bit more energy, select Something New
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderActivitiesStep = () => (
    <View style={styles.content}>
      <Text style={styles.stepTitle}>Select an Activity</Text>
      <View style={styles.descriptionRow}>
        <Image
          source={imageMap.CompactActivities}
          style={styles.descriptionImage}
          resizeMode="cover"
        />
        <Text style={[styles.description, { flex: 1 }]}>
          Choose from the available activities and see recommendations:
        </Text>
      </View>

      <ScrollView style={styles.activitiesList}>
        {activities.map((activity, index) => (
          <TouchableOpacity
            key={index}
            style={styles.activityItem}
            onPress={handleActivitySelection}
          >
            <Text style={styles.activityText}>{activity}</Text>
            <View style={styles.selectIndicator}>
              <Animated.Text
                style={[styles.selectText, { opacity: blinkAnimation }]}
              >
                SELECT
              </Animated.Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Display recommendations alongside activities */}
      {recommendations.length > 0 && (
        <View style={styles.recommendationsSection}>
          <Text style={styles.recommendationsTitle}>💡 Recommendations</Text>
          <ScrollView style={styles.recommendationsList}>
            {recommendations.map((rec, index) => (
              <View key={index} style={styles.recommendationItem}>
                <Text style={styles.recommendationGuide}>{rec.guide}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )}

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => setCurrentStep("selection")}
      >
        <Text style={styles.backButtonText}>← Back to Selection</Text>
      </TouchableOpacity>
    </View>
  );

  const renderRecommendationsStep = () => (
    <View style={styles.content}>
      <Text style={styles.stepTitle}>Recommendations</Text>
      <Text style={styles.description}>
        Recommendations for better impact of activities
      </Text>

      <ScrollView style={styles.recommendationsList}>
        {recommendations.map((rec, index) => (
          <View key={index} style={styles.recommendationItem}>
            <Text style={styles.recommendationGuide}>{rec.guide}</Text>
            {/*  <Text style={styles.recommendationTag}>Tag: {rec.tag}</Text>
            <Text style={styles.recommendationPriority}>
              Priority: {rec.priority}
            </Text>*/}
          </View>
        ))}
      </ScrollView>

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setCurrentStep("activities")}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={onClose} style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>Done</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <Modal visible={open} animationType="slide" onRequestClose={onClose}>
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>
            {step?.title || "Activity Selection"}
          </Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Icon name="close" size={24} color="#666" />
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#e88e0e" />
            <Text style={styles.loadingText}>
              Loading activities and recommendations...
            </Text>
          </View>
        ) : (
          <>
            {currentStep === "selection" && renderSelectionStep()}
            {currentStep === "activities" && renderActivitiesStep()}
            {currentStep === "recommendations" && renderRecommendationsStep()}
          </>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 20,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    display: "none",
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#e88e0e",
    flex: 1,
    marginRight: 8,
  },
  closeButton: {
    padding: 4,
  },
  content: {
    paddingTop: 10,
    gap: 2,
    flex: 1,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#e88e0e",
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    color: "#154411",
    lineHeight: 22,
    marginBottom: 16,
  },
  typeButton: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: "#e0e0e0",
  },
  simpleButton: {
    backgroundColor: "#fff8e1",
    borderColor: "#ffc107",
  },
  challengeButton: {
    backgroundColor: "#e8f5e8",
    borderColor: "#28a745",
  },
  typeButtonText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#154411",
    marginBottom: 4,
  },
  typeButtonSubtext: {
    fontSize: 14,
    color: "#666",
    fontStyle: "italic",
  },
  activityIconsBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  activityIconButton: {
    alignItems: "center",
    flex: 1,
  },
  activityIconLabel: {
    fontSize: 10,
    color: "#666",
    marginTop: 4,
    textAlign: "center",
  },
  activitiesList: {
    maxHeight: 200,
    marginBottom: 1,
  },
  activityImage: {
    width: "100%",
    height: 40,
    borderRadius: 12,
    marginBottom: 10,
  },
  descriptionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  descriptionImage: {
    width: 48,
    height: 48,
    borderRadius: 8,
    marginLeft: 8,
  },
  recommendationsSection: {
    marginTop: 16,
    marginBottom: 16,
  },
  recommendationsTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#e88e0e",
    marginBottom: 12,
  },
  activityItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  activityText: {
    fontSize: 16,
    color: "#154411",
    flex: 1,
  },
  selectIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  selectText: {
    fontSize: 12,
    color: "#e88e0e",
    fontWeight: "600",
    backgroundColor: "#fff8e1",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#e88e0e",
  },
  recommendationsList: {
    //maxHeight: 200,
    marginBottom: 16,
  },
  recommendationItem: {
    padding: 8,
    // backgroundColor: "#f8f9fa",
    borderRadius: 8,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: "#e88e0e",
    borderRightWidth: 4,
    borderRightColor: "#e88e0e",
  },
  recommendationGuide: {
    fontSize: 16,
    color: "#0f870b", //"#28A745", //"#154411",
    fontWeight: "500",
    marginBottom: 4,
  },
  recommendationTag: {
    fontSize: 14,
    color: "#666",
    marginBottom: 2,
  },
  recommendationPriority: {
    fontSize: 12,
    color: "#999",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
  },
  backButton: {
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  backButtonText: {
    color: "#666",
    fontWeight: "500",
  },
  primaryButton: {
    backgroundColor: "#28A745",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
    minWidth: 80,
  },
  primaryButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    color: "#666",
  },
});

export default ActivityDialog;
