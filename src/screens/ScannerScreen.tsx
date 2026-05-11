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
        {/* Mode toggle */}
        <View style={styles.modeToggle}>
          <TouchableOpacity
            style={[styles.modeBtn, mode === 'barcode' && styles.modeBtnActive]}
            onPress={() => { setMode('barcode'); setScanned(false); }}
          >
            <Text style={styles.modeBtnText}>📷  Barcode</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modeBtn, mode === 'photo' && styles.modeBtnActive]}
            onPress={() => setMode('photo')}
          >
            <Text style={styles.modeBtnText}>🍽️  Food Photo</Text>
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

        {/* Bottom controls */}
        <View style={[styles.overlaySection, styles.bottomPanel]}>
          <Text style={styles.scanHint}>
            {mode === 'barcode'
              ? (scanned ? 'Code detected! Loading…' : 'Align QR code or barcode within the frame')
              : 'Point camera at a food photo or dish, then tap Identify'}
          </Text>

          <View style={styles.controlsRow}>
            <TouchableOpacity
              style={[styles.controlBtn, flashOn && styles.controlBtnActive]}
              onPress={() => setFlashOn((prev) => !prev)}
            >
              <Text style={styles.controlBtnText}>{flashOn ? '🔦 Flash On' : '🔦 Flash Off'}</Text>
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
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Full-screen loading overlay while Vision API is running */}
      {capturing && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#52B788" />
          <Text style={styles.loadingText}>Matching food image…</Text>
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
    backgroundColor: '#1B4332',
    padding: 30,
  },
  permissionEmoji: {
    fontSize: 64,
    marginBottom: 20,
  },
  permissionTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 12,
    textAlign: 'center',
  },
  permissionText: {
    fontSize: 15,
    color: '#95D5B2',
    textAlign: 'center',
    lineHeight: 23,
    marginBottom: 28,
  },
  grantButton: {
    backgroundColor: '#52B788',
    borderRadius: 16,
    paddingVertical: 15,
    paddingHorizontal: 40,
    marginBottom: 14,
    shadowColor: '#52B788',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 8,
    elevation: 5,
  },
  grantButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  cancelLink: {
    paddingVertical: 10,
  },
  cancelLinkText: {
    color: '#95D5B2',
    fontSize: 14,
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
    borderColor: '#52B788',
    borderWidth: 4,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderRightWidth: 0,
    borderBottomWidth: 0,
    borderTopLeftRadius: 4,
  },
  topRight: {
    top: 0,
    right: 0,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
    borderTopRightRadius: 4,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderRightWidth: 0,
    borderTopWidth: 0,
    borderBottomLeftRadius: 4,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderBottomRightRadius: 4,
  },
  scanningDone: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#52B788',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanningDoneText: {
    fontSize: 30,
    color: '#FFFFFF',
    fontWeight: '800',
  },
  bottomPanel: {
    flex: 0,
    paddingTop: 28,
    paddingBottom: 44,
    paddingHorizontal: 24,
    alignItems: 'center',
    minHeight: 190,
    backgroundColor: 'rgba(0,0,0,0.78)',
  },
  scanHint: {
    color: '#FFFFFF',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
    opacity: 0.9,
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 18,
  },
  controlBtn: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  controlBtnActive: {
    backgroundColor: 'rgba(82,183,136,0.35)',
    borderColor: '#52B788',
  },
  controlBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
  cancelButton: {
    paddingVertical: 12,
    paddingHorizontal: 28,
  },
  cancelButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    opacity: 0.75,
  },
  // ── Mode toggle ───────────────────────────────────────────────────
  modeToggle: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingTop: 14,
    paddingBottom: 12,
    gap: 10,
    backgroundColor: 'rgba(0,0,0,0.78)',
  },
  modeBtn: {
    paddingVertical: 9,
    paddingHorizontal: 22,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  modeBtnActive: {
    backgroundColor: '#52B788',
    borderColor: '#52B788',
  },
  modeBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  // ── Photo mode frame ─────────────────────────────────────────────
  photoFrame: {
    width: SCAN_AREA,
    height: SCAN_AREA,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#52B788',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 12,
    backgroundColor: 'transparent',
  },
  photoFrameLabel: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 13,
  },
  // ── Capture / identify button ────────────────────────────────────
  captureBtn: {
    backgroundColor: '#52B788',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 40,
    marginBottom: 14,
    minWidth: 200,
    alignItems: 'center',
    shadowColor: '#52B788',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 8,
    elevation: 5,
  },
  captureBtnDisabled: {
    opacity: 0.6,
  },
  captureBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  // ── Full-screen loading overlay ──────────────────────────────────
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 16,
    marginTop: 16,
  },
});
