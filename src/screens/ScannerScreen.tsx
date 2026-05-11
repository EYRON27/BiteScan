import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Vibration,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { getFoodById } from '../data/foodDatabase';
import { findBestLocalMatch } from '../services/imageHash';

type ScannerScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Scanner'>;
};

const { width, height } = Dimensions.get('window');
const SCAN_AREA = width * 0.7;

export default function ScannerScreen({ navigation }: ScannerScreenProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [flashOn, setFlashOn] = useState(false);
  const [mode, setMode] = useState<'barcode' | 'photo'>('barcode');
  const [capturing, setCapturing] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  useEffect(() => {
    if (permission && !permission.granted && !permission.canAskAgain) {
      Alert.alert(
        'Camera Permission Required',
        'Please enable camera access in your device settings to use the scanner.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    }
  }, [permission]);

  const handleBarCodeScanned = ({ type, data }: BarcodeScanningResult) => {
    if (scanned) return;

    // Silently ignore QR codes that are clearly not food codes
    // (URLs, links, deep-links like exp://, http://, etc.)
    if (/^(https?|exp|mailto|tel|sms|geo):\/\//i.test(data) || data.startsWith('www.')) {
      return;
    }

    setScanned(true);
    Vibration.vibrate(100);

    const food = getFoodById(data);

    if (food) {
      navigation.replace('FoodDetail', { foodId: data });
    } else {
      Alert.alert(
        'Not Recognized',
        `The scanned code "${data}" is not in the BiteScan database.\n\nMake sure you are scanning a valid BiteScan QR code.`,
        [
          {
            text: 'Scan Again',
            onPress: () => setScanned(false),
          },
          {
            text: 'Browse Database',
            onPress: () => navigation.replace('Database'),
          },
        ]
      );
    }
  };

  const capturePhoto = async () => {
    console.log('[Scanner] capturePhoto called, ref:', !!cameraRef.current, 'capturing:', capturing);
    if (!cameraRef.current) {
      Alert.alert('Camera Error', 'Camera is not ready. Please wait a moment and try again.');
      return;
    }
    if (capturing) return;
    setCapturing(true);
    try {
      console.log('[Scanner] Taking picture...');
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.6 });
      console.log('[Scanner] Photo taken, uri:', photo?.uri?.substring(0, 80));
      if (!photo?.uri) throw new Error('No image data captured.');

      // Use local image hash matching (fully offline)
      console.log('[Scanner] Starting local match...');
      const match = await findBestLocalMatch(photo.uri);
      console.log('[Scanner] Match result:', match?.food?.name, 'confidence:', match?.confidence);

      if (match) {
        Vibration.vibrate(100);
        navigation.replace('FoodDetail', { foodId: match.food.id });
      } else {
        Alert.alert(
          'Food Not Recognized',
          'Could not match this food to any item in the database. Try a clearer, well-lit photo of a known dish — or browse the database manually.',
          [
            { text: 'Try Again' },
            { text: 'Browse Database', onPress: () => navigation.replace('Database') },
          ]
        );
      }
    } catch (err: any) {
      console.error('[Scanner] capturePhoto error:', err);
      Alert.alert(
        'Recognition Error',
        err?.message ?? 'Something went wrong while identifying the food.'
      );
    } finally {
      setCapturing(false);
    }
  };

  if (!permission) {
    return (
      <View style={styles.centeredContainer}>
        <Text style={styles.permissionText}>Requesting camera permission…</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.centeredContainer}>
        <Text style={styles.permissionEmoji}>📷</Text>
        <Text style={styles.permissionTitle}>Camera Access Needed</Text>
        <Text style={styles.permissionText}>
          BiteScan needs your camera to scan QR codes and barcodes on food items.
        </Text>
        <TouchableOpacity style={styles.grantButton} onPress={requestPermission}>
          <Text style={styles.grantButtonText}>Grant Camera Access</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.cancelLink} onPress={() => navigation.goBack()}>
          <Text style={styles.cancelLinkText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={StyleSheet.absoluteFillObject}
        facing="back"
        enableTorch={flashOn}
        barcodeScannerSettings={
          mode === 'barcode'
            ? {
                barcodeTypes: [
                  'qr', 'ean13', 'ean8', 'upc_a', 'upc_e',
                  'code128', 'code39', 'pdf417', 'aztec', 'datamatrix',
                ],
              }
            : undefined
        }
        onBarcodeScanned={mode === 'barcode' && !scanned ? handleBarCodeScanned : undefined}
      />

      {/* Dark overlay */}
      <View style={styles.overlay}>
        {/* MIT App Inventor-style mode toggle — blocky tab buttons */}
        <View style={styles.modeToggle}>
          <TouchableOpacity
            style={[styles.modeBtn, mode === 'barcode' && styles.modeBtnActive]}
            onPress={() => { setMode('barcode'); setScanned(false); }}
          >
            <Text style={[styles.modeBtnText, mode === 'barcode' && styles.modeBtnTextActive]}>
              📷  Barcode
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modeBtn, mode === 'photo' && styles.modeBtnActive]}
            onPress={() => setMode('photo')}
          >
            <Text style={[styles.modeBtnText, mode === 'photo' && styles.modeBtnTextActive]}>
              🍽️  Food Photo
            </Text>
          </TouchableOpacity>
        </View>

        {/* Top spacer */}
        <View style={[styles.overlaySection, { height: (height - SCAN_AREA) / 2 - 80 }]} />

        {/* Middle row: scan/photo frame */}
        <View style={styles.middleRow}>
          <View style={styles.overlaySection} />
          {mode === 'barcode' ? (
            <View style={styles.scanFrame}>
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
              {scanned && (
                <View style={styles.scanningDone}>
                  <Text style={styles.scanningDoneText}>✓</Text>
                </View>
              )}
            </View>
          ) : (
            <View style={styles.photoFrame}>
              <Text style={styles.photoFrameLabel}>Point at food</Text>
            </View>
          )}
          <View style={styles.overlaySection} />
        </View>

        {/* Bottom controls — MIT App Inventor rectangular button panel */}
        <View style={[styles.overlaySection, styles.bottomPanel]}>
          {/* Status label — MIT App Inventor plain text label */}
          <View style={styles.statusLabel}>
            <Text style={styles.scanHint}>
              {mode === 'barcode'
                ? (scanned ? '✓ Code detected! Loading…' : 'Align QR code or barcode within the frame')
                : 'Point camera at a food photo or dish, then tap Identify'}
            </Text>
          </View>

          {/* Control buttons row */}
          <View style={styles.controlsRow}>
            <TouchableOpacity
              style={[styles.controlBtn, flashOn && styles.controlBtnActive]}
              onPress={() => setFlashOn((prev) => !prev)}
            >
              <Text style={styles.controlBtnText}>{flashOn ? '🔦 Flash ON' : '🔦 Flash OFF'}</Text>
            </TouchableOpacity>
            {mode === 'barcode' && scanned && (
              <TouchableOpacity style={styles.controlBtn} onPress={() => setScanned(false)}>
                <Text style={styles.controlBtnText}>🔄 Scan Again</Text>
              </TouchableOpacity>
            )}
          </View>

          {mode === 'photo' && (
            <TouchableOpacity
              style={[styles.captureBtn, capturing && styles.captureBtnDisabled]}
              onPress={capturePhoto}
              disabled={capturing}
            >
              {capturing ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.captureBtnText}>🍽️  Identify Food</Text>
              )}
            </TouchableOpacity>
          )}

          <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.goBack()}>
            <Text style={styles.cancelButtonText}>✕  Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Full-screen loading overlay while image matching is running */}
      {capturing && (
        <View style={styles.loadingOverlay}>
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#006B3C" />
            <Text style={styles.loadingText}>Matching food image…</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  centeredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#E8E8E8',
    padding: 30,
  },
  permissionEmoji: {
    fontSize: 56,
    marginBottom: 16,
  },
  permissionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#222222',
    marginBottom: 12,
    textAlign: 'center',
  },
  permissionText: {
    fontSize: 14,
    color: '#444444',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  grantButton: {
    backgroundColor: '#006B3C',
    borderWidth: 2,
    borderColor: '#004D2B',
    borderRadius: 4,
    paddingVertical: 14,
    paddingHorizontal: 36,
    marginBottom: 12,
  },
  grantButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  cancelLink: {
    paddingVertical: 10,
    borderWidth: 2,
    borderColor: '#AAAAAA',
    paddingHorizontal: 24,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
  cancelLinkText: {
    color: '#444444',
    fontSize: 14,
    fontWeight: 'bold',
  },

  overlay: {
    flex: 1,
    flexDirection: 'column',
  },
  overlaySection: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
  },
  middleRow: {
    flexDirection: 'row',
    height: SCAN_AREA,
  },
  scanFrame: {
    width: SCAN_AREA,
    height: SCAN_AREA,
    backgroundColor: 'transparent',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  corner: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderColor: '#FFFFFF',
    borderWidth: 4,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
  },
  scanningDone: {
    width: 60,
    height: 60,
    borderRadius: 0,
    backgroundColor: '#006B3C',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanningDoneText: {
    fontSize: 30,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  // MIT App Inventor mode toggle — tab-style rectangular buttons
  modeToggle: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.88)',
    borderBottomWidth: 2,
    borderBottomColor: '#444444',
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#444444',
    backgroundColor: '#2A2A2A',
  },
  modeBtnActive: {
    backgroundColor: '#006B3C',
    borderBottomWidth: 3,
    borderBottomColor: '#FFFFFF',
  },
  modeBtnText: {
    color: '#AAAAAA',
    fontSize: 14,
    fontWeight: 'bold',
  },
  modeBtnTextActive: {
    color: '#FFFFFF',
  },

  // Photo frame
  photoFrame: {
    width: SCAN_AREA,
    height: SCAN_AREA,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 12,
    backgroundColor: 'transparent',
  },
  photoFrameLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    fontWeight: 'bold',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },

  // Bottom control panel — MIT App Inventor dark panel with rectangular buttons
  bottomPanel: {
    flex: 0,
    paddingTop: 16,
    paddingBottom: 36,
    paddingHorizontal: 16,
    alignItems: 'center',
    minHeight: 200,
    backgroundColor: 'rgba(0,0,0,0.88)',
    borderTopWidth: 2,
    borderTopColor: '#444444',
  },
  statusLabel: {
    width: '100%',
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#444444',
    padding: 10,
    marginBottom: 14,
    borderRadius: 2,
  },
  scanHint: {
    color: '#DDDDDD',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    fontWeight: '600',
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  controlBtn: {
    backgroundColor: '#2A2A2A',
    borderWidth: 2,
    borderColor: '#555555',
    borderRadius: 2,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  controlBtnActive: {
    backgroundColor: '#006B3C',
    borderColor: '#004D2B',
  },
  controlBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  captureBtn: {
    backgroundColor: '#006B3C',
    borderWidth: 2,
    borderColor: '#004D2B',
    borderRadius: 4,
    paddingVertical: 14,
    paddingHorizontal: 40,
    marginBottom: 12,
    minWidth: 200,
    alignItems: 'center',
  },
  captureBtnDisabled: {
    opacity: 0.6,
  },
  captureBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancelButton: {
    paddingVertical: 10,
    paddingHorizontal: 28,
    borderWidth: 2,
    borderColor: '#555555',
    borderRadius: 2,
    backgroundColor: '#2A2A2A',
  },
  cancelButtonText: {
    color: '#DDDDDD',
    fontSize: 14,
    fontWeight: 'bold',
  },

  // Loading overlay — MIT App Inventor modal dialog style
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.80)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  loadingBox: {
    backgroundColor: '#F5F5F5',
    borderWidth: 3,
    borderColor: '#CCCCCC',
    borderRadius: 2,
    paddingHorizontal: 40,
    paddingVertical: 28,
    alignItems: 'center',
    minWidth: 200,
  },
  loadingText: {
    color: '#222222',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 14,
  },
});
