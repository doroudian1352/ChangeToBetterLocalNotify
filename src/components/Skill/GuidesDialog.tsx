import React, { useEffect, useState } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  Alert,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { GetGuides } from "../../operations/MindsetService";
import { GuidesModel } from "../../types";

interface GuidesDialogProps {
  visible: boolean;
  onClose: () => void;
  category: string;
}

const GuidesDialog: React.FC<GuidesDialogProps> = ({
  visible,
  onClose,
  category,
}) => {
  const [guides, setGuides] = useState<GuidesModel[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible && category) {
      loadGuides();
    }
  }, [visible, category]);

  const loadGuides = async () => {
    try {
      setLoading(true);
      setError(null);
      const guidesData = await GetGuides(category);
      setGuides(guidesData ?? []);
      setCurrentIndex(0);

      // Show first guide immediately
      if (guidesData.length > 0) {
        showGuideAlert(guidesData[0], 1, guidesData.length);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load guides");
      console.error("Error loading guides:", err);
    } finally {
      setLoading(false);
    }
  };

  const showGuideAlert = (
    guide: GuidesModel,
    guideNumber: number,
    totalGuides: number
  ) => {
    Alert.alert(`Guide ${guideNumber} of ${totalGuides}`, guide.guide, [
      {
        text: "Close",
        style: "cancel",
        onPress: onClose,
      },
      ...(guideNumber < totalGuides
        ? [
            {
              text: "Next Guide",
              onPress: () => showNextGuide(),
            },
          ]
        : []),
    ]);
  };

  const showNextGuide = () => {
    const nextIndex = currentIndex + 1;
    if (nextIndex < guides.length) {
      setCurrentIndex(nextIndex);
      showGuideAlert(guides[nextIndex], nextIndex + 1, guides.length);
    }
  };

  const showPreviousGuide = () => {
    const prevIndex = currentIndex - 1;
    if (prevIndex >= 0) {
      setCurrentIndex(prevIndex);
      showGuideAlert(guides[prevIndex], prevIndex + 1, guides.length);
    }
  };

  const handleClose = () => {
    setCurrentIndex(0);
    setGuides([]);
    setError(null);
    onClose();
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Writing Guides - {category}</Text>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <Icon name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Content */}
          <View style={styles.content}>
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#28A745" />
                <Text style={styles.loadingText}>Loading guides...</Text>
              </View>
            ) : error ? (
              <View style={styles.errorContainer}>
                <Icon name="alert-circle" size={48} color="#d32f2f" />
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity
                  style={styles.retryButton}
                  onPress={loadGuides}
                >
                  <Text style={styles.retryButtonText}>Retry</Text>
                </TouchableOpacity>
              </View>
            ) : guides.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Icon name="document-text" size={48} color="#666" />
                <Text style={styles.emptyText}>
                  No guides available for this category
                </Text>
              </View>
            ) : (
              <View style={styles.guidesContainer}>
                <Text style={styles.guideInfo}>
                  {guides.length} guide{guides.length !== 1 ? "s" : ""}{" "}
                  available
                </Text>
                <Text style={styles.guideDescription}>
                  Click "Start Reading" to begin with the first guide. Use "Next
                  Guide" to navigate through all available guides.
                </Text>

                <View style={styles.navigationButtons}>
                  <TouchableOpacity
                    style={[
                      styles.navButton,
                      currentIndex === 0 && styles.disabledButton,
                    ]}
                    onPress={showPreviousGuide}
                    disabled={currentIndex === 0}
                  >
                    <Icon
                      name="chevron-back"
                      size={20}
                      color={currentIndex === 0 ? "#ccc" : "#28A745"}
                    />
                    <Text
                      style={[
                        styles.navButtonText,
                        currentIndex === 0 && styles.disabledButtonText,
                      ]}
                    >
                      Previous
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.startButton}
                    onPress={() =>
                      showGuideAlert(
                        guides[currentIndex],
                        currentIndex + 1,
                        guides.length
                      )
                    }
                  >
                    <Icon name="play" size={20} color="#fff" />
                    <Text style={styles.startButtonText}>Start Reading</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.navButton,
                      currentIndex === guides.length - 1 &&
                        styles.disabledButton,
                    ]}
                    onPress={showNextGuide}
                    disabled={currentIndex === guides.length - 1}
                  >
                    <Text
                      style={[
                        styles.navButtonText,
                        currentIndex === guides.length - 1 &&
                          styles.disabledButtonText,
                      ]}
                    >
                      Next
                    </Text>
                    <Icon
                      name="chevron-forward"
                      size={20}
                      color={
                        currentIndex === guides.length - 1 ? "#ccc" : "#28A745"
                      }
                    />
                  </TouchableOpacity>
                </View>

                <View style={styles.progressContainer}>
                  <Text style={styles.progressText}>
                    Guide {currentIndex + 1} of {guides.length}
                  </Text>
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${
                            ((currentIndex + 1) / guides.length) * 100
                          }%`,
                        },
                      ]}
                    />
                  </View>
                </View>
              </View>
            )}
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
    height: height * 0.7,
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
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#666",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
    color: "#d32f2f",
    textAlign: "center",
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: "#28A745",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
  guidesContainer: {
    flex: 1,
    justifyContent: "center",
  },
  guideInfo: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
    marginBottom: 16,
  },
  guideDescription: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 32,
    paddingHorizontal: 10,
  },
  navigationButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 32,
  },
  navButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#28A745",
    backgroundColor: "transparent",
  },
  disabledButton: {
    borderColor: "#ccc",
    backgroundColor: "#f5f5f5",
  },
  navButtonText: {
    color: "#28A745",
    fontSize: 14,
    fontWeight: "600",
    marginHorizontal: 4,
  },
  disabledButtonText: {
    color: "#ccc",
  },
  startButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#28A745",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  startButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
  progressContainer: {
    alignItems: "center",
  },
  progressText: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  progressBar: {
    width: "100%",
    height: 6,
    backgroundColor: "#e0e0e0",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#28A745",
    borderRadius: 3,
  },
});

export default GuidesDialog;
