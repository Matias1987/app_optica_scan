import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Linking, StyleSheet, View } from 'react-native';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { deletePhoto, type CapturedPhoto } from '../utils/photo';
import { Button, Text } from 'react-native-paper';
import { Camera, useCameraDevice, useCameraPermission } from 'react-native-vision-camera';
import type { CodeScanner } from 'react-native-vision-camera';
import { theme } from '../theme/theme';
import { ErrorState } from './Layout';

type Props = { onCancel: () => void } & (
  | { onCapture: (photo: CapturedPhoto) => void; scanner?: never }
  | { scanner: CodeScanner; onCapture?: never }
);

export function CameraCapture({ onCapture, scanner, onCancel }: Props) {
  const camera = useRef<Camera>(null);
  const locked = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const active = useIsFocused();
  const [foreground, setForeground] = useState(AppState.currentState === 'active');
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');

  useFocusEffect(useCallback(() => {
    setForeground(AppState.currentState === 'active');
    const listener = AppState.addEventListener('change', state => setForeground(state === 'active'));
    return () => listener.remove();
  }, []));

  async function capture() {
    if (!onCapture || !camera.current || locked.current) return;
    locked.current = true;
    setBusy(true);
    setError('');
    try {
      const result = await camera.current.takePhoto();
      const uri = `file://${result.path}`;
      if (mounted.current) onCapture({ uri, width: result.width, height: result.height });
      else deletePhoto(uri);
    } catch {
      setError('No se pudo tomar la foto. Volvé a intentarlo.');
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }

  if (!hasPermission) {
    return (
      <>
        <Text>Habilitá la cámara para continuar.</Text>
        <Button mode="contained" onPress={async () => {
          try {
            if (!(await requestPermission())) setError('Permiso denegado. Podés habilitarlo desde Ajustes.');
          } catch {
            setError('No se pudo solicitar el permiso de cámara.');
          }
        }}>Habilitar cámara</Button>
        {error !== '' && <ErrorState message={error} retry={() => {
          void Linking.openSettings().catch(() => setError('No se pudieron abrir los ajustes.'));
        }} />}
        <Button onPress={onCancel}>Volver</Button>
      </>
    );
  }

  if (!device) return <ErrorState message="La cámara trasera no está disponible." retry={onCancel} />;

  return (
    <>
      <View style={styles.preview}>
        <Camera ref={camera} style={StyleSheet.absoluteFill} device={device} isActive={active && foreground}
          photo={!scanner} codeScanner={scanner} onInitialized={() => setReady(true)} onError={() => { setReady(false); setError('No se pudo iniciar la cámara.'); }} />
      </View>
      {error !== '' && <ErrorState message={error} />}
      {onCapture && (
        <Button mode="contained" icon="camera" disabled={!ready || busy || !foreground} loading={busy} onPress={capture}>
          Tomar foto
        </Button>
      )}
      <Button disabled={busy} onPress={onCancel}>Volver</Button>
    </>
  );
}

const styles = StyleSheet.create({
  preview: { width: '100%', aspectRatio: 3 / 4, maxHeight: 520, borderRadius: 16, overflow: 'hidden', backgroundColor: theme.colors.onSurface },
});
