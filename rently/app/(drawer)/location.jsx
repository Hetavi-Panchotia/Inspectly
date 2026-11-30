import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from "react-native";

import { useEffect, useRef, useState } from "react";
import * as Location from "expo-location";
import * as Clipboard from "expo-clipboard";
import MapView, { Marker } from "react-native-maps";
import { router } from "expo-router";

export default function LocationScreen() {
  const [location, setLocation] = useState(null);
  const [address, setAddress] = useState(null);
  const [loading, setLoading] = useState(false);
  const [watching, setWatching] = useState(false);
  const [permissionDenied, setPermissionDenied] =
    useState(false);

  const locationSubscription = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    getCurrentLocation();

    return () => {
      stopWatching();
    };
  }, []);

  const getCurrentLocation = async () => {
    setLoading(true);

    try {
      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        setPermissionDenied(true);

        Alert.alert(
          "Location Permission",
          "Location permission is required to get your current position."
        );

        return;
      }

      setPermissionDenied(false);

      const servicesEnabled =
        await Location.hasServicesEnabledAsync();

      if (!servicesEnabled) {
        Alert.alert(
          "Location Services Disabled",
          "Please enable location services on your device."
        );

        return;
      }

      const currentLocation =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

      setLocation(currentLocation);

      await getAddress(
        currentLocation.coords.latitude,
        currentLocation.coords.longitude
      );

      moveMap(
        currentLocation.coords.latitude,
        currentLocation.coords.longitude
      );
    } catch (error) {
      console.log("Location error:", error);

      Alert.alert(
        "Location Error",
        "Unable to get your current location."
      );
    } finally {
      setLoading(false);
    }
  };

  const getLastKnownLocation = async () => {
    setLoading(true);

    try {
      const lastLocation =
        await Location.getLastKnownPositionAsync();

      if (!lastLocation) {
        Alert.alert(
          "No Previous Location",
          "A previous location is not available."
        );

        return;
      }

      setLocation(lastLocation);

      await getAddress(
        lastLocation.coords.latitude,
        lastLocation.coords.longitude
      );

      moveMap(
        lastLocation.coords.latitude,
        lastLocation.coords.longitude
      );

      Alert.alert(
        "Location Loaded",
        "Your last known location has been loaded."
      );
    } catch (error) {
      console.log(
        "Last known location error:",
        error
      );

      Alert.alert(
        "Error",
        "Unable to get the previous location."
      );
    } finally {
      setLoading(false);
    }
  };

  const getAddress = async (latitude, longitude) => {
    try {
      const result =
        await Location.reverseGeocodeAsync({
          latitude,
          longitude,
        });

      if (result.length > 0) {
        setAddress(result[0]);
      }
    } catch (error) {
      console.log(
        "Reverse geocoding error:",
        error
      );

      setAddress(null);
    }
  };

  const startWatching = async () => {
    if (watching) {
      return;
    }

    try {
      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert(
          "Permission Required",
          "Location permission is required."
        );

        return;
      }

      locationSubscription.current =
        await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Balanced,
            timeInterval: 5000,
            distanceInterval: 10,
          },
          async (newLocation) => {
            setLocation(newLocation);

            await getAddress(
              newLocation.coords.latitude,
              newLocation.coords.longitude
            );
          }
        );

      setWatching(true);
    } catch (error) {
      console.log(
        "Location watcher error:",
        error
      );

      Alert.alert(
        "Error",
        "Unable to start location tracking."
      );
    }
  };

  const stopWatching = () => {
    if (locationSubscription.current) {
      locationSubscription.current.remove();

      locationSubscription.current = null;
    }

    setWatching(false);
  };

  const moveMap = (latitude, longitude) => {
    if (!mapRef.current) {
      return;
    }

    mapRef.current.animateToRegion(
      {
        latitude,
        longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      },
      500
    );
  };

  const centerOnCurrentLocation = () => {
    if (!location) {
      Alert.alert(
        "No Location",
        "Get your location first."
      );

      return;
    }

    moveMap(
      location.coords.latitude,
      location.coords.longitude
    );
  };

  const copyLocation = async () => {
    if (!location) {
      Alert.alert(
        "No Location",
        "Get your location first."
      );

      return;
    }

    const latitude =
      location.coords.latitude;

    const longitude =
      location.coords.longitude;

    const text =
      `${latitude}, ${longitude}`;

    await Clipboard.setStringAsync(text);

    Alert.alert(
      "Copied",
      "Coordinates copied to clipboard."
    );
  };

  const getFormattedAddress = () => {
    if (!address) {
      return "Address not available";
    }

    const parts = [
      address.name,
      address.street,
      address.city,
      address.region,
      address.postalCode,
      address.country,
    ].filter(Boolean);

    return parts.join(", ");
  };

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
        Location
      </Text>

      <Text style={styles.subtitle}>
        Get and track your current inspection location.
      </Text>

      {permissionDenied ? (
        <View style={styles.permissionBox}>
          <Text style={styles.permissionTitle}>
            Location Permission Denied
          </Text>

          <Text style={styles.permissionText}>
            Allow location access to use this feature.
          </Text>

          <Pressable
            style={styles.primaryButton}
            onPress={getCurrentLocation}
          >
            <Text style={styles.primaryButtonText}>
              Try Again
            </Text>
          </Pressable>
        </View>
      ) : (
        <>
          {/* LOCATION DETAILS */}

          <View style={styles.locationCard}>
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator
                  size="large"
                  color="#5C4033"
                />

                <Text style={styles.loadingText}>
                  Getting location...
                </Text>
              </View>
            ) : location ? (
              <>
                <Text style={styles.cardTitle}>
                  Current Location
                </Text>

                <Text style={styles.label}>
                  Latitude
                </Text>

                <Text style={styles.value}>
                  {location.coords.latitude.toFixed(6)}
                </Text>

                <Text style={styles.label}>
                  Longitude
                </Text>

                <Text style={styles.value}>
                  {location.coords.longitude.toFixed(6)}
                </Text>

                <Text style={styles.label}>
                  Accuracy
                </Text>

                <Text style={styles.value}>
                  {location.coords.accuracy
                    ? `${location.coords.accuracy.toFixed(
                        2
                      )} meters`
                    : "Not available"}
                </Text>
              </>
            ) : (
              <Text style={styles.noLocation}>
                Location not available.
              </Text>
            )}
          </View>

          {/* ADDRESS */}

          <View style={styles.addressCard}>
            <Text style={styles.cardTitle}>
              Address
            </Text>

            <Text style={styles.address}>
              {getFormattedAddress()}
            </Text>
          </View>

          {/* MAP */}

          <View style={styles.mapCard}>
            <Text style={styles.cardTitle}>
              Location Map
            </Text>

            {location ? (
              <>
                <MapView
                  ref={mapRef}
                  style={styles.map}
                  initialRegion={{
                    latitude:
                      location.coords.latitude,
                    longitude:
                      location.coords.longitude,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                  }}
                  showsUserLocation={true}
                  showsMyLocationButton={false}
                >
                  <Marker
                    coordinate={{
                      latitude:
                        location.coords.latitude,
                      longitude:
                        location.coords.longitude,
                    }}
                    title="Inspection Location"
                    description={
                      getFormattedAddress()
                    }
                  />
                </MapView>

                <Pressable
                  style={styles.mapButton}
                  onPress={
                    centerOnCurrentLocation
                  }
                >
                  <Text style={styles.mapButtonText}>
                    Center on Location
                  </Text>
                </Pressable>
              </>
            ) : (
              <View style={styles.mapEmpty}>
                <Text style={styles.noLocation}>
                  Get your location to display the map.
                </Text>
              </View>
            )}
          </View>

          {/* CONTROLS */}

          <Pressable
            style={styles.primaryButton}
            onPress={getCurrentLocation}
            disabled={loading}
          >
            <Text style={styles.primaryButtonText}>
              Refresh Location
            </Text>
          </Pressable>

          <Pressable
            style={styles.secondaryButton}
            onPress={getLastKnownLocation}
            disabled={loading}
          >
            <Text style={styles.secondaryButtonText}>
              Get Last Known Location
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.watchButton,
              watching && styles.stopButton,
            ]}
            onPress={
              watching
                ? stopWatching
                : startWatching
            }
          >
            <Text style={styles.watchButtonText}>
              {watching
                ? "Stop Tracking"
                : "Start Live Tracking"}
            </Text>
          </Pressable>

          <Pressable
            style={styles.secondaryButton}
            onPress={copyLocation}
          >
            <Text style={styles.secondaryButtonText}>
              Copy Coordinates
            </Text>
          </Pressable>

          {watching && (
            <View style={styles.trackingBox}>
              <View style={styles.dot} />

              <Text style={styles.trackingText}>
                Live location tracking is active
              </Text>
            </View>
          )}
        </>
      )}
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
    marginBottom: 25,
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#4A3428",
  },

  subtitle: {
    fontSize: 14,
    color: "#806B5E",
    marginTop: 6,
    marginBottom: 20,
  },

  locationCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 18,
    marginBottom: 15,
  },

  addressCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 18,
    marginBottom: 15,
  },

  mapCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 12,
    marginBottom: 15,
  },

  cardTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#4A3428",
    marginBottom: 12,
  },

  label: {
    fontSize: 12,
    color: "#806B5E",
    marginTop: 8,
  },

  value: {
    fontSize: 16,
    fontWeight: "600",
    color: "#4A3428",
    marginTop: 3,
  },

  address: {
    fontSize: 14,
    color: "#5C4033",
    lineHeight: 22,
  },

  map: {
    width: "100%",
    height: 260,
    borderRadius: 10,
  },

  mapEmpty: {
    height: 200,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F7F3EF",
    borderRadius: 10,
  },

  mapButton: {
    backgroundColor: "#5C4033",
    paddingVertical: 11,
    borderRadius: 9,
    alignItems: "center",
    marginTop: 10,
  },

  mapButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },

  noLocation: {
    color: "#806B5E",
    textAlign: "center",
    paddingVertical: 20,
  },

  loadingContainer: {
    alignItems: "center",
    paddingVertical: 25,
  },

  loadingText: {
    color: "#806B5E",
    marginTop: 10,
  },

  primaryButton: {
    backgroundColor: "#5C4033",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 12,
  },

  primaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 15,
  },

  secondaryButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D8CCC4",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 12,
  },

  secondaryButtonText: {
    color: "#5C4033",
    fontWeight: "600",
    fontSize: 15,
  },

  watchButton: {
    backgroundColor: "#6B574B",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 12,
  },

  stopButton: {
    backgroundColor: "#7A3E32",
  },

  watchButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 15,
  },

  trackingBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E9DED6",
    borderRadius: 10,
    padding: 12,
    marginTop: 5,
  },

  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#7A3E32",
    marginRight: 8,
  },

  trackingText: {
    color: "#5C4033",
    fontSize: 13,
    fontWeight: "600",
  },

  permissionBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    marginTop: 10,
  },

  permissionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#4A3428",
    textAlign: "center",
  },

  permissionText: {
    fontSize: 14,
    color: "#806B5E",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 20,
  },
});