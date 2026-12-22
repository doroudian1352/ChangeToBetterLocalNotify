import { Provider as PaperProvider, DefaultTheme } from "react-native-paper";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";
import FirstPage from "./components/FirstPage";
import Home from "./components/Home";
import SkillBoxList from "./components/Skill/SkillBoxList";
import SkillBoxDetailScreen from "./components/Skill/SkillBoxDetail";
import UsefulActivities from "./components/Skill/GoalsScreen";
import Videos from "./components/Skill/VideosScreen";
import Mindset from "./components/Skill/MindsetScreen";
import Login from "./components/Login/LoginScreen";
import Writing from "./components/Acts/Writing";
import Media from "./components/Acts/Media";
import Calendar from "./components/Acts/Calendar";
import NotificationScreen from "./components/Wellbeing/Reminders";
import Suggestion from "./components/Wellbeing/Suggestion";
import ActivityDetail from "./components/Wellbeing/ActivityDetail";
import type { RootStackParamList } from "./types/NavigateParam";
import { navigationRef, flushPendingDestination, listenForReminderTaps } from "./wellbeing/navigation";
import { useEffect } from "react";
import { installGlobalErrorHandler } from "./Utility/AppLogger";

//import { registerForPushNotificationsAsync } from "./Utility/Permission";
import {
  configureNotificationHandler,
} from "./NotifyService/setup";

installGlobalErrorHandler();

const Stack = createNativeStackNavigator<RootStackParamList>();

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: "#7F152E",
    onPrimary: "#FFFFFF",
    secondary: "#EDAE01",
    onSecondary: "#100C08",
    tertiary: "#E94F08",
    onTertiary: "#100C08",
    background: "#FFFAF3",
  },
};

export default function App() {
  useEffect(() => {
    configureNotificationHandler();
    return listenForReminderTaps();
  }, []);

  return (
    <PaperProvider theme={theme}>
      <NavigationContainer ref={navigationRef} onReady={() => void flushPendingDestination()} onStateChange={() => void flushPendingDestination()}>
        <StatusBar style="auto" />
        <Stack.Navigator initialRouteName="FirstPage" screenOptions={{ headerStyle: { backgroundColor: "#FFFAF3" }, headerTintColor: "#7F152E", headerShadowVisible: false, headerTitleStyle: { fontWeight: "700" }, contentStyle: { backgroundColor: "#FFFAF3" } }}>
          <Stack.Screen
            name="FirstPage"
            component={FirstPage}
            options={{ headerShown: false }}
          />
          <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
          <Stack.Screen name="Suggestion" component={Suggestion} options={{ title: 'A small step' }} />
          <Stack.Screen name="ActivityDetail" component={ActivityDetail} options={{ title: 'Activity' }} />
          <Stack.Screen
            name="Home"
            component={Home}
            options={{
              headerShown: true,
              gestureEnabled: true,
            }}
          />
          <Stack.Screen name="SkillBoxList" component={SkillBoxList} />
          <Stack.Screen
            name="SkillBoxDetail"
            component={SkillBoxDetailScreen}
          />
          <Stack.Screen name="UsefulActivities" component={UsefulActivities} />
          <Stack.Screen name="Videos" component={Videos} />
          <Stack.Screen name="Mindset" component={Mindset} />
          <Stack.Screen
            name="Writing"
            component={Writing}
            options={{ title: 'Writing' }}
          />
          <Stack.Screen name="Media" component={Media} options={{ title: 'Videos' }} />
          <Stack.Screen name="Calendar" component={Calendar} />
          <Stack.Screen
            name="NotificationScreen"
            component={NotificationScreen}
            options={{ title: 'Reminders' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
}
