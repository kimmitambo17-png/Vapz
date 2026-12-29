import React, { useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, BORDER_RADIUS, SHADOW } from '@/constants/colors';
import { baseStyles, TYPOGRAPHY } from '@/constants/theme';
import { impactAsync } from '@/utils/haptics';

type Props = { onScanned: (code: string) => void };

export function QRScanner({ onScanned }: Props) {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = React.useState<string | null>(null);

  const handleBarCodeScanned = useCallback(({ data }: { data: string }) => {
    if (scanned) return;
    if (!/^\d{4}$/.test(data)) return;
    setScanned(data);
    void impactAsync('Light');
    void onScanned(data);
  }, [scanned, onScanned]);

  if (permission === null) {
    return (
      <SafeAreaView style={baseStyles.screen}>
        <View style={styles.center}>
          <TouchableOpacity style={[styles.button, { backgroundColor: COLORS.indigo }]} onPress={() => void requestPermission()} activeOpacity={0.8}>
            <Text style={TYPOGRAPHY.button}>Grant Camera Access</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }
  if (permission && !permission.granted) {
    return (
      <SafeAreaView style={baseStyles.screen}>
        <View style={styles.center}>
          <Text style={TYPOGRAPHY.headingMedium}>Camera access needed</Text>
          <Text style={TYPOGRAPHY.bodyMedium}>Allow camera access to scan room QR codes.</Text>
          <TouchableOpacity style={[styles.button, { backgroundColor: COLORS.indigo }]} onPress={() => void requestPermission()} activeOpacity={0.8}>
            <Text style={TYPOGRAPHY.button}>Try again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <CameraView style={styles.camera} onBarcodeScanned={handleBarCodeScanned}>
        <View style={styles.overlay}>
          <View style={styles.frame}>
            <View style={styles.corner} />
            <View style={styles.corner} />
            <View style={styles.corner} />
            <View style={styles.corner} />
          </View>
          <TouchableOpacity style={[styles.button, { backgroundColor: 'rgba(0,0,0,0.6)' }]} onPress={() => { setScanned(null); router.back(); }} activeOpacity={0.8}>
            <Text style={TYPOGRAPHY.button}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </CameraView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: SPACING.lg },
  camera: { flex: 1 },
  overlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    padding: SPACING.lg, justifyContent: 'center', alignItems: 'center',
  },
  frame: {
    width: 260, height: 260, borderWidth: 2, borderColor: COLORS.coral,
    borderRadius: BORDER_RADIUS.lg, overflow: 'hidden',
  },
  corner: { position: 'absolute', width: 30, height: 30 },
  button: {
    marginTop: SPACING.md, borderRadius: BORDER_RADIUS.pill,
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md,
    alignItems: 'center', ...SHADOW.medium,
  },
});