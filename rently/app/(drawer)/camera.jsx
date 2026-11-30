import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
  Image,
  ActivityIndicator,
} from "react-native";

import { useRef, useState } from "react";
import {
  CameraView,
  useCameraPermissions,
} from "expo-camera";
import { router } from "expo-router";

export default function CameraScreen() {
  const [permission, requestPermission] =
    useCameraPermissions();

  const [mode, setMode] = useState("photo");
  const [facing, setFacing] = useState("back");
  const [torch, setTorch] = useState(false);
  const [zoom, setZoom] = useState(0);

  const [photo, setPhoto] = useState(null);
  const [video, setVideo] = useState(null);

  const [recording, setRecording] = useState(false);
  const [loading, setLoading] = useState(false);

  const [focusPoint, setFocusPoint] = useState(null);

  const cameraRef = useRef(null);

  if (!permission) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator
          size="large"
          color="#5C4033"
        />

        <Text style={styles.loadingText}>
          Checking camera permission...
        </Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.permissionTitle}>
          Camera Permission Required
        </Text>

        <Text style={styles.permissionText}>
          RentProof needs camera access for inspection
          photos and videos.
        </Text>

        <Pressable
          style={styles.primaryButton}
          onPress={requestPermission}
        >
          <Text style={styles.primaryButtonText}>
            Allow Camera
          </Text>
        </Pressable>

        <Pressable
          style={styles.secondaryButton}
          onPress={() => router.back()}
        >
          <Text style={styles.secondaryButtonText}>
            Go Back
          </Text>
        </Pressable>
      </View>
    );
  }

  const takePhoto = async () => {
    if (!cameraRef.current) {
      return;
    }

    setLoading(true);

    try {
      const capturedPhoto =
        await cameraRef.current.takePictureAsync();

      if (capturedPhoto) {
        setPhoto({
          uri: capturedPhoto.uri,
          time: new Date().toLocaleString(),
        });
      }
    } catch (error) {
      console.log("Photo error:", error);

      Alert.alert(
        "Camera Error",
        "Unable to capture the photo."
      );
    } finally {
      setLoading(false);
    }
  };

  const startRecording = async () => {
    if (!cameraRef.current || recording) {
      return;
    }

    setRecording(true);

    try {
      const recordedVideo =
        await cameraRef.current.recordAsync();

      if (recordedVideo) {
        setVideo({
          uri: recordedVideo.uri,
          time: new Date().toLocaleString(),
        });
      }
    } catch (error) {
      console.log("Video recording error:", error);

      Alert.alert(
        "Video Error",
        "Unable to record the video."
      );
    } finally {
      setRecording(false);
    }
  };

  const stopRecording = () => {
    if (cameraRef.current && recording) {
      cameraRef.current.stopRecording();
    }
  };

  const flipCamera = () => {
    if (recording) {
      return;
    }

    setFacing((current) =>
      current === "back" ? "front" : "back"
    );

    setFocusPoint(null);
  };

  const changeZoom = (amount) => {
    setZoom((current) => {
      const newZoom = current + amount;

      if (newZoom < 0) {
        return 0;
      }

      if (newZoom > 1) {
        return 1;
      }

      return newZoom;
    });
  };

  const handleFocus = (event) => {
    const { locationX, locationY } =
      event.nativeEvent;

    setFocusPoint({
      x: locationX,
      y: locationY,
    });
  };

  const deletePhoto = () => {
    Alert.alert(
      "Delete Photo",
      "Are you sure you want to delete this photo?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            setPhoto(null);
            setFocusPoint(null);
          },
        },
      ]
    );
  };

  const deleteVideo = () => {
    Alert.alert(
      "Delete Video",
      "Are you sure you want to delete this video?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            setVideo(null);
          },
        },
      ]
    );
  };

  const resetMedia = () => {
    setPhoto(null);
    setVideo(null);
    setFocusPoint(null);
  };

  if (photo) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>
          Photo Preview
        </Text>

        <View style={styles.previewContainer}>
          <Image
            source={{ uri: photo.uri }}
            style={styles.previewImage}
          />
        </View>

        <Text style={styles.timestamp}>
          Captured: {photo.time}
        </Text>

        <View style={styles.previewButtons}>
          <Pressable
            style={styles.secondaryButton}
            onPress={resetMedia}
          >
            <Text style={styles.secondaryButtonText}>
              Retake
            </Text>
          </Pressable>

          <Pressable
            style={styles.deleteButton}
            onPress={deletePhoto}
          >
            <Text style={styles.deleteButtonText}>
              Delete
            </Text>
          </Pressable>

          <Pressable
            style={styles.primaryButton}
            onPress={() =>
              Alert.alert(
                "Photo Ready",
                "This photo can now be attached to an inspection."
              )
            }
          >
            <Text style={styles.primaryButtonText}>
              Use Photo
            </Text>
          </Pressable>
        </View>

        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>
            Back
          </Text>
        </Pressable>
      </View>
    );
  }

  if (video) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>
          Video Recorded
        </Text>

        <View style={styles.videoPreview}>
          <Text style={styles.videoIcon}>
            ▶
          </Text>

          <Text style={styles.videoText}>
            Video captured successfully
          </Text>
        </View>

        <Text style={styles.timestamp}>
          Recorded: {video.time}
        </Text>

        <Text style={styles.videoPath}>
          Video file is ready for upload.
        </Text>

        <View style={styles.previewButtons}>
          <Pressable
            style={styles.secondaryButton}
            onPress={resetMedia}
          >
            <Text style={styles.secondaryButtonText}>
              Record Again
            </Text>
          </Pressable>

          <Pressable
            style={styles.deleteButton}
            onPress={deleteVideo}
          >
            <Text style={styles.deleteButtonText}>
              Delete
            </Text>
          </Pressable>

          <Pressable
            style={styles.primaryButton}
            onPress={() =>
              Alert.alert(
                "Video Ready",
                "This video can now be attached to an inspection."
              )
            }
          >
            <Text style={styles.primaryButtonText}>
              Use Video
            </Text>
          </Pressable>
        </View>

        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backButtonText}>
            Back
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Inspection Camera
      </Text>

      {/* PHOTO / VIDEO SWITCH */}
      <View style={styles.modeContainer}>
        <Pressable
          style={[
            styles.modeButton,
            mode === "photo" &&
              styles.activeModeButton,
          ]}
          onPress={() => {
            if (!recording) {
              setMode("photo");
            }
          }}
        >
          <Text
            style={[
              styles.modeText,
              mode === "photo" &&
                styles.activeModeText,
            ]}
          >
            Photo
          </Text>
        </Pressable>

        <Pressable
          style={[
            styles.modeButton,
            mode === "video" &&
              styles.activeModeButton,
          ]}
          onPress={() => {
            if (!recording) {
              setMode("video");
            }
          }}
        >
          <Text
            style={[
              styles.modeText,
              mode === "video" &&
                styles.activeModeText,
            ]}
          >
            Video
          </Text>
        </Pressable>
      </View>

      <View
        style={styles.cameraContainer}
        onStartShouldSetResponder={() => true}
        onResponderRelease={handleFocus}
      >
        <CameraView
          ref={cameraRef}
          style={styles.camera}
          facing={facing}
          enableTorch={torch}
          zoom={zoom}
          mode={mode}
        />

        {focusPoint && (
          <View
            pointerEvents="none"
            style={[
              styles.focusBox,
              {
                left: focusPoint.x - 25,
                top: focusPoint.y - 25,
              },
            ]}
          />
        )}

        <View style={styles.zoomIndicator}>
          <Text style={styles.zoomText}>
            Zoom: {Math.round(zoom * 100)}%
          </Text>
        </View>

        <View style={styles.zoomControls}>
          <Pressable
            style={styles.zoomButton}
            onPress={() => changeZoom(-0.1)}
          >
            <Text style={styles.zoomButtonText}>
              −
            </Text>
          </Pressable>

          <Pressable
            style={styles.zoomButton}
            onPress={() => setZoom(0)}
          >
            <Text style={styles.zoomButtonText}>
              1x
            </Text>
          </Pressable>

          <Pressable
            style={styles.zoomButton}
            onPress={() => changeZoom(0.1)}
          >
            <Text style={styles.zoomButtonText}>
              +
            </Text>
          </Pressable>
        </View>
      </View>

      <Text style={styles.focusHint}>
        Tap the camera to focus
      </Text>

      <View style={styles.controls}>
        <Pressable
          style={[
            styles.controlButton,
            recording && styles.disabledButton,
          ]}
          onPress={flipCamera}
        >
          <Text style={styles.controlText}>
            Flip
          </Text>
        </Pressable>

        {/* MAIN CAMERA BUTTON */}
        <Pressable
          style={[
            styles.captureButton,
            recording && styles.recordingButton,
          ]}
          onPress={
            mode === "photo"
              ? takePhoto
              : recording
              ? stopRecording
              : startRecording
          }
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator
              size="small"
              color="#FFFFFF"
            />
          ) : mode === "video" && recording ? (
            <View style={styles.stopInner} />
          ) : (
            <View
              style={[
                styles.captureInner,
                mode === "video" &&
                  styles.videoCaptureInner,
              ]}
            />
          )}
        </Pressable>

        <Pressable
          style={[
            styles.controlButton,
            recording && styles.disabledButton,
          ]}
          onPress={() => {
            if (!recording) {
              setTorch(!torch);
            }
          }}
        >
          <Text style={styles.controlText}>
            {torch ? "Flash On" : "Flash Off"}
          </Text>
        </Pressable>
      </View>

      {recording && (
        <Text style={styles.recordingText}>
          ● Recording... Press the button to stop
        </Text>
      )}

      <Pressable
        style={styles.backButton}
        onPress={() => {
          if (recording) {
            stopRecording();
          } else {
            router.back();
          }
        }}
      >
        <Text style={styles.backButtonText}>
          Back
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
    padding: 25,
  },

  loadingText: {
    color: "#806B5E",
    fontSize: 15,
    marginTop: 10,
  },

  permissionTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#4A3428",
    textAlign: "center",
  },

  permissionText: {
    fontSize: 14,
    color: "#806B5E",
    textAlign: "center",
    marginTop: 10,
    marginBottom: 25,
  },

  title: {
    fontSize: 27,
    fontWeight: "700",
    color: "#4A3428",
    marginTop: 8,
    marginBottom: 12,
  },

  modeContainer: {
    flexDirection: "row",
    backgroundColor: "#E8DED7",
    borderRadius: 10,
    padding: 3,
    marginBottom: 10,
  },

  modeButton: {
    flex: 1,
    paddingVertical: 9,
    alignItems: "center",
    borderRadius: 8,
  },

  activeModeButton: {
    backgroundColor: "#5C4033",
  },

  modeText: {
    color: "#806B5E",
    fontWeight: "600",
  },

  activeModeText: {
    color: "#FFFFFF",
  },

  cameraContainer: {
    flex: 1,
    borderRadius: 15,
    overflow: "hidden",
    backgroundColor: "#000000",
    position: "relative",
  },

  camera: {
    flex: 1,
  },

  focusBox: {
    position: "absolute",
    width: 50,
    height: 50,
    borderWidth: 2,
    borderColor: "#FFFFFF",
    borderRadius: 5,
  },

  zoomIndicator: {
    position: "absolute",
    top: 15,
    alignSelf: "center",
    backgroundColor: "rgba(0,0,0,0.55)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },

  zoomText: {
    color: "#FFFFFF",
    fontSize: 12,
  },

  zoomControls: {
    position: "absolute",
    bottom: 15,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },

  zoomButton: {
    width: 42,
    height: 36,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },

  zoomButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
  },

  focusHint: {
    textAlign: "center",
    fontSize: 12,
    color: "#806B5E",
    marginTop: 6,
  },

  controls: {
    height: 90,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },

  controlButton: {
    backgroundColor: "#5C4033",
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 9,
  },

  disabledButton: {
    opacity: 0.5,
  },

  controlText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 13,
  },

  captureButton: {
    width: 65,
    height: 65,
    borderRadius: 33,
    borderWidth: 4,
    borderColor: "#5C4033",
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },

  recordingButton: {
    borderColor: "#7A3E32",
  },

  captureInner: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#5C4033",
  },

  videoCaptureInner: {
    borderRadius: 8,
  },

  stopInner: {
    width: 25,
    height: 25,
    borderRadius: 5,
    backgroundColor: "#7A3E32",
  },

  recordingText: {
    color: "#7A3E32",
    textAlign: "center",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 7,
  },

  previewContainer: {
    flex: 1,
    backgroundColor: "#000000",
    borderRadius: 15,
    overflow: "hidden",
  },

  previewImage: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },

  timestamp: {
    color: "#806B5E",
    fontSize: 12,
    textAlign: "center",
    marginVertical: 8,
  },

  videoPreview: {
    flex: 1,
    backgroundColor: "#2E2521",
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
  },

  videoIcon: {
    fontSize: 55,
    color: "#FFFFFF",
  },

  videoText: {
    color: "#FFFFFF",
    fontSize: 16,
    marginTop: 15,
    fontWeight: "600",
  },

  videoPath: {
    color: "#806B5E",
    textAlign: "center",
    fontSize: 12,
    marginBottom: 8,
  },

  previewButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  primaryButton: {
    backgroundColor: "#5C4033",
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 10,
  },

  primaryButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },

  secondaryButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D8CCC4",
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 10,
  },

  secondaryButtonText: {
    color: "#5C4033",
    fontWeight: "600",
  },

  deleteButton: {
    backgroundColor: "#E8D8D3",
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 10,
  },

  deleteButtonText: {
    color: "#7A3E32",
    fontWeight: "600",
  },

  backButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D8CCC4",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },

  backButtonText: {
    color: "#5C4033",
    fontWeight: "600",
  },
});