import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";

import * as Clipboard from "expo-clipboard";
import { router } from "expo-router";

export default function ClipboardScreen() {
  const copyText = async (text, message) => {
    try {
      await Clipboard.setStringAsync(text);

      Alert.alert(
        "Copied",
        message
      );
    } catch (error) {
      console.log(
        "Clipboard error:",
        error
      );

      Alert.alert(
        "Error",
        "Unable to copy text."
      );
    }
  };

  const locationText =
    "Ahmedabad, Gujarat";

  const coordinatesText =
    "Latitude: 23.0225\nLongitude: 72.5714";

  const addressText =
    "123 Example Street, Ahmedabad, Gujarat";

  const inspectionText =
    `RentProof Inspection\n\n` +
    `Property: My Apartment\n` +
    `Status: Pending\n` +
    `Location: Ahmedabad, Gujarat\n` +
    `Notes: Initial property inspection`;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Pressable
        onPress={() => router.back()}
      >
        <Text style={styles.back}>
          ‹ Back
        </Text>
      </Pressable>

      <Text style={styles.title}>
        Clipboard
      </Text>

      <Text style={styles.subtitle}>
        Copy useful RentProof information
        quickly.
      </Text>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Location
        </Text>

        <Text style={styles.preview}>
          {locationText}
        </Text>

        <Pressable
          style={styles.button}
          onPress={() =>
            copyText(
              locationText,
              "Location copied to clipboard."
            )
          }
        >
          <Text style={styles.buttonText}>
            Copy Location
          </Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Coordinates
        </Text>

        <Text style={styles.preview}>
          {coordinatesText}
        </Text>

        <Pressable
          style={styles.button}
          onPress={() =>
            copyText(
              coordinatesText,
              "Coordinates copied to clipboard."
            )
          }
        >
          <Text style={styles.buttonText}>
            Copy Coordinates
          </Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Property Address
        </Text>

        <Text style={styles.preview}>
          {addressText}
        </Text>

        <Pressable
          style={styles.button}
          onPress={() =>
            copyText(
              addressText,
              "Property address copied to clipboard."
            )
          }
        >
          <Text style={styles.buttonText}>
            Copy Address
          </Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Inspection Summary
        </Text>

        <Text style={styles.preview}>
          {inspectionText}
        </Text>

        <Pressable
          style={styles.button}
          onPress={() =>
            copyText(
              inspectionText,
              "Inspection summary copied to clipboard."
            )
          }
        >
          <Text style={styles.buttonText}>
            Copy Inspection
          </Text>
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
    fontSize: 13,
    marginTop: 5,
    marginBottom: 20,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 13,
    padding: 18,
    marginBottom: 14,
  },

  sectionTitle: {
    color: "#4A3428",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 10,
  },

  preview: {
    color: "#806B5E",
    backgroundColor: "#F5F0EC",
    padding: 12,
    borderRadius: 8,
    fontSize: 13,
    lineHeight: 19,
  },

  button: {
    height: 47,
    backgroundColor: "#5C4033",
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
});