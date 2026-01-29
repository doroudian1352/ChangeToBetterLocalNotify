import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
  Image,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Icon from "react-native-vector-icons/Ionicons";
import {
  addExperience,
  getExperiences,
  getLabelLists,
} from "../../operations/operation";
import { GetGuidesByDetailId } from "../../operations/MindsetService";
import type { GuidesModel } from "../../types";
import { RootStackParamList } from "../../types/NavigateParam";

type NavigationProp = NativeStackNavigationProp<RootStackParamList, "Writing">;

const Writing: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute();
  const params = (route as any)?.params || {};
  const detailId = 1;
  const [open, setOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<string>("write");

  const step = useMemo(
    () => params.step ?? { title: "Writing" },
    [params.step]
  );
  const guideCategory = params.guideCategory ?? "writing";
  const skillDetailId = params.skillDetailId ?? 0;

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [experiences, setExperiences] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [label, setLabel] = useState<any>(null);

  const [guides, setGuides] = useState<GuidesModel[]>([]);
  const [guidesLoading, setGuidesLoading] = useState(false);
  const [currentGuideIndex, setCurrentGuideIndex] = useState(0);
  const [isLabelExpanded, setIsLabelExpanded] = useState(false);

  useEffect(() => {
    const fetchLabel = async () => {
      try {
        const data = await getLabelLists(skillDetailId);
        setLabel(data[0]); // Only take the first label
      } catch (err: any) {
      } finally {
      }
    };
    fetchLabel();
  }, [skillDetailId]);

  useEffect(() => {
    if (activeTab === "history") {
      const fetchExperiences = async () => {
        setHistoryLoading(true);
        setHistoryError(null);
        try {
          const data = await getExperiences();
          setExperiences(data);
        } catch (err: any) {
          setHistoryError(err.message || "Failed to fetch experiences");
        } finally {
          setHistoryLoading(false);
        }
      };
      fetchExperiences();
    }
  }, [activeTab]);

  useEffect(() => {
    if (open) {
      setActiveTab("write");
    }
  }, [open]);

  useEffect(() => {
    const loadGuides = async () => {
      if (!open || !guideCategory) return;
      try {
        setGuidesLoading(true);
        const result = await GetGuidesByDetailId(detailId);
        const sorted = [...result].sort(
          (a, b) => (a.priority ?? 0) - (b.priority ?? 0)
        );
        setGuides(sorted);
        setCurrentGuideIndex(0);
      } catch (e) {
        setGuides([]);
      } finally {
        setGuidesLoading(false);
      }
    };
    loadGuides();
  }, [open, guideCategory]);

  return (
    <Modal
      visible={open}
      animationType="slide"
      onRequestClose={() => {
        setOpen(false);
        navigation.goBack();
      }}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.headerRow}>
          {label?.image && (
            <Image
              source={label.image}
              style={styles.inlineImage}
              resizeMode="cover"
            />
          )}
          <Text style={styles.inlineTitle}>{step?.title}</Text>
          <TouchableOpacity
            onPress={() => {
              setOpen(false);
              navigation.goBack();
            }}
            style={styles.closeButton}
          >
            <Icon name="close" size={24} color="#666" />
          </TouchableOpacity>
        </View>

        <View style={styles.tabContainer}>
          {["write", "history"].map((tab) => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[styles.tab, activeTab === tab && styles.activeTab]}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab && styles.activeTabText,
                ]}
              >
                {tab.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.content}>
          {activeTab === "write" && (
            <View style={styles.inputSection}>
              <View style={styles.guidesContainer}>
                {guidesLoading ? (
                  <ActivityIndicator size="small" color="#007AFF" />
                ) : guides.length > 0 ? (
                  <View style={styles.slider}>
                    <View style={styles.sliderHeader}>
                      <TouchableOpacity
                        onPress={() =>
                          setCurrentGuideIndex((prev) =>
                            prev === 0 ? guides.length - 1 : prev - 1
                          )
                        }
                        style={styles.navButton}
                      >
                        <Icon name="chevron-back" size={22} color="#28A745" />
                      </TouchableOpacity>
                      <Text style={styles.sliderIndexText}>
                        {currentGuideIndex + 1}/{guides.length}
                      </Text>
                      <TouchableOpacity
                        onPress={() =>
                          setCurrentGuideIndex((prev) =>
                            prev === guides.length - 1 ? 0 : prev + 1
                          )
                        }
                        style={styles.navButton}
                      >
                        <Icon
                          name="chevron-forward"
                          size={22}
                          color="#28A745"
                        />
                      </TouchableOpacity>
                    </View>
                    <Text style={styles.guideText}>
                      <Text style={styles.guideTag}>
                        {guides[currentGuideIndex]?.tag}
                      </Text>
                      : {guides[currentGuideIndex]?.guide}
                    </Text>
                  </View>
                ) : null}
              </View>
              <TextInput
                style={styles.input}
                placeholder="Write According to above guide" /*{
                  
                  label?.type === "writing"
                    ? "Write your emotions..."
                    : "Write your experience..."
                }*/
                value={message}
                onChangeText={setMessage}
                multiline
                numberOfLines={4}
              />
              <TouchableOpacity
                style={styles.button}
                onPress={async () => {
                  setLoading(true);
                  setError(null);
                  setSuccess(false);
                  try {
                    await addExperience(
                      message,
                      step?.id,
                      skillDetailId,
                      guides[currentGuideIndex]?.tagId
                    );
                    setSuccess(true);
                    setMessage("");
                  } catch (err: any) {
                    setError(err.message || "Failed to add experience");
                  } finally {
                    setLoading(false);
                  }
                }}
                disabled={loading}
              >
                <Text style={styles.buttonText}>
                  Write
                  {/*{loading
                    ? "Adding..."
                    : label?.type === "writing"
                    ? "Write your emotions"
                    : "Add Experience"}*/}
                </Text>
              </TouchableOpacity>
              {error && <Text style={styles.errorText}>{error}</Text>}
              {success && (
                <Text style={styles.successText}>Experience added!</Text>
              )}
              {/* Start area of collapse */}
              {label && (
                <View style={styles.collapsibleSection}>
                  <TouchableOpacity
                    style={styles.collapseHeader}
                    onPress={() => setIsLabelExpanded(!isLabelExpanded)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.collapseHeaderText}>
                      Additional Information
                    </Text>
                    <Icon
                      name={isLabelExpanded ? "chevron-up" : "chevron-down"}
                      size={20}
                      color="#28A745"
                    />
                  </TouchableOpacity>

                  {isLabelExpanded && (
                    <View style={styles.labelItem}>
                      <Text style={styles.labelsTitle}>
                        {label.description}
                      </Text>
                    </View>
                  )}
                </View>
              )}
              {/* End area of collapse */}
            </View>
          )}

          {activeTab === "history" && (
            <View style={styles.historySection}>
              {historyLoading ? (
                <ActivityIndicator size="small" color="#007AFF" />
              ) : historyError ? (
                <Text style={styles.errorText}>{historyError}</Text>
              ) : experiences.length === 0 ? (
                <Text style={styles.infoText}>No history yet.</Text>
              ) : (
                experiences.map((exp) => (
                  <View key={exp.id} style={styles.experienceItem}>
                    <Text style={styles.expType}> {exp.tagTitle}</Text>
                    <Text style={styles.expMessage}>{exp.message}</Text>
                  </View>
                ))
              )}
            </View>
          )}
        </View>
      </ScrollView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
    backgroundColor: "#fff",
    minHeight: Dimensions.get("window").height,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    flex: 1,
    marginRight: 16,
  },
  tabContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    paddingBottom: 8,
  },
  tab: {
    padding: 10,
    borderBottomWidth: 2,
    borderColor: "transparent",
  },
  activeTab: {
    borderColor: "#007AFF",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#666",
  },
  activeTabText: {
    color: "#007AFF",
  },
  content: {
    flex: 1,
  },
  description: {
    fontSize: 16,
    lineHeight: 22,
  },
  inputSection: {
    gap: 12,
  },
  input: {
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 8,
    padding: 6,
    minHeight: 130,
    textAlignVertical: "top",
  },
  button: {
    backgroundColor: "#154411",
    padding: 6,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "500",
  },
  errorText: {
    color: "red",
    marginTop: 8,
  },
  successText: {
    color: "green",
    marginTop: 8,
  },
  historySection: {
    marginTop: 10,
    gap: 10,
  },
  infoText: {
    fontStyle: "italic",
    color: "#666",
  },
  experienceItem: {
    backgroundColor: "#e8f5e8",
    padding: 12,
    borderRadius: 8,
  },
  expMessage: {
    fontSize: 15,
  },
  expType: {
    fontSize: 13,
    color: "#154411",
    marginBottom: 4,
    backgroundColor: "#f7fcf7",
    padding: 4,
    borderRadius: 8,
    fontWeight: "bold",
  },
  closeButton: {
    marginLeft: 8,
    padding: 4,
  },
  labelsSection: {
    marginTop: 1,
    gap: 1,
  },
  labelsTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#154411",
  },
  labelItem: {
    backgroundColor: "#e8f5e8",
    padding: 12,
    borderRadius: 8,
  },
  labelText: {
    fontSize: 15,
  },
  labelImage: {
    width: "100%",
    height: 100,
    borderRadius: 8,
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 12,
  },

  headerImage: {
    width: Dimensions.get("window").width - 60, // leave space for close button
    height: 100,
    borderRadius: 8,
  },
  inlineImage: {
    width: 90,
    height: 70,
    borderRadius: 8,
    marginRight: 12,
  },

  inlineTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: "500",
    color: "#e88e0e",
    flexShrink: 1,
  },
  guidesContainer: {
    marginBottom: 8,
  },
  slider: {
    backgroundColor: "#e8f5e8",
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: "#28A745",
  },
  sliderHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  navButton: {
    padding: 4,
  },
  sliderIndexText: {
    color: "#28A745",
    fontSize: 12,
    fontWeight: "600",
  },
  guideText: {
    fontSize: 14,
    color: "#154411",
    lineHeight: 20,
  },
  guideTag: {
    fontWeight: "bold",
  },
  collapsibleSection: {
    marginTop: 12,
  },
  collapseHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e9ecef",
  },
  collapseHeaderText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#28A745",
  },
});

export default Writing;
