import { useEffect, useState } from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { Text, Button } from "react-native-paper";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Audio } from "expo-av";
import { RootStackParamList } from "../types/NavigateParam";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const Home = () => {
  const navigation = useNavigation<NavigationProp>();
  const [isOrange, setIsOrange] = useState(true);
  const INTERRUPTION_MODE_IOS_DO_NOT_MIX = 1;
  const INTERRUPTION_MODE_ANDROID_DO_NOT_MIX = 1;

  useEffect(() => {
    const intervalId = setInterval(() => {
      setIsOrange((prev) => !prev);
    }, 1000); // Toggle every second between orange and transparent

    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    let isMounted = true;
    const playWelcomeSequence = async () => {
      try {
        // Ensure audio can play even in silent mode (iOS) and doesn't duck other audio.
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          interruptionModeIOS: INTERRUPTION_MODE_IOS_DO_NOT_MIX,
          interruptionModeAndroid: INTERRUPTION_MODE_ANDROID_DO_NOT_MIX,
          playsInSilentModeIOS: true,
          shouldDuckAndroid: false,
          staysActiveInBackground: false,
        });

        const welcomeSound = new Audio.Sound();
        const selectSound = new Audio.Sound();

        await welcomeSound.loadAsync(require("@assets/Audio/Welcome.mp3"));
        await selectSound.loadAsync(require("@assets/Audio/SelectOption.mp3"));

        await welcomeSound.playAsync();

        // Wait for the first sound to finish before playing the second.
        await new Promise<void>((resolve) => {
          welcomeSound.setOnPlaybackStatusUpdate((status) => {
            if (!isMounted) {
              resolve();
              return;
            }
            if (status.isLoaded && status.didJustFinish) {
              welcomeSound.setOnPlaybackStatusUpdate(null);
              resolve();
            }
          });
        });

        if (!isMounted) {
          return;
        }

        await selectSound.playAsync();

        // Clean up both sounds
        welcomeSound.unloadAsync();
        selectSound.unloadAsync();
      } catch (error) {
        console.warn("Failed to play welcome audio sequence", error);
      }
    };

    playWelcomeSequence();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Home</Text>
      </View>

      <View style={styles.content}>
        <Text
          style={[
            styles.welcomeMessage,
            { backgroundColor: isOrange ? "orange" : "transparent" },
          ]}
        >
          Welcome to Behavior Skills App
        </Text>

        <View style={styles.boxesContainer}>
          <TouchableOpacity
            style={styles.box}
            onPress={() => navigation.navigate("Writing")}
            activeOpacity={0.8}
          >
            <Text style={styles.boxTitle}>Writing</Text>
            <Text style={styles.boxText}>
              Practice and track writing skills.
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.box}
            onPressIn={() => console.log("Encourage Movies touch started")}
            onPress={() => {
              console.log("Encourage Movies clicked");
              navigation.navigate("Media");
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.boxTitle} pointerEvents="none">
              Encourage Movies
            </Text>
            <Text style={styles.boxText} pointerEvents="none">
              Find motivating and positive movies.
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.box}
            onPress={() => navigation.navigate("NotificationScreen")}
            activeOpacity={0.8}
          >
            <Text style={styles.boxTitle} pointerEvents="none">
              Encourage Message Calendar
            </Text>
            <Text style={styles.boxText} pointerEvents="none">
              Plan daily encouragement messages on a calendar.
            </Text>
          </TouchableOpacity>
        </View>

        <Button
          mode="contained"
          onPress={() => navigation.navigate("SkillBoxList")}
          style={styles.button}
        >
          View Skill Boxes
        </Button>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    backgroundColor: "#28A745",
    paddingVertical: 20,
    paddingHorizontal: 20,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: "flex-start",
    alignItems: "center",
  },
  welcomeMessage: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  boxesContainer: {
    width: "100%",
    marginTop: 10,
  },
  box: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#28A745",
  },
  boxTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 6,
    color: "#28A745",
  },
  boxText: {
    fontSize: 14,
    color: "#333",
  },
  button: {
    marginTop: 24,
  },
});

{
  /*import { View, Text } from "react-native";

const Home = () => {
  return (
    <View>
      <Text>Welcome to the Home screen</Text>
    </View>
  );
};*/
}
export default Home;
