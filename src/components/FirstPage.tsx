import React, { useEffect, useState } from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { getUserProfile } from "../operations/utils/storage";
import { RootStackParamList } from "../types/NavigateParam";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const FirstPage = () => {
  const navigation = useNavigation<NavigationProp>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const userProfile = await getUserProfile();
        if (!userProfile) {
          navigation.navigate("Login");
        } else {
          navigation.navigate("Home");
        }
      } catch (error) {
        navigation.navigate("Login");
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [navigation]);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#2196f3" />
      </View>
    );
  }

  return null;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
});

export default FirstPage;
