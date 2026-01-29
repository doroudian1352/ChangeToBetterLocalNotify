import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from "react-native";
import type { SkillBoxDetailObject } from "../../types";
import { getSkillBoxes } from "../../operations/operation";
import SkillBox from "./SkillBox";
import BottomToolbar from "src/components/Skill/BottomToolbar";

const SkillBoxList = () => {
  const [SkillBoxDetailObjects, setSkillBoxDetailObjects] = useState<
    SkillBoxDetailObject[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadSkillBoxes = async () => {
      try {
        const boxes = await getSkillBoxes();
        setSkillBoxDetailObjects(boxes);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to load skill boxes";
        setError(errorMessage);
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadSkillBoxes();
  }, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#28A745" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <BottomToolbar />

      <FlatList
        data={SkillBoxDetailObjects}
        renderItem={({ item }) => (
          <View style={styles.skillBoxWrapper}>
            <SkillBox skillBox={item} />
          </View>
        )}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // flex: 1,
    backgroundColor: "#f7f7f7", // Light gray background like MindsetScreen
    padding: 16,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f7f7f7",
  },
  errorText: {
    color: "#ff5252",
    fontSize: 13,
    textAlign: "center",
  },
  listContent: {
    paddingBottom: 10,
  },
  skillBoxWrapper: {
    backgroundColor: "#f0f0f0", // Light gray like MindsetScreen topBox
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: "#28A745", // Green border like MindsetScreen
    // Shadow for Android
    elevation: 2,
    // Shadow for iOS
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
});

export default SkillBoxList;
