import {
    ActivityIndicator,
    Alert,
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
const API_URL = `${API_BASE_URL}/api`;

export default function AddPropertyScreen() {
  const [title, setTitle] = useState("");
  const [address, setAddress] = useState("");
  const [propertyType, setPropertyType] =
    useState("");
  const [rent, setRent] = useState("");
  const [description, setDescription] =
    useState("");

  const [loading, setLoading] = useState(false);

  const addProperty = async () => {
    if (
      !title.trim() ||
      !address.trim() ||
      !propertyType.trim() ||
      !rent.trim()
    ) {
      Alert.alert(
        "Missing Information",
        "Please fill all required fields."
      );

      return;
    }

    const rentNumber = Number(rent);

    if (isNaN(rentNumber) || rentNumber <= 0) {
      Alert.alert(
        "Invalid Rent",
        "Please enter a valid rent amount."
      );

      return;
    }

    setLoading(true);

    try {
      const token =
        await SecureStore.getItemAsync("token");

      if (!token) {
        Alert.alert(
          "Login Required",
          "Please login again."
        );

        router.replace("/login");

        return;
      }

      const response = await fetch(
        `${API_URL}/properties`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            title: title.trim(),
            address: address.trim(),
            propertyType:
              propertyType.trim(),
            rent: rentNumber,
            description:
              description.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        Alert.alert(
          "Error",
          data.message ||
            "Unable to add property."
        );

        return;
      }

      Alert.alert(
        "Success",
        "Property added successfully!",
        [
          {
            text: "View Properties",
            onPress: () => {
              router.replace(
                "/(drawer)/properties"
              );
            },
          },
        ]
      );
    } catch (error) {
      console.log(
        "Add property error:",
        error
      );

      Alert.alert(
        "Connection Error",
        "Unable to connect to the backend."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Pressable
        onPress={() => router.back()}
      >
        <Text style={styles.back}>
          ‹ Back
        </Text>
      </Pressable>

      <Text style={styles.title}>
        Add Property
      </Text>

      <Text style={styles.subtitle}>
        Add a rental property to your RentProof account.
      </Text>

      <View style={styles.form}>
        <Text style={styles.label}>
          Property Name *
        </Text>

        <TextInput
          style={styles.input}
          placeholder="e.g. Green Valley Apartment"
          placeholderTextColor="#9A8B82"
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>
          Address *
        </Text>

        <TextInput
          style={[
            styles.input,
            styles.multilineInput,
          ]}
          placeholder="Enter property address"
          placeholderTextColor="#9A8B82"
          value={address}
          onChangeText={setAddress}
          multiline
        />

        <Text style={styles.label}>
          Property Type *
        </Text>

        <TextInput
          style={styles.input}
          placeholder="e.g. Apartment, House, Villa"
          placeholderTextColor="#9A8B82"
          value={propertyType}
          onChangeText={setPropertyType}
        />

        <Text style={styles.label}>
          Monthly Rent *
        </Text>

        <TextInput
          style={styles.input}
          placeholder="e.g. 15000"
          placeholderTextColor="#9A8B82"
          value={rent}
          onChangeText={setRent}
          keyboardType="numeric"
        />

        <Text style={styles.label}>
          Description
        </Text>

        <TextInput
          style={[
            styles.input,
            styles.descriptionInput,
          ]}
          placeholder="Add some details about the property..."
          placeholderTextColor="#9A8B82"
          value={description}
          onChangeText={setDescription}
          multiline
        />

        <Pressable
          style={[
            styles.button,
            loading && styles.disabled,
          ]}
          onPress={addProperty}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>
              Add Property
            </Text>
          )}
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F3EF",
  },

  content: {
    padding: 20,
    paddingBottom: 40,
  },

  back: {
    color: "#5C4033",
    fontWeight: "600",
    fontSize: 15,
    marginBottom: 22,
  },

  title: {
    color: "#4A3428",
    fontSize: 28,
    fontWeight: "700",
  },

  subtitle: {
    color: "#806B5E",
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 20,
  },

  form: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 18,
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
    marginBottom: 17,
  },

  multilineInput: {
    height: 85,
    paddingTop: 12,
    textAlignVertical: "top",
  },

  descriptionInput: {
    height: 100,
    paddingTop: 12,
    textAlignVertical: "top",
  },

  button: {
    height: 52,
    backgroundColor: "#5C4033",
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 5,
  },

  disabled: {
    opacity: 0.7,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
});