// SkillBoxDetail.tsx
import { useEffect, useState } from "react";
import { imageMap } from "../../data/imageMap";

import { Audio } from "expo-av";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { SkillBoxDetailObject } from "../../types/index";

import {
  getSkillBoxeِDetails,
  getSkillBoxVideos,
} from "../../operations/operation";
import type { VideoData } from "../../types/index";
import SkillDialog from "./SkillDialog";
import ActivityDialog from "./ActivityDialog";
import Icon from "react-native-vector-icons/Ionicons";
import BottomToolbar from "./BottomToolbar";
import VideoModal from "./VideoModal";
import { GetCategory } from "../../operations/MindsetService";
//import { WebView } from "react-native-webview";

const SkillBoxDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { skillId } = route.params as { skillId: number };
  const [SkillBoxDetailObjects, setSkillBoxDetailObjects] = useState<
    SkillBoxDetailObject[]
  >([]);
  const [videos, setVideos] = useState<VideoData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("more");
  const [selectedSkillBox, setSelectedSkillBox] =
    useState<SkillBoxDetailObject | null>(null);
  const [activityDialogOpen, setActivityDialogOpen] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<VideoData | null>(null);
  const INTERRUPTION_MODE_IOS_DO_NOT_MIX = 1;
  const INTERRUPTION_MODE_ANDROID_DO_NOT_MIX = 1;
  const [guideCategory, setGuideCategory] = useState<string>("");

  useEffect(() => {
    navigation.setOptions({
      title: "Skill Box Details",
    });
  }, [navigation]);

  useEffect(() => {
    // Configure audio mode for Android/iOS to enable playback

    (async () => {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        interruptionModeIOS: INTERRUPTION_MODE_IOS_DO_NOT_MIX,
        interruptionModeAndroid: INTERRUPTION_MODE_ANDROID_DO_NOT_MIX,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: false,
      });
    })();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [skillBoxData, videoData] = await Promise.all([
          getSkillBoxeِDetails(skillId),
          getSkillBoxVideos(skillId),
        ]);
        setSkillBoxDetailObjects(skillBoxData);
        // console.log("videoData", videoData);
        setVideos(videoData);

        setLoading(false);
      } catch (err) {
        setError("Failed to load skill box details");
        setLoading(false);
      }
    };

    fetchData();
  }, [skillId]);

  useEffect(() => {
    const loadCategory = async () => {
      try {
        const category = await GetCategory(skillId);
        setGuideCategory(category);
      } catch (e) {
        setGuideCategory("");
      }
    };
    loadCategory();
  }, [skillId]);

  const handleVideoPress = (video: VideoData) => {
    setSelectedVideo(video);
    console.log(video);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (error || SkillBoxDetailObjects.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error || "No skills found"}</Text>
      </View>
    );
  }

  return (
    <>
      <BottomToolbar />
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "more" && styles.activeTab]}
          onPress={() => setActiveTab("more")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "more" && styles.activeTabText,
            ]}
          >
            Steps
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "videos" && styles.activeTab]}
          onPress={() => setActiveTab("videos")}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === "videos" && styles.activeTabText,
            ]}
          >
            Videos
          </Text>
        </TouchableOpacity>
      </View>
      {activeTab === "more" ? (
        <ScrollView contentContainerStyle={styles.container}>
          {SkillBoxDetailObjects.map((skillBox, boxIndex) => (
            /* console.log("title", skillBox.title),
              console.log("description", skillBox.description),*/
            <View key={boxIndex} style={styles.skillBox}>
              <Text style={styles.skillBoxTitle}>
                {skillBox.title + skillBox.image}
              </Text>
              <View style={styles.row}>
                {skillBox.image && (
                  <Image
                    source={imageMap[skillBox.image]}
                    style={styles.image}
                    resizeMode="cover"
                  />
                )}
                <View style={styles.textWrapper}>
                  <Text style={styles.description}>{skillBox.description}</Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.detailButton}
                onPress={() => {
                  console.log("skillBox", skillBox.id);
                  setSelectedSkillBox(skillBox);
                  // open dialog conditionally based on skillBox.image
                  const key = (skillBox.image || "").toLowerCase();
                  if (key.includes("writing")) {
                    setDialogOpen(true);
                    setActiveTab("more");
                  } else if (
                    key.includes("dolike") ||
                    key.includes("do like") ||
                    key.includes("dolike.jpg") ||
                    key.includes("do like.jpg") ||
                    key.includes("dolike.webp")
                  ) {
                    setActivityDialogOpen(true);
                  } else if (
                    key.includes("d o l i k e") ||
                    key.includes("doLike")
                  ) {
                    setActivityDialogOpen(true);
                  } else if (
                    key === "dolike" ||
                    key === "dolike.jpg" ||
                    key === "dolike.webp" ||
                    key === "dolike.png"
                  ) {
                    setActivityDialogOpen(true);
                  } else if (key.includes("goal") || key.includes("enjoy")) {
                    // treat as activity too if mapped to enjoy asset
                    setActivityDialogOpen(true);
                  } else {
                    // default to SkillDialog
                    setDialogOpen(true);
                    setActiveTab("more");
                  }
                }}
              >
                <Icon name="info-outline" size={20} color="#28A745" />
                <Text style={styles.detailButtonText}>Details</Text>
              </TouchableOpacity>
            </View>
          ))}
          {/* <Button title="Go Back" onPress={() => navigation.goBack()} /> */}
        </ScrollView>
      ) : (
        <View style={styles.videoSection}>
          <ScrollView showsVerticalScrollIndicator={false}>
            {videos.map((video, index) => (
              <TouchableOpacity
                key={index}
                style={styles.videoCard}
                onPress={() => handleVideoPress(video)}
              >
                <Image
                  source={{
                    uri:
                      video.dataImageUrl || "https://via.placeholder.com/150",
                  }}
                  style={styles.videoThumbnail}
                />
                <View style={styles.videoInfo}>
                  <Text style={styles.videoTitle} numberOfLines={2}>
                    {video.title}
                  </Text>
                  <Text style={styles.videoDescription} numberOfLines={2}>
                    {video.shortDescription || video.videoTitle}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
      <VideoModal
        visible={!!selectedVideo}
        onClose={() => setSelectedVideo(null)}
        item={
          selectedVideo
            ? {
                title: selectedVideo.title,
                videoUrl: selectedVideo.videoUrl,
              }
            : null
        }
      />
      <SkillDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false);
          setActiveTab("more");
        }}
        step={{ id: selectedSkillBox?.id, title: selectedSkillBox?.title }}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        guideCategory={guideCategory}
        skillDetailId={selectedSkillBox?.id || 0}
      />
      <ActivityDialog
        open={activityDialogOpen}
        onClose={() => setActivityDialogOpen(false)}
        step={{ id: selectedSkillBox?.id, title: selectedSkillBox?.title }}
      />
    </>
  );
};

