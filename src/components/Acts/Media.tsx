import React, { useEffect, useState } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  Text,
  StyleSheet,
  TextInput,
  Modal,
} from "react-native";
import { useRoute } from "@react-navigation/native";
import Icon from "react-native-vector-icons/Ionicons";
import type { VideoData } from "../../types";
import { GetVideos, GetSpeakers } from "../../operations/MediaService";
import type { SpeakerDto } from "../../types/MediaModel";
import VideoModal from "../Skill/VideoModal";

type MediaRouteParams = {
  skillId?: number;
};

const Media: React.FC = () => {
  const route = useRoute();
  const params = (route?.params as MediaRouteParams) || {};
  const skillId = params.skillId ?? 0;

  const [videos, setVideos] = useState<VideoData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<VideoData | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [speakers, setSpeakers] = useState<SpeakerDto[]>([]);
  const [selectedSpeaker, setSelectedSpeaker] = useState<SpeakerDto | null>(
    null,
  );
  const [speakerDropdownVisible, setSpeakerDropdownVisible] = useState(false);
  const [myFavorites, setMyFavorites] = useState(false);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const data = await GetVideos(skillId);
        console.log("=============Videos=======================");
        console.log(data);
        console.log("====================================");
        setVideos(data);
      } catch (e) {
        console.error("Failed to load videos", e);
        setError("Failed to load videos");
      } finally {
        setLoading(false);
      }
    };

    fetchVideos();
  }, [skillId]);

  useEffect(() => {
    const fetchSpeakers = async () => {
      try {
        const data = await GetSpeakers();
        setSpeakers(data);
      } catch (e) {
        console.error("Failed to load speakers", e);
      }
    };

    fetchSpeakers();
  }, []);

  const handleVideoPress = (video: VideoData) => {
    setSelectedVideo(video);
  };

  if (loading) {
    return (
      <View style={styles.videoSection}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.videoSection}>
        <Text>{error}</Text>
      </View>
    );
  }

  const filteredVideos = videos.filter((video) => {
    const matchesSearch =
      searchQuery === "" ||
      video.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      video.shortDescription?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <>
      <View style={styles.videoSection}>
        {/* Search Bar with Dropdown and Checkbox */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search videos..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <View style={styles.filterRow}>
            <TouchableOpacity
              style={styles.dropdownContainer}
              onPress={() => setSpeakerDropdownVisible(true)}
            >
              <Text style={styles.dropdownText}>
                {selectedSpeaker?.title || "Select Speaker"}
              </Text>
              <Icon name="chevron-down" size={20} color="#28A745" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.checkboxContainer}
              onPress={() => setMyFavorites(!myFavorites)}
            >
              <Icon
                name={myFavorites ? "checkbox" : "checkbox-outline"}
                size={24}
                color="#28A745"
              />
              <Text style={styles.checkboxLabel}>My Favorites</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Speaker Dropdown Modal */}
        <Modal
          visible={speakerDropdownVisible}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setSpeakerDropdownVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.dropdownModal}>
              <View style={styles.dropdownModalHeader}>
                <Text style={styles.dropdownModalTitle}>Select Speaker</Text>
                <TouchableOpacity
                  onPress={() => setSpeakerDropdownVisible(false)}
                >
                  <Icon name="close" size={24} color="#333" />
                </TouchableOpacity>
              </View>
              <ScrollView>
                <TouchableOpacity
                  style={styles.dropdownOption}
                  onPress={() => {
                    setSelectedSpeaker(null);
                    setSpeakerDropdownVisible(false);
                  }}
                >
                  <Text
                    style={[
                      styles.dropdownOptionText,
                      !selectedSpeaker && styles.dropdownOptionTextSelected,
                    ]}
                  >
                    All Speakers
                  </Text>
                </TouchableOpacity>
                {speakers.map((speaker) => (
                  <TouchableOpacity
                    key={speaker.id}
                    style={styles.dropdownOption}
                    onPress={() => {
                      setSelectedSpeaker(speaker);
                      setSpeakerDropdownVisible(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.dropdownOptionText,
                        selectedSpeaker?.id === speaker.id &&
                          styles.dropdownOptionTextSelected,
                      ]}
                    >
                      {speaker.title}
                    </Text>
                    {speaker.description && (
                      <Text style={styles.dropdownOptionDescription}>
                        {speaker.description}
                      </Text>
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        </Modal>

        <ScrollView showsVerticalScrollIndicator={false}>
          {filteredVideos.map((video, index) => (
            <TouchableOpacity
              key={index}
              style={styles.videoCard}
              onPress={() => handleVideoPress(video)}
            >
              <Image
                source={{
                  uri: video.dataImageUrl || "https://via.placeholder.com/150",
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
    </>
  );
};

const styles = StyleSheet.create({
  videoSection: {
    padding: 16,
    backgroundColor: "#fff",
    flex: 1,
  },
  searchContainer: {
    marginBottom: 16,
  },
  searchInput: {
    backgroundColor: "#f0f0f0",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 2,
    borderColor: "#28A745",
    marginBottom: 12,
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  dropdownContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#f0f0f0",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: "#28A745",
  },
  dropdownText: {
    fontSize: 16,
    color: "#333",
    flex: 1,
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f0f0f0",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 2,
    borderColor: "#28A745",
  },
  checkboxLabel: {
    fontSize: 16,
    color: "#333",
    marginLeft: 8,
    fontWeight: "500",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  dropdownModal: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "70%",
    paddingBottom: 20,
  },
  dropdownModalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    backgroundColor: "#28A745",
  },
  dropdownModalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#fff",
  },
  dropdownOption: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  dropdownOptionText: {
    fontSize: 16,
    color: "#333",
  },
  dropdownOptionTextSelected: {
    color: "#28A745",
    fontWeight: "600",
  },
  dropdownOptionDescription: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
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
});

export default Media;
