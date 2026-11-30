import {
  View,
  Text,
  Pressable,
  FlatList,
  StyleSheet,
  RefreshControl,
} from "react-native";

import { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Inspections() {
  const [inspections, setInspections] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadInspections = async () => {
    try {
      const data = await AsyncStorage.getItem("inspections");

      if (data) {
        setInspections(JSON.parse(data));
      } else {
        setInspections([]);
      }
    } catch (error) {
      console.log("Error loading inspections:", error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadInspections();
    }, [])
  );

  const handleRefresh = async () => {
    setRefreshing(true);

    await loadInspections();

    setRefreshing(false);
  };

  const renderInspection = ({ item }) => {
    return (
      <View style={styles.card}>
        <View style={styles.cardContent}>
          <Text style={styles.titleText}>{item.title}</Text>

          <Text style={styles.property}>
            {item.propertyName}
          </Text>

          {item.notes ? (
            <Text style={styles.notes}>
              {item.notes}
            </Text>
          ) : null}

          <Text style={styles.date}>
            {new Date(item.createdAt).toLocaleDateString()}
          </Text>
        </View>

        <View style={styles.statusContainer}>
          <Text style={styles.status}>
            {item.status}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.heading}>Inspections</Text>

          <Text style={styles.subtitle}>
            Track your property inspections.
          </Text>
        </View>

        <Pressable
          style={styles.addButton}
          onPress={() => router.push("/create-inspection")}
        >
          <Text style={styles.addButtonText}>+ New</Text>
        </Pressable>
      </View>

      {inspections.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>
            No Inspections Yet
          </Text>

          <Text style={styles.emptyText}>
            Create your first property inspection.
          </Text>

          <Pressable
            style={styles.emptyButton}
            onPress={() => router.push("/create-inspection")}
          >
            <Text style={styles.emptyButtonText}>
              New Inspection
            </Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={inspections}
          keyExtractor={(item) => item.id}
          renderItem={renderInspection}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F3EF",
    paddingHorizontal: 20,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 20,
    paddingBottom: 15,
  },

  heading: {
    fontSize: 28,
    fontWeight: "700",
    color: "#4A3428",
  },

  subtitle: {
    fontSize: 14,
    color: "#806B5E",
    marginTop: 4,
  },

  addButton: {
    backgroundColor: "#5C4033",
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 9,
  },

  addButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },

  list: {
    paddingTop: 5,
    paddingBottom: 20,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 17,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  cardContent: {
    flex: 1,
    paddingRight: 10,
  },

  titleText: {
    fontSize: 17,
    fontWeight: "700",
    color: "#4A3428",
  },

  property: {
    fontSize: 14,
    color: "#5C4033",
    fontWeight: "600",
    marginTop: 5,
  },

  notes: {
    fontSize: 13,
    color: "#806B5E",
    marginTop: 7,
  },

  date: {
    fontSize: 12,
    color: "#9A8A80",
    marginTop: 8,
  },

  statusContainer: {
    justifyContent: "flex-start",
  },

  status: {
    fontSize: 12,
    color: "#5C4033",
    backgroundColor: "#F1E9E3",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    fontWeight: "600",
  },

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 100,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#4A3428",
  },

  emptyText: {
    fontSize: 14,
    color: "#806B5E",
    marginTop: 7,
    textAlign: "center",
  },

  emptyButton: {
    backgroundColor: "#5C4033",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 9,
    marginTop: 18,
  },

  emptyButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});