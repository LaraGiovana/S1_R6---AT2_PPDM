import { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useLocation } from '../hooks/useLocation';

export default function CameraScreen() {
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const {
    hasPermission: hasLocationPermission,
    checkLocationPermission,
    requestLocationPermission,
    getCurrentLocation,
    errorMsg,
  } = useLocation();

  const [capturedPhoto, setCapturedPhoto] = useState(null);
  const [locationData, setLocationData] = useState(null);
  const [loading, setLoading] = useState(false);
  const cameraRef = useRef(null);

  useEffect(() => {
    checkLocationPermission();
  }, [checkLocationPermission]);

  if (!cameraPermission || hasLocationPermission === null) {
    return <View style={styles.centerContainer}><ActivityIndicator size="large" color="#2563EB" /></View>;
  }

  if (!cameraPermission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionText}>Acesso à câmera necessário para tirar fotos.</Text>
        <TouchableOpacity style={styles.permissionButton} onPress={requestCameraPermission}>
          <Text style={styles.buttonText}>Permitir Câmera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!hasLocationPermission) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionText}>Acesso à localização necessário para carimbar as fotos.</Text>
        <TouchableOpacity style={styles.permissionButton} onPress={requestLocationPermission}>
          <Text style={styles.buttonText}>Permitir Localização</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const takePicture = async () => {
    if (cameraRef.current && !loading) {
      setLoading(true);
      try {
        const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 });
        const locationInfo = await getCurrentLocation();

        setCapturedPhoto(photo.uri);
        setLocationData(locationInfo);
      } catch (e) {
        console.error('Erro ao capturar imagem ou localização:', e);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <View style={styles.container}>
      {capturedPhoto ? (
        <View style={styles.previewContainer}>
          <Image source={{ uri: capturedPhoto }} style={styles.previewImage} />

          <View style={styles.overlayBox}>
            {locationData?.coords ? (
              <>
                {locationData.address && (
                  <Text style={styles.addressText}>{locationData.address}</Text>
                )}
                <Text style={styles.coordsText}>
                  Lat: {locationData.coords.latitude.toFixed(6)} | Long: {locationData.coords.longitude.toFixed(6)}
                </Text>
              </>
            ) : (
              <Text style={styles.coordsText}>{errorMsg || 'Localização não disponível'}</Text>
            )}
          </View>

          <TouchableOpacity style={styles.retryButton} onPress={() => setCapturedPhoto(null)}>
            <Text style={styles.buttonText}>Tirar Outra Foto</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <CameraView style={styles.camera} ref={cameraRef} facing="back">
          <View style={styles.actionContainer}>
            <TouchableOpacity style={styles.captureButton} onPress={takePicture} disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#2563EB" />
              ) : (
                <View style={styles.captureInnerCircle} />
              )}
            </TouchableOpacity>
          </View>
        </CameraView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000000' },
  permissionContainer: {
    flex: 1,
    justify: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#FFFFFF',
  },
  permissionText: { fontSize: 16, textAlign: 'center', marginBottom: 16, color: '#374151' },
  permissionButton: { backgroundColor: '#2563EB', paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8 },
  camera: { flex: 1, justifyContent: 'flex-end' },
  actionContainer: { paddingBottom: 40, alignItems: 'center' },
  captureButton: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureInnerCircle: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#FFFFFF' },
  previewContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  previewImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  overlayBox: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    padding: 14,
    borderRadius: 8,
  },
  addressText: { color: '#FFFFFF', fontSize: 14, fontWeight: 'bold', marginBottom: 4 },
  coordsText: { color: '#E5E7EB', fontSize: 12 },
  retryButton: {
    position: 'absolute',
    bottom: 30,
    backgroundColor: '#DC2626',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  buttonText: { color: '#FFFFFF', fontWeight: 'bold' },
});