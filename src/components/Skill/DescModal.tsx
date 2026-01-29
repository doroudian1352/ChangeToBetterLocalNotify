import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
  Image,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import type { MindsetDto } from "../../types/MindsModel";

interface DescModalProps {
  visible: boolean;
  onClose: () => void;
  item: MindsetDto | null;
}

const DescModal: React.FC<DescModalProps> = ({ visible, onClose, item }) => {
  if (!item) return null;

  // Parse the description JSON if it exists
  let activities = [];
  try {
    if (item.description) {
      activities = JSON.parse(item.description);
    }
  } catch (error) {
    console.log("Failed to parse description JSON:", error);
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>{item.title}</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Icon name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Content */}
          <ScrollView
            style={styles.content}
            showsVerticalScrollIndicator={false}
          >
            {activities.length > 0 ? (
              <View style={styles.activitiesContainer}>
                {activities.map((activity: any, index: number) => (
                  <View key={activity.id || index} style={styles.activityItem}>
                    <View style={styles.activityHeader}>
                      <View style={styles.activityNumber}>
                        <Text style={styles.numberText}>{index + 1}</Text>
                      </View>
                      <Text style={styles.activityTitle}>{activity.title}</Text>
                    </View>

                    <Text style={styles.activityDescription}>
                      {activity.description}
                    </Text>

                    <View style={styles.activityMeta}>
                      <View style={styles.metaItem}>
                        <Icon name="time-outline" size={16} color="#28A745" />
                        <Text style={styles.metaText}>
                          {activity.whenToUse}
                        </Text>
                      </View>
                      <View style={styles.typeBadge}>
                        <Text style={styles.typeText}>{activity.type}</Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            ) : (
              <View style={styles.descriptionContainer}>
                {item.dataImageUrl && (
                  <Image
                    source={{ uri: item.dataImageUrl }}
                    style={styles.itemImage}
                    resizeMode="cover"
                  />
                )}
                <Text style={styles.description}>
                  {item.description?.replace(/<br\s*\/?>/gi, "\n")}
                </Text>
              </View>
            )}
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            <TouchableOpacity style={styles.closeButtonLarge} onPress={onClose}>
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const { width, height } = Dimensions.get("window");

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: width * 0.9,
    height: height * 0.8,
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#28A745",
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontSize: 17,
    //fontWeight: "bold",
    color: "#fff",
    flex: 1,
    marginRight: 10,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    flex: 1,
    padding: 20,
    minHeight: 200,
  },
  descriptionContainer: {
    backgroundColor: "#f8fff9",
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: "#28A745",
    flex: 1,
    minHeight: 150,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: "#333",
    textAlign: "justify",
  },
  itemImage: {
    width: "100%",
    height: 200,
    borderRadius: 8,
    marginBottom: 16,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
    backgroundColor: "#f9f9f9",
  },
  closeButtonLarge: {
    backgroundColor: "#28A745",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: "center",
  },
  closeButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  // Activity List Styles
  activitiesContainer: {
    flex: 1,
  },
  activityItem: {
    backgroundColor: "#f8fff9",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: "#28A745",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  activityHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  activityNumber: {
    width: 28,
    height: 28,
    borderRadius: 16,
    backgroundColor: "#28A745",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  numberText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  activityTitle: {
    fontSize: 15,
    fontWeight: "400",
    color: "#333",
    flex: 1,
  },
  activityDescription: {
    fontSize: 14,
    lineHeight: 20,
    color: "#666",
    marginBottom: 12,
  },
  activityMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  metaText: {
    fontSize: 12,
    color: "#666",
    marginLeft: 6,
    fontStyle: "italic",
  },
  typeBadge: {
    backgroundColor: "#e8f5e8",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#28A745",
  },
  typeText: {
    fontSize: 11,
    color: "#28A745",
    fontWeight: "600",
    textTransform: "uppercase",
  },
});

export default DescModal;
