import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { router, useLocalSearchParams } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";

const API_BASE_URL = "http://192.168.1.199:5000";
const API_URL = `${API_BASE_URL}/api`;

export default function PropertyDetailsScreen() {
  const { id } = useLocalSearchParams();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);

  const getProperty = async () => {
    try {
      const token =
        await SecureStore.getItemAsync("token");

      if (!token) {
        router.replace("/login");
        return;
      }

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

      setProperty(data.property);
    } catch (error) {
      console.log("Property error:", error);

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

  if (!property) {
    return (
      <View style={styles.loading}>
        <Text style={styles.errorText}>
          Property not found.
        </Text>

        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>
            Go Back
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>
          ‹ Back
        </Text>
      </Pressable>

      <View style={styles.hero}>
        <Text style={styles.heroIcon}>
          🏠
        </Text>

        <Text style={styles.title}>
          {property.title}
        </Text>

        <Text style={styles.type}>
          {property.propertyType}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Property Information
        </Text>

        <View style={styles.infoRow}>
          <Text style={styles.label}>
            Address
          </Text>

          <Text style={styles.value}>
            {property.address}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>
            Monthly Rent
          </Text>

          <Text style={styles.rent}>
            ₹{property.rent}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>
            Description
          </Text>

          <Text style={styles.value}>
            {property.description ||
              "No description added."}
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Property Status
        </Text>

        <View style={styles.status}>
          <View style={styles.statusDot} />

          <Text style={styles.statusText}>
            Active Property
          </Text>
        </View>
      </View>

      <Pressable
        style={styles.editButton}
        onPress={() =>
          router.push({
            pathname:
              "/(drawer)/edit-property",
            params: {
              id: property._id,
            },
          })
        }
      >
        <Text style={styles.editText}>
          Edit Property
        </Text>
      </Pressable>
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

  hero: {
    backgroundColor: "#5C4033",
    borderRadius: 15,
    padding: 25,
    alignItems: "center",
  },

  heroIcon: {
    fontSize: 45,
    marginBottom: 10,
  },

  title: {
    color: "#FFFFFF",
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
  },

  type: {
    color: "#E9DED6",
    marginTop: 5,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 13,
    padding: 18,
    marginTop: 15,
  },

  sectionTitle: {
    color: "#4A3428",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 15,
  },

  infoRow: {
    marginBottom: 15,
  },

  label: {
    color: "#806B5E",
    fontSize: 12,
    marginBottom: 4,
  },

  value: {
    color: "#4A3428",
    fontSize: 14,
    lineHeight: 20,
  },

  rent: {
    color: "#5C4033",
    fontSize: 20,
    fontWeight: "700",
  },

  status: {
    flexDirection: "row",
    alignItems: "center",
  },

  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#5C4033",
    marginRight: 8,
  },

  statusText: {
    color: "#5C4033",
    fontSize: 13,
    fontWeight: "600",
  },

  editButton: {
    backgroundColor: "#5C4033",
    height: 52,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },

  editText: {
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

  errorText: {
    color: "#4A3428",
    fontSize: 16,
    marginBottom: 15,
  },

  backButton: {
    backgroundColor: "#5C4033",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },

  backButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});