import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Text, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { login } from "../../operations/authService";
import { Button, Card, Page, colors, s } from "../Wellbeing/UI";

const LoginScreen = ({ navigation }: any) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username.trim() || !password) {
      Alert.alert("Error", "Please enter both username and password");
      return;
    }

    setLoading(true);
    try {
      const response = await login(username.trim(), password);

      if (response.isSuccess && response.data?.jwtToken) {
        if (navigation.canGoBack()) navigation.goBack();
        else navigation.replace("Home");
      } else {
        Alert.alert("Unable to sign in", response.message || "Check your username and password.");
      }
    } catch (error) {
      Alert.alert("Error", "Unable to sign in. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView edges={["top"]} style={s.page}>
      <KeyboardAvoidingView style={s.page} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Page companion="welcome" icon="white-balance-sunny" iconColor="#ea580c"
          title="Welcome!" subtitle="Take a moment for yourself today.">
          <Card accent="orange">
            <Text style={s.heading}>Username</Text>
            <TextInput style={s.input} accessibilityLabel="Username" autoComplete="username"
              autoCapitalize="none" autoCorrect={false} editable={!loading}
              value={username} onChangeText={setUsername} />
            <Text style={s.heading}>Password</Text>
            <TextInput style={s.input} accessibilityLabel="Password" autoComplete="current-password"
              secureTextEntry editable={!loading} returnKeyType="go" onSubmitEditing={handleLogin}
              value={password} onChangeText={setPassword} />
            <Button icon="arrow-right-circle-outline" label={loading ? "Signing in…" : "Sign in"}
              backgroundColor={colors.red} disabled={loading} onPress={handleLogin} />
            {navigation.canGoBack() && <Button secondary icon="arrow-left" label="Go back"
              disabled={loading} onPress={() => navigation.goBack()} />}
          </Card>
        </Page>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default LoginScreen;
