import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
  Image,
  ActivityIndicator,
} from "react-native";

import {
  CameraView,
  useCameraPermissions,
  useMicrophonePermissions,
} from "expo-camera";

import { useRef, useState } from "react";
import {
  router,
  useLocalSearchParams,
} from "expo-router";

export default function InspectionCameraScreen() {
  const { id } = useLocalSearchParams();

  const cameraRef = useRef(null);

  const [cameraPermission, requestCameraPermission] =
    useCameraPermissions();

  const [
    microphonePermission,
    requestMicrophonePermission,
  ] = useMicrophonePermissions();

  const [facing, setFacing] =
    useState("back");

  const [flash, setFlash] =
    useState("off");

  const [mode, setMode] =
    useState("photo");

  const [zoom, setZoom] =
    useState(0);

  const [media, setMedia] =
    useState(null);

  const [recording, setRecording] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  if (
    !cameraPermission ||
    !microphonePermission
  ) {
    return (
      <View style={styles.center}>
        <ActivityIndicator
          size="large"
          color="#FFFFFF"
        />
      </View>
    );
  }

  if (!cameraPermission.granted) {
    return (
      <View style={styles.permission}>
        <Text style={styles.permissionIcon}>
          📷
        </Text>

        <Text style={styles.permissionTitle}>
          Camera Permission
        </Text>

        <Text style={styles.permissionText}>
          RentProof needs camera access to
          capture inspection photos and videos.
        </Text>

        <Pressable
          style={styles.permissionButton}
          onPress={requestCameraPermission}
        >
          <Text
            style={styles.permissionButtonText}
          >
            Allow Camera
          </Text>
        </Pressable>

        <Pressable
          onPress={() => router.back()}
        >
          <Text style={styles.cancelText}>
            Go Back
          </Text>
        </Pressable>
      </View>
    );
  }

  const toggleCamera = () => {
    setFacing((current) =>
      current === "back"
        ? "front"
        : "back"
    );
  };

  const toggleFlash = () => {
    setFlash((current) =>
      current === "off"
        ? "on"
        : "off"
    );
  };

  const changeZoom = () => {
    if (zoom === 0) {
      setZoom(0.25);
    } else if (zoom === 0.25) {
      setZoom(0.5);
    } else {
      setZoom(0);
    }
  };

  const takePhoto = async () => {
    if (!cameraRef.current) {
      return;
    }

    try {
      const photo =
        await cameraRef.current.takePictureAsync();

      setMedia({
        type: "photo",
        uri: photo.uri,
      });
    } catch (error) {
      console.log(
        "Take photo error:",
        error
      );

      Alert.alert(
        "Camera Error",
        "Unable to capture photo."
      );
    }
  };

  const startRecording = async () => {
    if (!cameraRef.current) {
      return;
    }

    if (!microphonePermission.granted) {
      const permission =
        await requestMicrophonePermission();

      if (!permission.granted) {
        Alert.alert(
          "Microphone Permission",
          "Microphone permission is required for video recording."
        );

        return;
      }
    }

    try {
      setRecording(true);

      const video =
        await cameraRef.current.recordAsync();

      if (video) {
        setMedia({
          type: "video",
          uri: video.uri,
        });
      }
    } catch (error) {
      console.log(
        "Video recording error:",
        error
      );

      Alert.alert(
        "Video Error",
        "Unable to record video."
      );
    } finally {
      setRecording(false);
    }
  };

  const stopRecording = () => {
    if (!cameraRef.current) {
      return;
    }

    cameraRef.current.stopRecording();
  };

  const captureMedia = () => {
    if (mode === "photo") {
      takePhoto();
    } else {
      if (recording) {
        stopRecording();
      } else {
        startRecording();
      }
    }
  };

  const retake = () => {
    setMedia(null);
  };

  const saveMedia = async () => {
    if (!media) {
      return;
    }

    setSaving(true);

    try {
      /*
        For now we are keeping the captured
        media locally.

        Backend media upload will be added
        in the next step.
      */

      console.log(
        "Inspection ID:",
        id
      );

      console.log(
        "Media type:",
        media.type
      );

      console.log(
        "Media URI:",
        media.uri
      );

      Alert.alert(
        "Media Captured",
        `${
          media.type === "photo"
            ? "Photo"
            : "Video"
        } captured successfully!`,
        [
          {
            text: "Done",
            onPress: () =>
              router.back(),
          },
        ]
      );
    } catch (error) {
      console.log(
        "Save media error:",
        error
      );

      Alert.alert(
        "Error",
        "Unable to save media."
      );
    } finally {
      setSaving(false);
    }
  };

  if (media) {
    return (
      <View style={styles.previewScreen}>
        <View style={styles.previewHeader}>
          <Pressable
            onPress={() => router.back()}
          >
            <Text style={styles.closeText}>
              ✕
            </Text>
          </Pressable>

          <Text style={styles.previewTitle}>
            {media.type === "photo"
              ? "Photo Preview"
              : "Video Preview"}
          </Text>
        </View>

        {media.type === "photo" ? (
          <Image
            source={{ uri: media.uri }}
            style={styles.previewImage}
            resizeMode="contain"
          />
        ) : (
          <View style={styles.videoPreview}>
            <Text style={styles.videoIcon}>
              🎥
            </Text>

            <Text style={styles.videoText}>
              Video captured
            </Text>

            <Text style={styles.videoUri}>
              {media.uri}
            </Text>
          </View>
        )}

        <View style={styles.previewActions}>
          <Pressable
            style={styles.retakeButton}
            onPress={retake}
          >
            <Text
              style={styles.retakeText}
            >
              Retake
            </Text>
          </Pressable>

          <Pressable
            style={styles.saveButton}
            onPress={saveMedia}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator
                color="#FFFFFF"
              />
            ) : (
              <Text
                style={styles.saveText}
              >
                Save
              </Text>
            )}
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={styles.camera}
        facing={facing}
        flash={flash}
        zoom={zoom}
        mode={mode}
      >
        <View style={styles.topBar}>
          <Pressable
            style={styles.topButton}
            onPress={() => router.back()}
          >
            <Text style={styles.topButtonText}>
              ✕
            </Text>
          </Pressable>

          <View style={styles.topRight}>
            <Pressable
              style={styles.topButton}
              onPress={toggleFlash}
            >
              <Text style={styles.topButtonText}>
                {flash === "on"
                  ? "⚡"
                  : "⚡̸"}
              </Text>
            </Pressable>

            <Pressable
              style={styles.topButton}
              onPress={changeZoom}
            >
              <Text style={styles.topButtonText}>
                {zoom === 0
                  ? "1x"
                  : zoom === 0.25
                  ? "1.5x"
                  : "2x"}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.modeContainer}>
          <Pressable
            style={[
              styles.modeButton,
              mode === "photo" &&
                styles.activeMode,
            ]}
            onPress={() =>
              setMode("photo")
            }
          >
            <Text
              style={[
                styles.modeText,
                mode === "photo" &&
                  styles.activeModeText,
              ]}
            >
              PHOTO
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.modeButton,
              mode === "video" &&
                styles.activeMode,
            ]}
            onPress={() =>
              setMode("video")
            }
          >
            <Text
              style={[
                styles.modeText,
                mode === "video" &&
                  styles.activeModeText,
              ]}
            >
              VIDEO
            </Text>
          </Pressable>
        </View>

        <View style={styles.bottomBar}>
          <Pressable
            style={styles.flipButton}
            onPress={toggleCamera}
          >
            <Text style={styles.flipText}>
              🔄
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.captureOuter,
              recording &&
                styles.recordingOuter,
            ]}
            onPress={captureMedia}
          >
            <View
              style={[
                styles.captureInner,
                recording &&
                  styles.recordingInner,
              ]}
            />
          </Pressable>

          <View style={styles.sideSpace} />
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },

  camera: {
    flex: 1,
  },

  topBar: {
    paddingTop: 55,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  topRight: {
    flexDirection: "row",
    gap: 10,
  },

  topButton: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },

  topButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },

  modeContainer: {
    position: "absolute",
    bottom: 145,
    alignSelf: "center",
    flexDirection: "row",
    backgroundColor:
      "rgba(0,0,0,0.5)",
    borderRadius: 20,
    padding: 4,
  },

  modeButton: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 17,
  },

  activeMode: {
    backgroundColor: "#FFFFFF",
  },

  modeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
  },

  activeModeText: {
    color: "#000000",
  },

  bottomBar: {
    position: "absolute",
    bottom: 35,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },

  flipButton: {
    width: 55,
    height: 55,
    borderRadius: 28,
    backgroundColor:
      "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },

  flipText: {
    fontSize: 25,
  },

  captureOuter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 5,
    borderColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  captureInner: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: "#FFFFFF",
  },

  recordingOuter: {
    borderColor: "#FFFFFF",
  },

  recordingInner: {
    width: 30,
    height: 30,
    borderRadius: 6,
    backgroundColor: "#FFFFFF",
  },

  sideSpace: {
    width: 55,
    height: 55,
  },

  previewScreen: {
    flex: 1,
    backgroundColor: "#000000",
  },

  previewHeader: {
    height: 100,
    paddingTop: 45,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
  },

  closeText: {
    color: "#FFFFFF",
    fontSize: 22,
  },

  previewTitle: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "600",
    marginLeft: 20,
  },

  previewImage: {
    flex: 1,
    width: "100%",
  },

  videoPreview: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 30,
  },

  videoIcon: {
    fontSize: 60,
  },

  videoText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
    marginTop: 15,
  },

  videoUri: {
    color: "#AAAAAA",
    fontSize: 10,
    marginTop: 10,
    textAlign: "center",
  },

  previewActions: {
    flexDirection: "row",
    padding: 20,
    gap: 12,
  },

  retakeButton: {
    flex: 1,
    height: 52,
    borderWidth: 1,
    borderColor: "#FFFFFF",
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
  },

  retakeText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },

  saveButton: {
    flex: 1,
    height: 52,
    backgroundColor: "#5C4033",
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
  },

  saveText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },

  permission: {
    flex: 1,
    backgroundColor: "#F7F3EF",
    justifyContent: "center",
    alignItems: "center",
    padding: 30,
  },

  permissionIcon: {
    fontSize: 55,
    marginBottom: 15,
  },

  permissionTitle: {
    color: "#4A3428",
    fontSize: 23,
    fontWeight: "700",
  },

  permissionText: {
    color: "#806B5E",
    textAlign: "center",
    lineHeight: 20,
    marginTop: 8,
    marginBottom: 22,
  },

  permissionButton: {
    backgroundColor: "#5C4033",
    paddingHorizontal: 25,
    paddingVertical: 13,
    borderRadius: 9,
  },

  permissionButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },

  cancelText: {
    color: "#5C4033",
    marginTop: 18,
    fontWeight: "600",
  },

  center: {
    flex: 1,
    backgroundColor: "#000000",
    justifyContent: "center",
    alignItems: "center",
  },
});