import {
    ActivityIndicator,
    Alert,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

import {
    router,
    useLocalSearchParams,
} from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";

const API_BASE_URL = "http://192.168.1.199:5000";
const API_URL = `${API_BASE_URL}/api`;

export default function InspectionDetailsScreen() {
    const { id } = useLocalSearchParams();

    const [inspection, setInspection] =
        useState(null);

    const [loading, setLoading] =
        useState(true);

    const getInspection = async () => {
        try {
            const token =
                await SecureStore.getItemAsync("token");

            if (!token) {
                router.replace("/login");
                return;
            }

            const response = await fetch(
                `${API_URL}/inspections/${id}`,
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
                    "Unable to load inspection."
                );

                return;
            }

            setInspection(data.inspection);
        } catch (error) {
            console.log(
                "Inspection details error:",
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
        getInspection();
    }, [id]);

    if (loading) {
        return (
            <View style={styles.loading}>
                <ActivityIndicator
                    size="large"
                    color="#5C4033"
                />

                <Text style={styles.loadingText}>
                    Loading inspection...
                </Text>
            </View>
        );
    }

    if (!inspection) {
        return (
            <View style={styles.loading}>
                <Text style={styles.error}>
                    Inspection not found.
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

    const inspectionDate =
        new Date(
            inspection.inspectionDate
        ).toLocaleDateString();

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

            <View style={styles.headerCard}>
                <Text style={styles.icon}>
                    📋
                </Text>

                <Text style={styles.title}>
                    {inspection.title}
                </Text>

                <Text style={styles.status}>
                    {inspection.status}
                </Text>
            </View>

            <View style={styles.card}>
                <Text style={styles.sectionTitle}>
                    Property
                </Text>

                <Text style={styles.propertyName}>
                    {inspection.property?.title ||
                        "Unknown Property"}
                </Text>

                <Text style={styles.address}>
                    {inspection.property?.address ||
                        "Address unavailable"}
                </Text>

                <Text style={styles.type}>
                    {inspection.property?.propertyType ||
                        ""}
                </Text>
            </View>

            <View style={styles.card}>
                <Text style={styles.sectionTitle}>
                    Inspection Details
                </Text>

                <View style={styles.row}>
                    <Text style={styles.label}>
                        Date
                    </Text>

                    <Text style={styles.value}>
                        {inspectionDate}
                    </Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.label}>
                        Notes
                    </Text>

                    <Text style={styles.value}>
                        {inspection.notes ||
                            "No notes added."}
                    </Text>
                </View>
            </View>

            <View style={styles.card}>
                <Text style={styles.sectionTitle}>
                    Inspection Location
                </Text>

                {inspection.latitude !== null &&
                    inspection.longitude !== null ? (
                    <>
                        <Text style={styles.location}>
                            📍{" "}
                            {inspection.locationAddress ||
                                "Location captured"}
                        </Text>

                        <Text style={styles.coordinates}>
                            Latitude:{" "}
                            {inspection.latitude.toFixed(6)}
                        </Text>

                        <Text style={styles.coordinates}>
                            Longitude:{" "}
                            {inspection.longitude.toFixed(6)}
                        </Text>
                    </>
                ) : (
                    <Text style={styles.noLocation}>
                        No location recorded.
                    </Text>
                )}
            </View>

            <View style={styles.mediaCard}>
                <Text style={styles.sectionTitle}>
                    Inspection Media
                </Text>

                <Text style={styles.mediaText}>
                    Photos and videos taken during this
                    inspection will appear here.
                </Text>

                <Pressable
                    style={styles.cameraButton}
                    onPress={() =>
                        router.push({
                            pathname:
                                "/(drawer)/inspection-camera",
                            params: {
                                id: inspection._id,
                            },
                        })
                    }
                >
                    <Text style={styles.cameraText}>
                        📷 Capture Media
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

    headerCard: {
        backgroundColor: "#5C4033",
        borderRadius: 15,
        padding: 25,
        alignItems: "center",
    },

    icon: {
        fontSize: 42,
        marginBottom: 10,
    },

    title: {
        color: "#FFFFFF",
        fontSize: 23,
        fontWeight: "700",
        textAlign: "center",
    },

    status: {
        color: "#E9DED6",
        fontSize: 12,
        fontWeight: "600",
        marginTop: 7,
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
        marginBottom: 14,
    },

    propertyName: {
        color: "#4A3428",
        fontSize: 16,
        fontWeight: "600",
    },

    address: {
        color: "#806B5E",
        fontSize: 13,
        marginTop: 5,
        lineHeight: 19,
    },

    type: {
        color: "#5C4033",
        fontSize: 12,
        marginTop: 7,
    },

    row: {
        marginBottom: 14,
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

    location: {
        color: "#5C4033",
        fontSize: 13,
        lineHeight: 19,
    },

    coordinates: {
        color: "#806B5E",
        fontSize: 12,
        marginTop: 6,
    },

    noLocation: {
        color: "#806B5E",
        fontSize: 13,
    },

    mediaCard: {
        backgroundColor: "#FFFFFF",
        borderRadius: 13,
        padding: 18,
        marginTop: 15,
    },

    mediaText: {
        color: "#806B5E",
        fontSize: 13,
        lineHeight: 19,
    },

    cameraButton: {
        backgroundColor: "#5C4033",
        height: 50,
        borderRadius: 9,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 15,
    },

    cameraText: {
        color: "#FFFFFF",
        fontSize: 14,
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

    error: {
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