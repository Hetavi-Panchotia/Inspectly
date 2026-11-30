import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useState } from "react";

const API_BASE_URL = "http://192.168.1.199:5000";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert(
        "Missing Information",
        "Please enter your email and password."
      );

      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/auth/login`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            email: email.trim(),
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        Alert.alert(
          "Login Failed",
          data.message || "Invalid email or password."
        );

        return;
      }

      await SecureStore.setItemAsync(
        "token",
        data.token
      );

      await SecureStore.setItemAsync(
        "user",
        JSON.stringify(data.user)
      );

      Alert.alert(
        "Login Successful",
        `Welcome back, ${data.user.name}!`,
        [
          {
            text: "Continue",
            onPress: () => {
              router.replace("/(tabs)");
            },
          },
        ]
      );
    } catch (error) {
      console.log("Login error:", error);

      Alert.alert(
        "Connection Error",
        "Unable to connect to the backend."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={
        Platform.OS === "ios"
          ? "padding"
          : undefined
      }
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.logo}>
          RentProof
        </Text>

        <Text style={styles.title}>
          Welcome Back
        </Text>

        <Text style={styles.subtitle}>
          Sign in to manage your rental inspections.
        </Text>

        <View style={styles.form}>
          <Text style={styles.label}>
            Email
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            placeholderTextColor="#9A8B82"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.label}>
            Password
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Enter your password"
            placeholderTextColor="#9A8B82"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <Pressable
            style={[
              styles.loginButton,
              loading && styles.disabledButton,
            ]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.loginText}>
                Login
              </Text>
            )}
          </Pressable>

          <Pressable
            style={styles.registerButton}
            onPress={() =>
              router.push("/register")
            }
          >
            <Text style={styles.registerText}>
              Don't have an account?{" "}
              <Text style={styles.registerBold}>
                Register
              </Text>
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F3EF",
  },

  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 25,
  },

  logo: {
    color: "#5C4033",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 35,
  },

  title: {
    color: "#4A3428",
    fontSize: 30,
    fontWeight: "700",
  },

  subtitle: {
    color: "#806B5E",
    fontSize: 14,
    lineHeight: 21,
    marginTop: 7,
    marginBottom: 30,
  },

  form: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 20,
  },

  label: {
    color: "#5C4033",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 7,
  },

  input: {
    height: 50,
    borderWidth: 1,
    borderColor: "#D8CCC4",
    borderRadius: 9,
    paddingHorizontal: 13,
    color: "#4A3428",
    marginBottom: 18,
  },

  loginButton: {
    height: 50,
    backgroundColor: "#5C4033",
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 5,
  },

  disabledButton: {
    opacity: 0.7,
  },

  loginText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },

  registerButton: {
    alignItems: "center",
    marginTop: 20,
  },

  registerText: {
    color: "#806B5E",
    fontSize: 13,
  },

  registerBold: {
    color: "#5C4033",
    fontWeight: "700",
  },
});