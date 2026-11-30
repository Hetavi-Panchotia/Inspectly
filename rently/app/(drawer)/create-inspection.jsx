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

import * as Location from "expo-location";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";

const API_BASE_URL = "http://192.168.1.199:5000";
const API_URL = `${API_BASE_URL}/api`;

export default function CreateInspectionScreen() {
  const [properties, setProperties] = useState([]);
  const [selectedProperty, setSelectedProperty] =
    useState("");

  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");

  const [latitude, setLatitude] = useState(null);
  const [longitude, setLongitude] = useState(null);
  const [locationAddress, setLocationAddress] =
    useState("");

  const [loadingProperties, setLoadingProperties] =
    useState(true);

  const [gettingLocation, setGettingLocation] =
    useState(false);

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getProperties();
  }, []);

  const getProperties = async () => {
    try {
      const token =
        await SecureStore.getItemAsync("token");

      if (!token) {
        router.replace("/login");
        return;
      }

      const response = await fetch(
        `${API_URL}/properties`,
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
          data.message ||
            "Unable to load properties."
        );

        return;
      }

      setProperties(data.properties || []);
    } catch (error) {
      console.log(
        "Properties error:",
        error
      );

      Alert.alert(
        "Connection Error",
        "Unable to connect to the backend."
      );
    } finally {
      setLoadingProperties(false);
    }
  };

  const getCurrentLocation = async () => {
    setGettingLocation(true);

    try {
      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (permission.status !== "granted") {
        Alert.alert(
          "Permission Required",
          "Location permission is required to record the inspection location."
        );

        return;
      }

      const servicesEnabled =
        await Location.hasServicesEnabledAsync();

      if (!servicesEnabled) {
        Alert.alert(
          "Location Disabled",
          "Please enable location services on your device."
        );

        return;
      }

      const location =
        await Location.getCurrentPositionAsync({
          accuracy:
            Location.Accuracy.High,
        });

      const lat =
        location.coords.latitude;

      const lng =
        location.coords.longitude;

      setLatitude(lat);
      setLongitude(lng);

      const address =
        await Location.reverseGeocodeAsync({
          latitude: lat,
          longitude: lng,
        });

      if (address.length > 0) {
        const place = address[0];

        const formattedAddress = [
          place.name,
          place.street,
          place.city,
          place.region,
          place.postalCode,
        ]
          .filter(Boolean)
          .join(", ");

        setLocationAddress(
          formattedAddress
        );
      }
    } catch (error) {
      console.log(
        "Location error:",
        error
      );

      Alert.alert(
        "Location Error",
        "Unable to get your current location."
      );
    } finally {
      setGettingLocation(false);
    }
  };

  const createInspection = async () => {
    if (!selectedProperty) {
      Alert.alert(
        "Select Property",
        "Please select a property first."
      );

      return;
    }

    if (!title.trim()) {
      Alert.alert(
        "Missing Title",
        "Please enter an inspection title."
      );

      return;
    }

    if (latitude === null || longitude === null) {
      Alert.alert(
        "Location Required",
        "Please capture the inspection location."
      );

      return;
    }

    setSaving(true);

    try {
      const token =
        await SecureStore.getItemAsync("token");

      if (!token) {
        router.replace("/login");
        return;
      }

      const response = await fetch(
        `${API_URL}/inspections`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            property: selectedProperty,
            title: title.trim(),
            notes: notes.trim(),
            latitude,
            longitude,
            locationAddress,
            inspectionDate:
              new Date().toISOString(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        Alert.alert(
          "Error",
          data.message ||
            "Unable to create inspection."
        );

        return;
      }

      Alert.alert(
        "Inspection Created",
        "Inspection has been saved successfully.",
        [
          {
            text: "View Inspections",
            onPress: () => {
              router.replace(
                "/(drawer)/inspections"
              );
            },
          },
        ]
      );
    } catch (error) {
      console.log(
        "Create inspection error:",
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
        New Inspection
      </Text>

      <Text style={styles.subtitle}>
        Record details about a property inspection.
      </Text>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Select Property
        </Text>

        {loadingProperties ? (
          <ActivityIndicator
            color="#5C4033"
          />
        ) : properties.length === 0 ? (
          <Text style={styles.emptyText}>
            No properties available. Add a property
            first.
          </Text>
        ) : (
          properties.map((property) => (
            <Pressable
              key={property._id}
              style={[
                styles.propertyOption,
                selectedProperty ===
                  property._id &&
                  styles.selectedProperty,
              ]}
              onPress={() =>
                setSelectedProperty(
                  property._id
                )
              }
            >
              <View
                style={styles.radio}
              >
                {selectedProperty ===
                  property._id && (
                  <View
                    style={
                      styles.radioSelected
                    }
                  />
                )}
              </View>

              <View
                style={
                  styles.propertyDetails
                }
              >
                <Text
                  style={
                    styles.propertyName
                  }
                >
                  {property.title}
                </Text>

                <Text
                  style={
                    styles.propertyAddress
                  }
                >
                  {property.address}
                </Text>
              </View>
            </Pressable>
          ))
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Inspection Details
        </Text>

        <Text style={styles.label}>
          Inspection Title *
        </Text>

        <TextInput
          style={styles.input}
          placeholder="e.g. Initial Inspection"
          placeholderTextColor="#9A8B82"
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>
          Notes
        </Text>

        <TextInput
          style={[
            styles.input,
            styles.notesInput,
          ]}
          placeholder="Add inspection notes..."
          placeholderTextColor="#9A8B82"
          value={notes}
          onChangeText={setNotes}
          multiline
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Inspection Location
        </Text>

        <Pressable
          style={[
            styles.locationButton,
            gettingLocation &&
              styles.disabled,
          ]}
          onPress={getCurrentLocation}
          disabled={gettingLocation}
        >
          {gettingLocation ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text
              style={
                styles.locationButtonText
              }
            >
              📍 Capture Current Location
            </Text>
          )}
        </Pressable>

        {latitude !== null &&
          longitude !== null && (
            <View style={styles.locationBox}>
              <Text style={styles.locationTitle}>
                Location Captured
              </Text>

              <Text style={styles.coordinate}>
                Latitude: {latitude.toFixed(6)}
              </Text>

              <Text style={styles.coordinate}>
                Longitude:{" "}
                {longitude.toFixed(6)}
              </Text>

              {locationAddress ? (
                <Text
                  style={styles.address}
                >
                  {locationAddress}
                </Text>
              ) : null}
            </View>
          )}
      </View>

      <Pressable
        style={[
          styles.saveButton,
          saving && styles.disabled,
        ]}
        onPress={createInspection}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.saveText}>
            Create Inspection
          </Text>
        )}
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

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 18,
    marginBottom: 15,
  },

  sectionTitle: {
    color: "#4A3428",
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 15,
  },

  propertyOption: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E1D7D0",
    borderRadius: 10,
    padding: 13,
    marginBottom: 9,
  },

  selectedProperty: {
    borderColor: "#5C4033",
    backgroundColor: "#F7F1ED",
  },

  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#806B5E",
    justifyContent: "center",
    alignItems: "center",
  },

  radioSelected: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#5C4033",
  },

  propertyDetails: {
    flex: 1,
    marginLeft: 12,
  },

  propertyName: {
    color: "#4A3428",
    fontSize: 14,
    fontWeight: "700",
  },

  propertyAddress: {
    color: "#806B5E",
    fontSize: 12,
    marginTop: 3,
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

  notesInput: {
    height: 100,
    paddingTop: 12,
    textAlignVertical: "top",
  },

  locationButton: {
    height: 50,
    backgroundColor: "#5C4033",
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
  },

  locationButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },

  locationBox: {
    backgroundColor: "#F3ECE7",
    borderRadius: 10,
    padding: 14,
    marginTop: 14,
  },

  locationTitle: {
    color: "#5C4033",
    fontWeight: "700",
    marginBottom: 8,
  },

  coordinate: {
    color: "#4A3428",
    fontSize: 13,
    marginBottom: 4,
  },

  address: {
    color: "#806B5E",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },

  saveButton: {
    height: 53,
    backgroundColor: "#5C4033",
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
  },

  saveText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },

  disabled: {
    opacity: 0.7,
  },

  emptyText: {
    color: "#806B5E",
    fontSize: 13,
  },
});