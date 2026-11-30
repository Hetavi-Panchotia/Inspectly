import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { router, useFocusEffect } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useCallback, useState } from "react";

const API_BASE_URL = "http://192.168.1.199:5000";
const API_URL = `${API_BASE_URL}/api`;

export default function HomeScreen() {
  const [properties, setProperties] =
    useState([]);

  const [inspections, setInspections] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const getDashboardData = async () => {
    try {
      const token =
        await SecureStore.getItemAsync("token");

      if (!token) {
        router.replace("/login");
        return;
      }

      const [propertyResponse, inspectionResponse] =
        await Promise.all([
          fetch(`${API_URL}/properties`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),

          fetch(`${API_URL}/inspections`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }),
        ]);

      const propertyData =
        await propertyResponse.json();

      const inspectionData =
        await inspectionResponse.json();

      if (!propertyResponse.ok) {
        console.log(
          "Property error:",
          propertyData
        );
      }

      if (!inspectionResponse.ok) {
        console.log(
          "Inspection error:",
          inspectionData
        );
      }

      setProperties(
        propertyData.properties || []
      );

      setInspections(
        inspectionData.inspections || []
      );
    } catch (error) {
      console.log(
        "Dashboard error:",
        error
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      getDashboardData();
    }, [])
  );

  const refreshDashboard = () => {
    setRefreshing(true);
    getDashboardData();
  };

  const getInspectionDate = (date) => {
    if (!date) {
      return "No date";
    }

    return new Date(date).toLocaleDateString();
  };

  const getStatusStyle = (status) => {
    if (
      status?.toLowerCase() ===
      "completed"
    ) {
      return styles.completedStatus;
    }

    if (
      status?.toLowerCase() ===
      "cancelled"
    ) {
      return styles.cancelledStatus;
    }

    return styles.pendingStatus;
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator
          size="large"
          color="#5C4033"
        />

        <Text style={styles.loadingText}>
          Loading dashboard...
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={refreshDashboard}
        />
      }
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>
            Welcome back 👋
          </Text>

          <Text style={styles.title}>
            RentProof
          </Text>

          <Text style={styles.subtitle}>
            Manage your properties and
            inspections.
          </Text>
        </View>
      </View>

      {/* Statistics */}

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statIcon}>
            🏠
          </Text>

          <Text style={styles.statNumber}>
            {properties.length}
          </Text>

          <Text style={styles.statLabel}>
            Properties
          </Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statIcon}>
            📋
          </Text>

          <Text style={styles.statNumber}>
            {inspections.length}
          </Text>

          <Text style={styles.statLabel}>
            Inspections
          </Text>
        </View>
      </View>

      {/* Quick Actions */}

      <Text style={styles.sectionTitle}>
        Quick Actions
      </Text>

      <View style={styles.actionsRow}>
        <Pressable
          style={styles.actionCard}
          onPress={() =>
            router.push(
              "/(drawer)/add-property"
            )
          }
        >
          <Text style={styles.actionIcon}>
            🏠
          </Text>

          <Text style={styles.actionTitle}>
            Add Property
          </Text>

          <Text style={styles.actionText}>
            Add a new property
          </Text>
        </Pressable>

        <Pressable
          style={styles.actionCard}
          onPress={() =>
            router.push(
              "/(drawer)/create-inspection"
            )
          }
        >
          <Text style={styles.actionIcon}>
            📝
          </Text>

          <Text style={styles.actionTitle}>
            New Inspection
          </Text>

          <Text style={styles.actionText}>
            Create inspection
          </Text>
        </Pressable>
      </View>

      <Pressable
        style={styles.fullAction}
        onPress={() =>
          router.push(
            "/(drawer)/inspections"
          )
        }
      >
        <View style={styles.fullActionIcon}>
          <Text>📋</Text>
        </View>

        <View style={styles.fullActionInfo}>
          <Text style={styles.fullActionTitle}>
            View All Inspections
          </Text>

          <Text style={styles.fullActionText}>
            See and manage your inspections
          </Text>
        </View>

        <Text style={styles.arrow}>
          ›
        </Text>
      </Pressable>

      {/* Recent Inspections */}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          Recent Inspections
        </Text>

        {inspections.length > 0 && (
          <Pressable
            onPress={() =>
              router.push(
                "/(drawer)/inspections"
              )
            }
          >
            <Text style={styles.viewAll}>
              View All
            </Text>
          </Pressable>
        )}
      </View>

      {inspections.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>
            📋
          </Text>

          <Text style={styles.emptyTitle}>
            No Inspections Yet
          </Text>

          <Text style={styles.emptyText}>
            Create your first inspection to
            see it here.
          </Text>
        </View>
      ) : (
        inspections
          .slice(0, 3)
          .map((inspection) => (
            <Pressable
              key={inspection._id}
              style={styles.inspectionCard}
              onPress={() =>
                router.push({
                  pathname:
                    "/(drawer)/inspection-details",
                  params: {
                    id: inspection._id,
                  },
                })
              }
            >
              <View
                style={styles.inspectionIcon}
              >
                <Text>📋</Text>
              </View>

              <View
                style={styles.inspectionInfo}
              >
                <Text
                  style={styles.inspectionTitle}
                  numberOfLines={1}
                >
                  {inspection.title}
                </Text>

                <Text
                  style={styles.propertyName}
                  numberOfLines={1}
                >
                  {inspection.property?.title ||
                    "Unknown Property"}
                </Text>

                <Text
                  style={styles.inspectionDate}
                >
                  {getInspectionDate(
                    inspection.inspectionDate
                  )}
                </Text>
              </View>

              <View
                style={[
                  styles.status,
                  getStatusStyle(
                    inspection.status
                  ),
                ]}
              >
                <Text
                  style={styles.statusText}
                >
                  {inspection.status ||
                    "Pending"}
                </Text>
              </View>
            </Pressable>
          ))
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

  header: {
    marginBottom: 22,
  },

  greeting: {
    color: "#806B5E",
    fontSize: 13,
    marginBottom: 3,
  },

  title: {
    color: "#4A3428",
    fontSize: 30,
    fontWeight: "700",
  },

  subtitle: {
    color: "#806B5E",
    fontSize: 13,
    marginTop: 5,
  },

  statsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 25,
  },

  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 13,
    padding: 17,
  },

  statIcon: {
    fontSize: 23,
    marginBottom: 7,
  },

  statNumber: {
    color: "#4A3428",
    fontSize: 25,
    fontWeight: "700",
  },

  statLabel: {
    color: "#806B5E",
    fontSize: 12,
    marginTop: 2,
  },

  sectionTitle: {
    color: "#4A3428",
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 12,
  },

  actionsRow: {
    flexDirection: "row",
    gap: 12,
  },

  actionCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 13,
    padding: 16,
  },

  actionIcon: {
    fontSize: 25,
    marginBottom: 9,
  },

  actionTitle: {
    color: "#4A3428",
    fontSize: 14,
    fontWeight: "700",
  },

  actionText: {
    color: "#806B5E",
    fontSize: 11,
    marginTop: 4,
    lineHeight: 16,
  },

  fullAction: {
    backgroundColor: "#5C4033",
    borderRadius: 13,
    padding: 15,
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
  },

  fullActionIcon: {
    width: 42,
    height: 42,
    borderRadius: 9,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  fullActionInfo: {
    flex: 1,
    marginLeft: 12,
  },

  fullActionTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },

  fullActionText: {
    color: "#E9DED6",
    fontSize: 11,
    marginTop: 3,
  },

  arrow: {
    color: "#FFFFFF",
    fontSize: 27,
    marginLeft: 5,
  },

  sectionHeader: {
    marginTop: 27,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  viewAll: {
    color: "#5C4033",
    fontSize: 12,
    fontWeight: "600",
  },

  inspectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 13,
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
  },

  inspectionIcon: {
    width: 43,
    height: 43,
    borderRadius: 9,
    backgroundColor: "#E9DED6",
    justifyContent: "center",
    alignItems: "center",
  },

  inspectionInfo: {
    flex: 1,
    marginLeft: 11,
    marginRight: 8,
  },

  inspectionTitle: {
    color: "#4A3428",
    fontSize: 14,
    fontWeight: "700",
  },

  propertyName: {
    color: "#806B5E",
    fontSize: 11,
    marginTop: 3,
  },

  inspectionDate: {
    color: "#9B8A80",
    fontSize: 10,
    marginTop: 3,
  },

  status: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 20,
  },

  pendingStatus: {
    backgroundColor: "#E9DED6",
  },

  completedStatus: {
    backgroundColor: "#DCE8DD",
  },

  cancelledStatus: {
    backgroundColor: "#F1E2DE",
  },

  statusText: {
    color: "#5C4033",
    fontSize: 9,
    fontWeight: "700",
  },

  empty: {
    backgroundColor: "#FFFFFF",
    borderRadius: 13,
    padding: 30,
    alignItems: "center",
  },

  emptyIcon: {
    fontSize: 35,
    marginBottom: 10,
  },

  emptyTitle: {
    color: "#4A3428",
    fontSize: 16,
    fontWeight: "700",
  },

  emptyText: {
    color: "#806B5E",
    fontSize: 12,
    textAlign: "center",
    marginTop: 5,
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