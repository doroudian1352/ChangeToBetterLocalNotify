import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  AppState,
  FlatList,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { Text } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import Icon from "react-native-vector-icons/Ionicons";
import { Audio } from "expo-av";
import { RootStackParamList } from "../types/NavigateParam";
import { ExportLogsButton } from "./Log/ExportLogsButton";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const sections = [
  {
    title: "Writing",
    description: "Clear your mind.\nWrite your next chapter.",
    icon: "create-outline",
    color: "#1260FF",
    lightColor: "#FBFCFF",
    action: "Start writing",
    image: require("@assets/images/home/writing-hands.png"),
    route: "Writing",
  },
  {
    title: "Media",
    description: "Find inspiration.\nFeel your energy rise.",
    icon: "play-circle-outline",
    color: "#D94700",
    lightColor: "#FEFCFB",
    action: "Explore media",
    image: require("@assets/images/home/media-hands.png"),
    route: "Media",
  },
  {
    title: "Encourage Reminder",
    displayTitle: "Encourage\nReminder",
    description: "A little encouragement.\nRight when you need it.",
    icon: "notifications-outline",
    color: "#7938EF",
    lightColor: "#FDFCFF",
    action: "Set a reminder",
    image: require("@assets/images/home/reminder-hands.png"),
    route: "NotificationScreen",
  },
] as const;

