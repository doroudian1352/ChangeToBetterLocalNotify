import React, { useRef, useEffect } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { ResizeMode, Video, Audio } from "expo-av";
import type { VideoDto } from "../../types/MindsModel";

interface VideoModalProps {
  visible: boolean;
  onClose: () => void;
  item: VideoDto | null;
}

const VideoModal: React.FC<VideoModalProps> = ({ visible, onClose, item }) => {
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const videoRef = useRef<Video>(null);
  const INTERRUPTION_MODE_IOS_DO_NOT_MIX = 1;
  const INTERRUPTION_MODE_ANDROID_DO_NOT_MIX = 1;

  const videoUrl = item?.videoUrl || null;
  const title = item?.title || "Video";

  useEffect(() => {
    // Configure audio mode for Android/iOS to enable playback
    console.log("VideoModal", item?.videoUrl);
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
            <Text style={styles.title}>{title}</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Icon name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Video Player */}
          <View style={styles.videoContainer}>
            {videoUrl ? (
              <>
                {loading && (
                  <View style={styles.loadingOverlay}>
                    <ActivityIndicator size="large" color="#28A745" />
                  </View>
                )}
                <Video
                  ref={videoRef}
                  source={{ uri: videoUrl }}
                  style={styles.video}
                  useNativeControls
                  volume={1.0}
                  resizeMode={ResizeMode.CONTAIN}
                  isMuted={false}
                  shouldPlay
                  isLooping={false}
                  onLoadStart={() => {
                    setLoading(true);
                    setError(null);
                  }}
                  onLoad={() => setLoading(false)}
                  onError={() => {
                    setError("Failed to load video");
                    setLoading(false);
                  }}
                />
                {error && (
                  <View style={styles.errorOverlay}>
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                )}
              </>
            ) : (
              <View style={styles.errorOverlay}>
                <Text style={styles.errorText}>No video URL provided.</Text>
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
    width: width * 0.95,
    height: height * 0.7,
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    elevation: 5,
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
  videoContainer: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  video: {
    width: width * 0.9,
    height: height * 0.45,
    backgroundColor: "#000",
    borderRadius: 8,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 2,
  },
  errorOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.9)",
    zIndex: 3,
  },
  errorText: {
    color: "#d32f2f",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },
});

export default VideoModal;
