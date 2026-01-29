import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import Icon from "react-native-vector-icons/Ionicons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "src/types/NavigateParam"; // ✅ make sure this path is correct

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const BottomToolbar = () => {
  const navigation = useNavigation<NavigationProp>(); // ✅ typed

  return (
    <View style={styles.toolbar}>
      <TouchableOpacity
        style={styles.toolbarItem}
        onPress={() => navigation.navigate("Mindset")}
      >
        <Icon name="bulb-outline" size={20} color="#fff" />
        <Text style={styles.toolbarLabel}>Mindset</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.toolbarItem}
        onPress={() => navigation.navigate("Videos")}
      >
        <Icon name="videocam" size={20} color="#fff" />
        <Text style={styles.toolbarLabel}>Videos</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.toolbarItem}
        onPress={() => navigation.navigate("UsefulActivities")}
      >
        <Icon name="trophy-outline" size={20} color="#fff" />
        <Text style={styles.toolbarLabel}>UsefulActivities</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  toolbar: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 5,
    backgroundColor: "#28A745",
    paddingVertical: 5,
    borderRadius: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  toolbarItem: {
    alignItems: "center",
    justifyContent: "center",
  },

  toolbarLabel: {
    fontSize: 12,
    marginTop: 4,
    color: "#fff",
  },
});

export default BottomToolbar;
