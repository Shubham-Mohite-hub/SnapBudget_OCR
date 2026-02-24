import React, { useState, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import axios from 'axios';

export default function ScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [loading, setLoading] = useState(false);
  const cameraRef = useRef<any>(null);

  if (!permission) return <View />;
  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={{ textAlign: 'center', color: 'white', marginTop: 50 }}>We need camera access!</Text>
        <TouchableOpacity onPress={requestPermission} style={styles.button}>
          <Text style={styles.text}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const takePicture = async () => {
    if (cameraRef.current && !loading) {
      try {
        setLoading(true);
        const options = { quality: 0.5, base64: true };
        const photo = await cameraRef.current.takePictureAsync(options);
        await uploadImage(photo.uri);
      } catch (e) {
        Alert.alert("Error", "Camera capture failed.");
      } finally {
        setLoading(false);
      }
    }
  };

  const uploadImage = async (uri: string) => {
    const formData = new FormData();
    // @ts-ignore
    formData.append('receipt', { uri, name: 'receipt.jpg', type: 'image/jpeg' });

    try {
      // Note: Added the :5000 port which was missing earlier
      const res = await axios.post('http://192.168.1.5:5000/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      Alert.alert("OCR Success", `Merchant: ${res.data.merchant}\nAmount: ${res.data.amount}`);
    } catch (err) {
      Alert.alert("Upload Error", "Server is reachable but AI failed. Check laptop terminal.");
    }
  };

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} ref={cameraRef} />
      <View style={styles.buttonOverlay}>
        {loading ? (
          <ActivityIndicator size="large" color="white" />
        ) : (
          <TouchableOpacity style={styles.capture} onPress={takePicture} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  buttonOverlay: {
    position: 'absolute',
    bottom: 50,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  capture: { 
    width: 80, 
    height: 80, 
    borderRadius: 40, 
    backgroundColor: 'white', 
    borderWidth: 5, 
    borderColor: '#ccc' 
  },
  button: { backgroundColor: '#2196F3', padding: 15, borderRadius: 10, alignSelf: 'center', marginTop: 20 },
  text: { color: 'white', fontWeight: 'bold' }
});