import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Image,
  Alert,
  ActivityIndicator,
  ScrollView,
} from "react-native";

import { useState } from "react";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";

export default function GalleryScreen() {
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    try {
      setLoading(true);

      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Gallery permission is required to select an image."
        );

        return;
      }

      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          aspect: [4, 3],
          quality: 0.8,
        });

      if (result.canceled) {
        return;
      }

      const selectedAsset = result.assets[0];

      if (!selectedAsset) {
        Alert.alert(
          "Error",
          "Unable to select the image."
        );

        return;
      }

      const fileSize = selectedAsset.fileSize;

      // 10 MB validation
      if (
        fileSize &&
        fileSize > 10 * 1024 * 1024
      ) {
        Alert.alert(
          "Image Too Large",
          "Please select an image smaller than 10 MB."
        );

        return;
      }

      setImage({
        uri: selectedAsset.uri,
        width: selectedAsset.width,
        height: selectedAsset.height,
        fileSize: selectedAsset.fileSize,
        type: selectedAsset.mimeType,
      });
    } catch (error) {
      console.log(
        "Image picker error:",
        error
      );

      Alert.alert(
        "Error",
        "Unable to select image."
      );
    } finally {
      setLoading(false);
    }
  };

  const removeImage = () => {
    Alert.alert(
      "Remove Image",
      "Are you sure you want to remove this image?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Remove",
          style: "destructive",
          onPress: () => setImage(null),
        },
      ]
    );
  };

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

      <Text style={styles.title}>
        Gallery
      </Text>

      <Text style={styles.subtitle}>
        Select an image from your device.
      </Text>

      <View style={styles.card}>
        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator
              size="large"
              color="#5C4033"
            />

            <Text style={styles.loadingText}>
              Selecting image...
            </Text>
          </View>
        ) : image ? (
          <>
            <Image
              source={{ uri: image.uri }}
              style={styles.image}
              resizeMode="contain"
            />

            <View style={styles.imageInfo}>
              <Text style={styles.infoTitle}>
                Selected Image
              </Text>

              <Text style={styles.infoText}>
                {image.width} × {image.height}
              </Text>

              {image.fileSize ? (
                <Text style={styles.infoText}>
                  Size:{" "}
                  {(
                    image.fileSize /
                    (1024 * 1024)
                  ).toFixed(2)}{" "}
                  MB
                </Text>
              ) : null}

              {image.type ? (
                <Text style={styles.infoText}>
                  Type: {image.type}
                </Text>
              ) : null}
            </View>

            <Pressable
              style={styles.changeButton}
              onPress={pickImage}
            >
              <Text
                style={styles.changeButtonText}
              >
                Choose Another Image
              </Text>
            </Pressable>

            <Pressable
              style={styles.removeButton}
              onPress={removeImage}
            >
              <Text
                style={styles.removeButtonText}
              >
                Remove Image
              </Text>
            </Pressable>
          </>
        ) : (
          <View style={styles.empty}>
            <Text style={styles.imageIcon}>
              🖼️
            </Text>

            <Text style={styles.emptyTitle}>
              No Image Selected
            </Text>

            <Text style={styles.emptyText}>
              Choose an image from your gallery
              to preview it here.
            </Text>
          </View>
        )}

        {!image && !loading && (
          <Pressable
            style={styles.pickButton}
            onPress={pickImage}
          >
            <Text style={styles.pickButtonText}>
              🖼️ Choose From Gallery
            </Text>
          </Pressable>
        )}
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
    fontSize: 14,
    marginTop: 5,
    marginBottom: 20,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 18,
    minHeight: 400,
  },

  empty: {
    flex: 1,
    minHeight: 300,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },

  imageIcon: {
    fontSize: 55,
    marginBottom: 15,
  },

  emptyTitle: {
    color: "#4A3428",
    fontSize: 19,
    fontWeight: "700",
  },

  emptyText: {
    color: "#806B5E",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 7,
  },

  pickButton: {
    backgroundColor: "#5C4033",
    height: 52,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },

  pickButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },

  image: {
    width: "100%",
    height: 320,
    borderRadius: 10,
    backgroundColor: "#F1ECE8",
  },

  imageInfo: {
    backgroundColor: "#F3ECE7",
    borderRadius: 9,
    padding: 13,
    marginTop: 13,
  },

  infoTitle: {
    color: "#5C4033",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 5,
  },

  infoText: {
    color: "#806B5E",
    fontSize: 12,
    marginTop: 3,
  },

  changeButton: {
    backgroundColor: "#5C4033",
    height: 48,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 13,
  },

  changeButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },

  removeButton: {
    backgroundColor: "#F1E2DE",
    height: 48,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 9,
  },

  removeButtonText: {
    color: "#7A3E32",
    fontSize: 13,
    fontWeight: "600",
  },

  loadingBox: {
    minHeight: 300,
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    color: "#806B5E",
    marginTop: 10,
    fontSize: 13,
  },
});