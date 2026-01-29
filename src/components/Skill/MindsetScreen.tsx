import { useEffect, useState } from "react";
import { View, Text, Image, ScrollView, StyleSheet } from "react-native";
import { imageMap } from "../../data/imageMap";
import { GetMindsets } from "../../operations/MindsetService";
import type { MindsetDto } from "../../types/MindsModel";
import type { VideoDto } from "../../types/MindsModel";
import Icon from "react-native-vector-icons/Ionicons";
import DescModal from "./DescModal";
import VideoModal from "./VideoModal";

const mindsetDescription =
  "Mindset is the established set of attitudes held by someone. Flow is the state of being fully immersed in an activity.";
const subTitle =
  "The only thing that’s keeping you from getting what you want is the story you keep telling yourself.—Tony Robbins";

const topImage = imageMap["Mindset"];

const MindsetScreen = () => {
  const [items, setItems] = useState<MindsetDto[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MindsetDto | null>(null);
  const [selectedVideoItem, setSelectedVideoItem] = useState<VideoDto | null>(
    null
  );

  useEffect(() => {
    const fetchMindsets = async () => {
      try {
        const mindsets = await GetMindsets();

        setItems(mindsets);
        //console.log(items);
      } catch (error) {
        console.error("Failed to fetch mindsets:", error);
      }
    };

    fetchMindsets();
  }, []);

  return (
    <ScrollView style={styles.container}>
      {/* Top Box */}
      <View style={styles.topBox}>
        <Image source={topImage} style={styles.topImage} />
        <View style={styles.topContent}>
          <Text style={styles.topTitle}>Mindset & Flow</Text>
          <Text style={styles.topDescription}>
            {mindsetDescription.replace(/<br\s*\/?>/gi, "\n")}
          </Text>
          <Text style={styles.subDescription}>{subTitle}</Text>
        </View>
      </View>

      {/* List of Items */}
      <View style={styles.listContainer}>
        {items.map((item, idx) => (
          <View key={idx} style={styles.listItem}>
            {/* <Image
              source={{
                uri:
                  item.dataImageUrl ?? "https://example.com/images/default.jpg",
              }}
              style={styles.itemImage}
            />*/}
            <View style={styles.itemContent}>
              <Text style={styles.itemTitle}>{item.title}</Text>
              <Text style={styles.itemDescription}>
                {item.shortDescription?.replace(/<br\s*\/?>/gi, "\n")}
              </Text>
              <View style={styles.iconButtons}>
                <Icon.Button
                  name="newspaper"
                  backgroundColor="transparent"
                  color="#28A745"
                  size={28}
                  underlayColor="transparent"
                  onPress={() => {
                    setSelectedItem(item);
                    setModalVisible(true);
                  }}
                />
                <Icon.Button
                  name="play-circle-outline"
                  backgroundColor="transparent"
                  color="#28A745"
                  size={28}
                  underlayColor="transparent"
                  onPress={() => {
                    console.log("Log Item");
                    console.log(item);
                    console.log(item.videoUrl);
                    if (item.videoUrl) {
                      setSelectedVideoItem({
                        title: item.title,
                        videoUrl: item.videoUrl,
                      });
                    }
                  }}
                />
              </View>
            </View>
          </View>
        ))}
      </View>

      {/* Description Modal */}
      <DescModal
        visible={modalVisible}
        onClose={() => {
          setModalVisible(false);
          setSelectedItem(null);
        }}
        item={selectedItem}
      />
      {/* Video Modal */}
      <VideoModal
        visible={!!selectedVideoItem}
        onClose={() => setSelectedVideoItem(null)}
        item={selectedVideoItem}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  topBox: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
    backgroundColor: "#f0f0f0",
    padding: 16,
    borderRadius: 12,
  },
  topImage: {
    width: 100,
    height: 100,
    marginRight: 16,
    borderRadius: 12,
  },
  topContent: {
    flex: 1,
  },
  topTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 8,
  },
  topDescription: {
    fontSize: 14,
    color: "#666",
    // whiteSpace: "pre-line", // For web
    // For React Native, just use \n in the text
  },
  subDescription: {
    fontSize: 13,
    color: "#3aa044",
    fontStyle: "italic",
    marginTop: 8,
    textAlign: "center",
    backgroundColor: "#f8f8f8",
    padding: 8,
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: "#28A745",
    // whiteSpace: "pre-line", // For web
    // For React Native, just use \n in the text
  },
  listContainer: {
    flex: 1,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    backgroundColor: "#f7f7f7",
    borderRadius: 8,
    padding: 12,
  },
  itemImage: {
    width: 70,
    height: 90,
    marginRight: 16,
    borderRadius: 8,
  },
  itemContent: {
    flex: 1,
  },
  iconButtons: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    marginLeft: 0,
  },
  itemTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
  },
  itemDescription: {
    fontSize: 14,
    color: "#666",
  },
});

export default MindsetScreen;
