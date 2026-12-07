import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useRef, useState } from 'react';
import { Image } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { errorMessage } from '../api/client';
import { CameraCapture } from '../components/CameraCapture';
import { Layout, Section } from '../components/Layout';
import { usePhoto } from '../hooks/usePhoto';
import type { Routes } from '../navigation/routes';
import { procesarReceta } from '../services/backend';
import { useAppStore } from '../store/useAppStore';

export function RecetaScreen({ navigation }: NativeStackScreenProps<Routes, 'Receta'>) {
  const { recetaData, setRecetaData, clearRecetaData } = useAppStore();
  const { photo, replacePhoto } = usePhoto();
  const request = useRef<AbortController | null>(null);
  const [camera, setCamera] = useState(false);
  const [busy, setBusy] = useState(false);
  const [processed, setProcessed] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => () => request.current?.abort(), []);

  async function processPhoto() {
    if (!photo || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setFeedback('');
    try {
      const data = await procesarReceta(photo, controller.signal);
      if (!controller.signal.aborted) {
        setRecetaData(data);
        setProcessed(true);
      }
    } catch (error) {
      if (!controller.signal.aborted) setFeedback(errorMessage(error));
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  return (
    <Layout>
      {camera ? (
        <CameraCapture onCancel={() => setCamera(false)} onCapture={photo => {
          replacePhoto(photo);
          clearRecetaData();
          setCamera(false);
          setProcessed(false);
          setFeedback('');
        }} />
      ) : (
        <>
          {photo && (
            <Section title="Vista previa">
              <Image source={{ uri: photo.uri }} resizeMode="contain" accessibilityLabel="Foto de la receta"
                style={{ width: '100%', height: 320, borderRadius: 12 }} />
              <Button mode="contained" loading={busy} disabled={busy} onPress={processPhoto}>
                {processed ? 'Reprocesar imagen' : 'Procesar imagen'}
              </Button>
              {!recetaData && <Button disabled={busy} onPress={() => {
                replacePhoto(null);
                setFeedback('');
              }}>Descartar imagen</Button>}
            </Section>
          )}
          <Button icon="camera" mode="outlined" disabled={busy} onPress={() => setCamera(true)}>
            {photo ? 'Reemplazar imagen' : 'Escanear receta'}
          </Button>
          {feedback !== '' && <Text accessibilityLiveRegion="polite">{feedback}</Text>}
          {recetaData && (
            <Section title="Receta médica">
              <Text accessibilityLiveRegion="polite">Receta cargada.</Text>
              <Button mode="contained" disabled={busy} onPress={() => navigation.goBack()}>
                OK
              </Button>
              <Button disabled={busy} onPress={() => {
                clearRecetaData();
                setFeedback('Resultado eliminado.');
                setProcessed(false);
              }}>Eliminar resultado</Button>
            </Section>
          )}
        </>
      )}
    </Layout>
  );
}