const styles = StyleSheet.create({
  skillBox: {
    backgroundColor: "#ffffff", // Light gray like MindsetScreen
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
    borderLeftWidth: 3,
    borderLeftColor: "#28A745", // Green border like MindsetScreen
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  skillBoxTitle: {
    fontSize: 16,
    fontWeight: "500",
    color: "#e88e0e",
    marginBottom: 6,
  },

  skillBoxDescription: {
    fontSize: 14,
    color: "#e8f5e8",
    fontWeight: "bold",
  },
  container: {
    padding: 10,
    backgroundColor: "#f7f7f7", // Light gray like MindsetScreen
    flexGrow: 1,
  },
  skillBoxContainer: {
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    marginBottom: 20,
    color: "#154411",
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },
  taskItem: {
    backgroundColor: "#f8f8f8",
    padding: 8,
    borderRadius: 8,
    marginBottom: 8,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 4,
  },
  taskDescription: {
    fontSize: 14,
    color: "#e8f5e8",
  },
  listItem: {
    fontSize: 16,
    marginLeft: 8,
    marginBottom: 4,
  },
  errorText: {
    fontSize: 18,
    color: "red",
    alignSelf: "center",
    marginTop: 50,
  },
  iconButton: {
    padding: 4,
    marginRight: 6,
  },
  detailButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#e8f5e8",
    padding: 4,
    borderRadius: 8,
    marginTop: 6,
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: "#28A745",
  },
  detailButtonText: {
    color: "#28A745",
    marginLeft: 4,
    fontWeight: "500",
  },
  videoSection: {
    padding: 16,
    backgroundColor: "#fff",
    flex: 1,
  },
  videoCard: {
    width: "100%",
    marginBottom: 16,
    backgroundColor: "#fff",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: "hidden",
  },
  videoThumbnail: {
    width: "100%",
    height: 200,
    backgroundColor: "#f0f0f0",
  },
  videoInfo: {
    padding: 12,
  },
  videoTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  videoDescription: {
    fontSize: 14,
    color: "#666",
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingTop: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  tab: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    marginRight: 16,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: "#28A745",
  },
  tabText: {
    fontSize: 16,
    color: "#666",
    fontWeight: "500",
  },
  activeTabText: {
    color: "#28A745",
  },

  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8, // if supported, or use marginRight
    flexWrap: "nowrap",
  },
  textWrapper: {
    flex: 1, // <- Important for wrapping
    flexShrink: 1,
  },
  image: {
    //width: 60, // or 50% of original if known
    //height: 60,
    borderRadius: 12,
    marginTop: 4,
  },
});

export default SkillBoxDetailScreen;