const Home = () => {
  const navigation = useNavigation<NavigationProp>();
  const isFocused = useIsFocused();
  const slider = useRef<FlatList<(typeof sections)[number]>>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [sliderWidth, setSliderWidth] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [reduceMotion, setReduceMotion] = useState(true);
  const [screenReaderEnabled, setScreenReaderEnabled] = useState(true);
  const [appActive, setAppActive] = useState(
    AppState.currentState === "active",
  );
  const INTERRUPTION_MODE_IOS_DO_NOT_MIX = 1;
  const INTERRUPTION_MODE_ANDROID_DO_NOT_MIX = 1;

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) setReduceMotion(enabled);
    });
    void AccessibilityInfo.isScreenReaderEnabled().then((enabled) => {
      if (mounted) setScreenReaderEnabled(enabled);
    });
    const motionSubscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReduceMotion,
    );
    const readerSubscription = AccessibilityInfo.addEventListener(
      "screenReaderChanged",
      setScreenReaderEnabled,
    );
    const appSubscription = AppState.addEventListener("change", (state) =>
      setAppActive(state === "active"),
    );
    return () => {
      mounted = false;
      motionSubscription.remove();
      readerSubscription.remove();
      appSubscription.remove();
    };
  }, []);

  const rotationEnabled = autoRotate && !reduceMotion && !screenReaderEnabled;

  useEffect(() => {
    if (!rotationEnabled || !isFocused || !appActive || !sliderWidth) return;
    const timer = setTimeout(() => {
      const nextIndex = (activeIndex + 1) % sections.length;
      slider.current?.scrollToOffset({
        offset: nextIndex * sliderWidth,
        animated: true,
      });
      setActiveIndex(nextIndex);
    }, 6000);
    return () => clearTimeout(timer);
  }, [activeIndex, appActive, isFocused, rotationEnabled, sliderWidth]);

  // Keep the selected card aligned after a phone rotation or window resize.
  useEffect(() => {
    if (sliderWidth) {
      slider.current?.scrollToOffset({
        offset: activeIndex * sliderWidth,
        animated: false,
      });
    }
    // Only realign when the layout changes; normal navigation animates below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sliderWidth]);

  const showSlide = (index: number) => {
    const nextIndex = (index + sections.length) % sections.length;
    setAutoRotate(false);
    slider.current?.scrollToOffset({
      offset: nextIndex * sliderWidth,
      animated: !reduceMotion,
    });
    setActiveIndex(nextIndex);
  };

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
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {/*         <View style={styles.supportTools}>
          <ExportLogsButton />
        </View> */}
        <View
          style={styles.sliderContainer}
          onLayout={({ nativeEvent }) =>
            setSliderWidth(nativeEvent.layout.width)
          }
        >
          {sliderWidth > 0 && (
            <FlatList
              ref={slider}
              data={sections}
              keyExtractor={(item) => item.route}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              extraData={sliderWidth}
              onScrollBeginDrag={() => setAutoRotate(false)}
              onMomentumScrollEnd={({ nativeEvent }) => {
                setActiveIndex(
                  Math.max(
                    0,
                    Math.min(
                      sections.length - 1,
                      Math.round(nativeEvent.contentOffset.x / sliderWidth),
                    ),
                  ),
                );
              }}
              renderItem={({ item, index }) => (
                <View
                  style={[styles.slide, { width: sliderWidth }]}
                  accessibilityElementsHidden={index !== activeIndex}
                  importantForAccessibility={
                    index === activeIndex ? "auto" : "no-hide-descendants"
                  }
                >
                  <View
                    style={[
                      styles.card,
                      {
                        borderColor: `${item.color}55`,
                        backgroundColor: item.lightColor,
                      },
                    ]}
                  >
                    <View style={styles.hero}>
                      <Image
                        source={item.image}
                        resizeMode="cover"
                        style={styles.heroArtwork}
                        accessible={false}
                      />
                      <View
                        pointerEvents="none"
                        style={[
                          StyleSheet.absoluteFillObject,
                          { backgroundColor: `${item.color}04` },
                        ]}
                      />
                      <Text style={styles.brand}>Change to Better</Text>
                      <View style={styles.titleRow}>
                        <Icon
                          name={item.icon}
                          size={36}
                          color="#FFFFFF"
                          accessible={false}
                        />
                        <Text
                          accessibilityRole="header"
                          accessibilityLabel={item.title}
                          style={styles.cardTitle}
                        >
                          {"displayTitle" in item
                            ? item.displayTitle
                            : item.title}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.cardBody}>
                      <Text style={styles.description}>{item.description}</Text>
                      <TouchableOpacity
                        accessibilityRole="button"
                        accessibilityLabel={item.action}
                        style={[styles.action, { backgroundColor: item.color }]}
                        activeOpacity={0.8}
                        onPress={() => navigation.navigate(item.route)}
                      >
                        <Text style={styles.actionText}>{item.action}</Text>
                        <Icon
                          name="arrow-forward"
                          size={20}
                          color="#FFFFFF"
                          accessible={false}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              )}
            />
          )}
        </View>

        <View style={styles.controls}>
          <TouchableOpacity
            style={styles.arrow}
            accessibilityRole="button"
            accessibilityLabel="Previous section"
            onPress={() => showSlide(activeIndex - 1)}
          >
            <Icon
              name="chevron-back"
              size={22}
              color={sections[activeIndex].color}
              accessible={false}
            />
          </TouchableOpacity>
          <View style={styles.dots}>
            {sections.map((section, index) => (
              <TouchableOpacity
                key={section.route}
                style={styles.dotTarget}
                accessibilityRole="button"
                accessibilityLabel={`Show ${section.title}, ${index + 1} of ${sections.length}`}
                accessibilityState={{ selected: activeIndex === index }}
                onPress={() => showSlide(index)}
              >
                <View
                  style={[
                    styles.dot,
                    activeIndex === index && {
                      backgroundColor: sections[activeIndex].color,
                      width: 22,
                    },
                  ]}
                />
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity
            style={styles.arrow}
            accessibilityRole="button"
            accessibilityLabel="Next section"
            onPress={() => showSlide(activeIndex + 1)}
          >
            <Icon
              name="chevron-forward"
              size={22}
              color={sections[activeIndex].color}
              accessible={false}
            />
          </TouchableOpacity>
        </View>
        {!reduceMotion && !screenReaderEnabled && (
          <TouchableOpacity
            style={styles.rotationControl}
            accessibilityRole="button"
            accessibilityLabel={
              autoRotate
                ? "Pause automatic slide rotation"
                : "Resume automatic slide rotation"
            }
            onPress={() => setAutoRotate((previous) => !previous)}
          >
            <Icon
              name={autoRotate ? "pause-outline" : "play-outline"}
              size={16}
              color="#52675E"
              accessible={false}
            />
            <Text style={styles.rotationLabel}>
              {autoRotate ? "Pause slideshow" : "Play slideshow"}
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F7F5F2" },
  content: {
    padding: 12,
    paddingHorizontal: 8,
    paddingTop: 32,
    paddingBottom: 10,
    alignItems: "center",
    flexGrow: 1,
  },
  sliderContainer: {
    width: "100%",
    maxWidth: 560,
    marginVertical: 8,
  },
  slide: { backgroundColor: "transparent" },
  card: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    borderWidth: 2,
    overflow: "hidden",
  },
  hero: {
    alignSelf: "stretch",
    aspectRatio: 1,
    paddingTop: 24,
    paddingHorizontal: 1,
  },
  // Explicit dimensions keep Image's intrinsic asset size from cropping the
  // hands and symbol when the phone is narrower than the source artwork.
  heroArtwork: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
  },
  brand: {
    textAlign: "center",
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 10,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  cardTitle: {
    flexShrink: 1,
    paddingHorizontal: 4,
    textAlign: "center",
    fontSize: 28,
    lineHeight: 38,
    fontWeight: "700",
    color: "#FFFFFF",
    fontFamily: Platform.select({
      ios: "Georgia",
      android: "serif",
      default: "Georgia, serif",
    }),
  },
  cardBody: {
    flex: 1,
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 10,
  },
  description: {
    flexGrow: 1,
    textAlign: "center",
    fontSize: 22,
    lineHeight: 31,
    fontWeight: "600",
    color: "#172033",
    marginBottom: 24,
    fontFamily: Platform.select({
      ios: "Georgia",
      android: "serif",
      default: "Georgia, serif",
    }),
  },
  action: {
    borderRadius: 28,
    minHeight: 54,
    paddingVertical: 14,
    paddingHorizontal: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
  },
  actionText: {
    flexShrink: 1,
    color: "#FFFFFF",
    fontSize: 17,
    lineHeight: 24,
    fontWeight: "700",
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    gap: 16,
  },
  arrow: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  dots: { flexDirection: "row", alignItems: "center" },
  dotTarget: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#C8CBD2" },
  rotationControl: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 12,
  },
  rotationLabel: { fontSize: 12, color: "#52675E" },
  supportTools: { marginTop: 16, alignSelf: "flex-end" },
});

export default Home;
