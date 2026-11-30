import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from "react-native";

import { useEffect, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function PropertyDetails() {
  const { id } = useLocalSearchParams();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadProperty = async () => {
    try {
      const data = await AsyncStorage.getItem("properties");

      if (data) {
        const properties = JSON.parse(data);

        const foundProperty = properties.find(
          (item) => item.id === id
        );

        setProperty(foundProperty);
      }
    } catch (error) {
      console.log("Error loading property:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProperty();
  }, [id]);

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#5C4033" />

        <Text style={styles.loadingText}>
          Loading property...
        </Text>
      </View>
    );
  }

  if (!property) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorTitle}>
          Property Not Found
        </Text>

        <Text style={styles.errorText}>
          This property could not be found.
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
    <View style={styles.container}>
      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>‹ Back</Text>
      </Pressable>

      <Text style={styles.title}>
        {property.name}
      </Text>

      <Text style={styles.flat}>
        {property.flat}
      </Text>

      <View style={styles.card}>
        <Text style={styles.label}>Address</Text>

        <Text style={styles.value}>
          {property.address}
        </Text>

        <Text style={styles.label}>Tenant</Text>

        <Text style={styles.value}>
          {property.tenant}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>
        Property Inspection
      </Text>

      <Pressable style={styles.inspectButton}>
        <Text style={styles.inspectButtonText}>
          Start New Inspection
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F3EF",
    padding: 20,
  },

  centerContainer: {
    flex: 1,
    backgroundColor: "#F7F3EF",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  loadingText: {
    color: "#806B5E",
    marginTop: 10,
  },

  back: {
    fontSize: 16,
    color: "#5C4033",
    fontWeight: "600",
    marginBottom: 25,
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#4A3428",
  },

  flat: {
    fontSize: 15,
    color: "#806B5E",
    marginTop: 5,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 18,
    marginTop: 25,
  },

  label: {
    fontSize: 13,
    color: "#806B5E",
    marginTop: 8,
  },

  value: {
    fontSize: 16,
    color: "#4A3428",
    fontWeight: "600",
    marginTop: 4,
    marginBottom: 10,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: "#4A3428",
    marginTop: 30,
    marginBottom: 12,
  },

  inspectButton: {
    backgroundColor: "#5C4033",
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: "center",
  },

  inspectButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },

  errorTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#4A3428",
  },

  errorText: {
    fontSize: 14,
    color: "#806B5E",
    marginTop: 7,
    textAlign: "center",
  },

  backButton: {
    backgroundColor: "#5C4033",
    paddingHorizontal: 25,
    paddingVertical: 13,
    borderRadius: 10,
    marginTop: 20,
  },

  backButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});