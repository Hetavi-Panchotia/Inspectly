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

import { router, useFocusEffect } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useCallback, useState } from "react";

const API_BASE_URL = "http://192.168.1.199:5000";
const API_URL = `${API_BASE_URL}/api`;

export default function PropertiesScreen() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] =
    useState(false);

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
          method: "GET",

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
            "Unable to fetch properties."
        );

        return;
      }

      setProperties(data.properties || []);
    } catch (error) {
      console.log(
        "Get properties error:",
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
      getProperties();
    }, [])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    getProperties();
  };

  const deleteProperty = async (id) => {
    Alert.alert(
      "Delete Property",
      "Are you sure you want to delete this property?",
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
                `${API_URL}/properties/${id}`,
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
                    "Unable to delete property."
                );

                return;
              }

              Alert.alert(
                "Deleted",
                "Property deleted successfully."
              );

              getProperties();
            } catch (error) {
              console.log(
                "Delete error:",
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

  const renderProperty = ({ item }) => {
    return (
      <View style={styles.propertyCard}>
        <View style={styles.propertyHeader}>
          <View style={styles.iconBox}>
            <Text style={styles.iconText}>
              🏠
            </Text>
          </View>

          <View style={styles.propertyInfo}>
            <Text style={styles.propertyTitle}>
              {item.title}
            </Text>

            <Text style={styles.propertyType}>
              {item.propertyType}
            </Text>
          </View>
        </View>

        <Text style={styles.address}>
          {item.address}
        </Text>

        <Text style={styles.rent}>
          ₹{item.rent}
          <Text style={styles.rentLabel}>
            {" "}
            / month
          </Text>
        </Text>

        {item.description ? (
          <Text
            style={styles.description}
            numberOfLines={2}
          >
            {item.description}
          </Text>
        ) : null}

        <View style={styles.actions}>
          <Pressable
            style={styles.viewButton}
            onPress={() =>
              router.push({
                pathname:
                  "/(drawer)/property-details",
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
            style={styles.editButton}
            onPress={() =>
              router.push({
                pathname:
                  "/(drawer)/edit-property",
                params: {
                  id: item._id,
                },
              })
            }
          >
            <Text style={styles.editText}>
              Edit
            </Text>
          </Pressable>

          <Pressable
            style={styles.deleteButton}
            onPress={() =>
              deleteProperty(item._id)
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

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>
            My Properties
          </Text>

          <Text style={styles.subtitle}>
            Manage your rental properties.
          </Text>
        </View>

        <Pressable
          style={styles.addButton}
          onPress={() =>
            router.push(
              "/(drawer)/add-property"
            )
          }
        >
          <Text style={styles.addText}>
            + Add
          </Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator
            size="large"
            color="#5C4033"
          />

          <Text style={styles.loadingText}>
            Loading properties...
          </Text>
        </View>
      ) : (
        <FlatList
          data={properties}
          keyExtractor={(item) => item._id}
          renderItem={renderProperty}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
            />
          }
          contentContainerStyle={
            properties.length === 0
              ? styles.emptyContainer
              : styles.list
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>
                🏠
              </Text>

              <Text style={styles.emptyTitle}>
                No Properties Yet
              </Text>

              <Text style={styles.emptyText}>
                Add your first property to start
                managing your rental inspections.
              </Text>

              <Pressable
                style={styles.emptyButton}
                onPress={() =>
                  router.push(
                    "/(drawer)/add-property"
                  )
                }
              >
                <Text
                  style={styles.emptyButtonText}
                >
                  Add Property
                </Text>
              </Pressable>
            </View>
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
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    paddingBottom: 12,
  },

  title: {
    fontSize: 27,
    fontWeight: "700",
    color: "#4A3428",
  },

  subtitle: {
    fontSize: 13,
    color: "#806B5E",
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

  propertyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 13,
    padding: 17,
    marginBottom: 15,
  },

  propertyHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  iconBox: {
    width: 45,
    height: 45,
    borderRadius: 10,
    backgroundColor: "#E9DED6",
    justifyContent: "center",
    alignItems: "center",
  },

  iconText: {
    fontSize: 22,
  },

  propertyInfo: {
    flex: 1,
    marginLeft: 12,
  },

  propertyTitle: {
    color: "#4A3428",
    fontSize: 17,
    fontWeight: "700",
  },

  propertyType: {
    color: "#806B5E",
    fontSize: 12,
    marginTop: 3,
  },

  address: {
    color: "#5C4033",
    fontSize: 13,
    lineHeight: 19,
    marginTop: 14,
  },

  rent: {
    color: "#4A3428",
    fontSize: 18,
    fontWeight: "700",
    marginTop: 12,
  },

  rentLabel: {
    color: "#806B5E",
    fontSize: 12,
    fontWeight: "400",
  },

  description: {
    color: "#806B5E",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
  },

  actions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 15,
  },

  viewButton: {
    flex: 1,
    backgroundColor: "#5C4033",
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: "center",
  },

  viewText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },

  editButton: {
    flex: 1,
    backgroundColor: "#E9DED6",
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: "center",
  },

  editText: {
    color: "#5C4033",
    fontWeight: "600",
  },

  deleteButton: {
    flex: 1,
    backgroundColor: "#F1E2DE",
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: "center",
  },

  deleteText: {
    color: "#7A3E32",
    fontWeight: "600",
  },

  loading: {
    flex: 1,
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