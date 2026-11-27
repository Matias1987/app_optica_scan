import { useEffect, useRef, useState } from 'react';
import { Image } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { errorMessage } from '../api/client';
import { CameraCapture } from '../components/CameraCapture';
import { Layout, Section } from '../components/Layout';
import { RecetaResult } from '../components/RecetaResult';
import { usePhoto } from '../hooks/usePhoto';
import { procesarReceta } from '../services/backend';
import { useAppStore } from '../store/useAppStore';

export function RecetaScreen() {
  const { recetaData, setRecetaData, clearRecetaData } = useAppStore();
  const { uri, replacePhoto } = usePhoto();
  const request = useRef<AbortController | null>(null);
  const [camera, setCamera] = useState(false);
  const [busy, setBusy] = useState(false);
  const [processed, setProcessed] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => () => request.current?.abort(), []);

  async function processPhoto() {
    if (!uri || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setFeedback('');
    try {
      const data = await procesarReceta(uri, controller.signal);
      if (!controller.signal.aborted) {
        setRecetaData(data);
        setProcessed(true);
        setFeedback('Receta procesada y guardada.');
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
          {uri && (
            <Section title="Vista previa">
              <Image source={{ uri }} resizeMode="contain" accessibilityLabel="Foto de la receta"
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
            {uri ? 'Reemplazar imagen' : 'Escanear receta'}
          </Button>
          {feedback !== '' && <Text accessibilityLiveRegion="polite">{feedback}</Text>}
          {recetaData && (
            <Section title="Resultado guardado">
              <RecetaResult data={recetaData} />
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
