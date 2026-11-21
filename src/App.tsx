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
import NotificationScreen from "./components/NotifyScreen/NotificationScreen";
import { useEffect, useState } from "react";
import { installGlobalErrorHandler } from "./Utility/AppLogger";

//import { registerForPushNotificationsAsync } from "./Utility/Permission";
import {
  configureNotificationHandler,
  requestNotificationPermissions,
} from "./NotifyService/setup";

installGlobalErrorHandler();

const Stack = createNativeStackNavigator();

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: "#2196f3",
    secondary: "#f50057",
    background: "#f5f5f5",
  },
};

export default function App() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  useEffect(() => {
    void (async () => {
      configureNotificationHandler();

      const granted = await requestNotificationPermissions();

      setNotificationsEnabled(granted);

      console.log("Notification permission:", granted);
    })();
  }, []);

  return (
    <PaperProvider theme={theme}>
      <NavigationContainer>
        <StatusBar style="auto" />
        <Stack.Navigator initialRouteName="FirstPage">
          <Stack.Screen
            name="FirstPage"
            component={FirstPage}
            options={{ headerShown: false }}
          />
          <Stack.Screen name="Login" component={Login} />
          <Stack.Screen
            name="Home"
            component={Home}
            options={{
              headerShown: false,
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
            options={{ headerShown: false }}
          />
          <Stack.Screen name="Media" component={Media} />
          <Stack.Screen name="Calendar" component={Calendar} />
          <Stack.Screen
            name="NotificationScreen"
            component={NotificationScreen}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
}
