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

import { router, useLocalSearchParams } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";

const API_BASE_URL = "http://192.168.1.199:5000";
const API_URL = `${API_BASE_URL}/api`;

export default function EditPropertyScreen() {
  const { id } = useLocalSearchParams();

  const [title, setTitle] = useState("");
  const [address, setAddress] = useState("");
  const [propertyType, setPropertyType] =
    useState("");
  const [rent, setRent] = useState("");
  const [description, setDescription] =
    useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const getProperty = async () => {
    try {
      const token =
        await SecureStore.getItemAsync("token");

      const response = await fetch(
        `${API_URL}/properties/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        Alert.alert(
          "Error",
          data.message || "Property not found."
        );

        return;
      }

      const property = data.property;

      setTitle(property.title);
      setAddress(property.address);
      setPropertyType(property.propertyType);
      setRent(String(property.rent));
      setDescription(property.description || "");
    } catch (error) {
      console.log(
        "Get property error:",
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

  useEffect(() => {
    getProperty();
  }, [id]);

  const updateProperty = async () => {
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

    setSaving(true);

    try {
      const token =
        await SecureStore.getItemAsync("token");

      const response = await fetch(
        `${API_URL}/properties/${id}`,
        {
          method: "PUT",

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
          "Update Failed",
          data.message ||
            "Unable to update property."
        );

        return;
      }

      Alert.alert(
        "Success",
        "Property updated successfully!",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      console.log(
        "Update property error:",
        error
      );

      Alert.alert(
        "Connection Error",
        "Unable to connect to the backend."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator
          size="large"
          color="#5C4033"
        />

        <Text style={styles.loadingText}>
          Loading property...
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>
          ‹ Back
        </Text>
      </Pressable>

      <Text style={styles.title}>
        Edit Property
      </Text>

      <Text style={styles.subtitle}>
        Update your property information.
      </Text>

      <View style={styles.form}>
        <Text style={styles.label}>
          Property Name *
        </Text>

        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>
          Address *
        </Text>

        <TextInput
          style={[
            styles.input,
            styles.multiline,
          ]}
          value={address}
          onChangeText={setAddress}
          multiline
        />

        <Text style={styles.label}>
          Property Type *
        </Text>

        <TextInput
          style={styles.input}
          value={propertyType}
          onChangeText={setPropertyType}
        />

        <Text style={styles.label}>
          Monthly Rent *
        </Text>

        <TextInput
          style={styles.input}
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
            styles.description,
          ]}
          value={description}
          onChangeText={setDescription}
          multiline
        />

        <Pressable
          style={[
            styles.button,
            saving && styles.disabled,
          ]}
          onPress={updateProperty}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>
              Save Changes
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
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 20,
  },

  title: {
    color: "#4A3428",
    fontSize: 28,
    fontWeight: "700",
  },

  subtitle: {
    color: "#806B5E",
    fontSize: 14,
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

  multiline: {
    height: 85,
    paddingTop: 12,
    textAlignVertical: "top",
  },

  description: {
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
  },

  disabled: {
    opacity: 0.7,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },

  loading: {
    flex: 1,
    backgroundColor: "#F7F3EF",
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    color: "#806B5E",
    marginTop: 10,
  },
});