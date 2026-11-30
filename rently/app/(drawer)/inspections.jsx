import {
    ActivityIndicator,
    Alert,
    FlatList,
    Pressable,
    RefreshControl,
    StyleSheet,
    Text,
    View,
} from "react-native";

import {
    router,
    useFocusEffect,
} from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useCallback, useState } from "react";

const API_BASE_URL = "http://192.168.1.199:5000";
const API_URL = `${API_BASE_URL}/api`;

export default function InspectionsScreen() {
  const [inspections, setInspections] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const getInspections = async () => {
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
            "Unable to fetch inspections."
        );

        return;
      }

      setInspections(
        data.inspections || []
      );
    } catch (error) {
      console.log(
        "Get inspections error:",
        error
      );

      Alert.alert(
        "Connection Error",
        "Unable to connect to the backend."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      getInspections();
    }, [])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    getInspections();
  };

  const deleteInspection = (id) => {
    Alert.alert(
      "Delete Inspection",
      "Are you sure you want to delete this inspection?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },

        {
          text: "Delete",
          style: "destructive",

          onPress: async () => {
            try {
              const token =
                await SecureStore.getItemAsync(
                  "token"
                );

              const response = await fetch(
                `${API_URL}/inspections/${id}`,
                {
                  method: "DELETE",

                  headers: {
                    Authorization: `Bearer ${token}`,
                  },
                }
              );

              const data =
                await response.json();

              if (!response.ok) {
                Alert.alert(
                  "Error",
                  data.message ||
                    "Unable to delete inspection."
                );

                return;
              }

              setInspections((current) =>
                current.filter(
                  (item) =>
                    item._id !== id
                )
              );

              Alert.alert(
                "Deleted",
                "Inspection deleted successfully."
              );
            } catch (error) {
              console.log(
                "Delete inspection error:",
                error
              );

              Alert.alert(
                "Connection Error",
                "Unable to connect to the backend."
              );
            }
          },
        },
      ]
    );
  };

  const renderInspection = ({
    item,
  }) => {
    const inspectionDate =
      new Date(
        item.inspectionDate
      ).toLocaleDateString();

    return (
      <View style={styles.card}>
        <View style={styles.topRow}>
          <View style={styles.iconBox}>
            <Text style={styles.icon}>
              📋
            </Text>
          </View>

          <View style={styles.mainInfo}>
            <Text style={styles.title}>
              {item.title}
            </Text>

            <Text style={styles.property}>
              {item.property?.title ||
                "Unknown Property"}
            </Text>
          </View>

          <View style={styles.status}>
            <Text style={styles.statusText}>
              {item.status}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <Text style={styles.address}>
          📍{" "}
          {item.locationAddress ||
            "Location not available"}
        </Text>

        <Text style={styles.date}>
          Inspection date: {inspectionDate}
        </Text>

        {item.notes ? (
          <Text
            style={styles.notes}
            numberOfLines={2}
          >
            {item.notes}
          </Text>
        ) : null}

        <View style={styles.actions}>
          <Pressable
            style={styles.viewButton}
            onPress={() =>
              router.push({
                pathname:
                  "/(drawer)/inspection-details",
                params: {
                  id: item._id,
                },
              })
            }
          >
            <Text style={styles.viewText}>
              View
            </Text>
          </Pressable>

          <Pressable
            style={styles.deleteButton}
            onPress={() =>
              deleteInspection(item._id)
            }
          >
            <Text style={styles.deleteText}>
              Delete
            </Text>
          </Pressable>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator
          size="large"
          color="#5C4033"
        />

        <Text style={styles.loadingText}>
          Loading inspections...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>
            Inspections
          </Text>

          <Text style={styles.subtitle}>
            Track your property inspections.
          </Text>
        </View>

        <Pressable
          style={styles.addButton}
          onPress={() =>
            router.push(
              "/(drawer)/create-inspection"
            )
          }
        >
          <Text style={styles.addText}>
            + New
          </Text>
        </Pressable>
      </View>

      <FlatList
        data={inspections}
        keyExtractor={(item) => item._id}
        renderItem={renderInspection}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
          />
        }
        contentContainerStyle={
          inspections.length === 0
            ? styles.emptyContainer
            : styles.list
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>
              📋
            </Text>

            <Text style={styles.emptyTitle}>
              No Inspections Yet
            </Text>

            <Text style={styles.emptyText}>
              Create an inspection to start
              documenting your properties.
            </Text>

            <Pressable
              style={styles.emptyButton}
              onPress={() =>
                router.push(
                  "/(drawer)/create-inspection"
                )
              }
            >
              <Text
                style={styles.emptyButtonText}
              >
                Create Inspection
              </Text>
            </Pressable>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F3EF",
  },

  header: {
    padding: 20,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  headerTitle: {
    color: "#4A3428",
    fontSize: 27,
    fontWeight: "700",
  },

  subtitle: {
    color: "#806B5E",
    fontSize: 13,
    marginTop: 5,
  },

  addButton: {
    backgroundColor: "#5C4033",
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 9,
  },

  addText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },

  list: {
    padding: 20,
    paddingTop: 8,
    paddingBottom: 40,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 13,
    padding: 17,
    marginBottom: 15,
  },

  topRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: "#E9DED6",
    justifyContent: "center",
    alignItems: "center",
  },

  icon: {
    fontSize: 21,
  },

  mainInfo: {
    flex: 1,
    marginLeft: 11,
  },

  title: {
    color: "#4A3428",
    fontSize: 16,
    fontWeight: "700",
  },

  property: {
    color: "#806B5E",
    fontSize: 12,
    marginTop: 3,
  },

  status: {
    backgroundColor: "#E9DED6",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 20,
  },

  statusText: {
    color: "#5C4033",
    fontSize: 10,
    fontWeight: "700",
  },

  divider: {
    height: 1,
    backgroundColor: "#EEE7E2",
    marginVertical: 13,
  },

  address: {
    color: "#5C4033",
    fontSize: 12,
    lineHeight: 18,
  },

  date: {
    color: "#806B5E",
    fontSize: 11,
    marginTop: 7,
  },

  notes: {
    color: "#806B5E",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 9,
  },

  actions: {
    flexDirection: "row",
    gap: 9,
    marginTop: 14,
  },

  viewButton: {
    flex: 1,
    backgroundColor: "#5C4033",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },

  viewText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },

  deleteButton: {
    flex: 1,
    backgroundColor: "#F1E2DE",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },

  deleteText: {
    color: "#7A3E32",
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

  emptyContainer: {
    flexGrow: 1,
    padding: 20,
  },

  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },

  emptyIcon: {
    fontSize: 45,
    marginBottom: 15,
  },

  emptyTitle: {
    color: "#4A3428",
    fontSize: 20,
    fontWeight: "700",
  },

  emptyText: {
    color: "#806B5E",
    textAlign: "center",
    lineHeight: 20,
    marginTop: 7,
    textAlign: "center",
  },

  emptyButton: {
    backgroundColor: "#5C4033",
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 9,
    marginTop: 18,
  },

  emptyButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});