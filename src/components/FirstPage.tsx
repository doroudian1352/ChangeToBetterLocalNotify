import React, { useEffect, useState } from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { getDecodedToken } from "../operations/authService";
import { RootStackParamList } from "../types/NavigateParam";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const FirstPage = () => {
  const navigation = useNavigation<NavigationProp>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = await getDecodedToken();
        if (!token) {
          navigation.replace("Login");
        } else {
          navigation.replace("Home");
        }
      } catch (error) {
        navigation.replace("Login");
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
