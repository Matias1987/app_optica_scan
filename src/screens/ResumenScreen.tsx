import { useRef, useState } from 'react';
import { Alert, ToastAndroid } from 'react-native';
import { usePreventRemove } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Dialog, Portal, Text } from 'react-native-paper';
import { errorMessage } from '../api/client';
import { ErrorState, Layout, Section } from '../components/Layout';
import { RecetaResult } from '../components/RecetaResult';
import { useVendedores } from '../hooks/useVendedores';
import type { Routes } from '../navigation/routes';
import { confirmarOperacion } from '../services/backend';
import { useAppStore } from '../store/useAppStore';
import { buildPayload } from '../utils/payload';

export function ResumenScreen({ navigation, route }: NativeStackScreenProps<Routes, 'Resumen'>) {
  const { sucursalId, sucursalNombre, vendedorId, dniData, recetaData, resetStore } = useAppStore();
  const { items, loading, error: sellersError, refresh } = useVendedores(!route.params?.vendedorNombre);
  const nombre = route.params?.vendedorNombre ?? items.find(item => item.id === vendedorId)?.nombre;
  const [dialog, setDialog] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sendError, setSendError] = useState('');
  const locked = useRef(false);
  usePreventRemove(busy, () => {});

  async function send() {
    const current = useAppStore.getState();
    if (locked.current || current.sucursalId === null || current.vendedorId === null) return;
    locked.current = true;
    setDialog(false);
    setSendError('');
    setBusy(true);
    try {
      await confirmarOperacion(buildPayload(current.sucursalId, current.vendedorId, current.dniData, current.recetaData));
      resetStore();
      ToastAndroid.show('Operación enviada.', ToastAndroid.SHORT);
      Alert.alert('Operación confirmada', 'El servidor recibió la operación.', [
        { text: 'Aceptar', onPress: () => navigation.popTo('Inicio', { vendedor: undefined }) },
      ], { cancelable: false });
    } catch (error) {
      const message = errorMessage(error);
      setSendError(message);
      ToastAndroid.show(message, ToastAndroid.LONG);
    } finally {
      setBusy(false);
      locked.current = false;
    }
  }

  return (
    <Layout>
      {sucursalId !== null && (
        <Section title="Sucursal">
          <Text variant="titleMedium">{sucursalNombre}</Text>
          <Text>ID {sucursalId}</Text>
        </Section>
      )}
      {vendedorId !== null && (
        <Section title="Vendedor">
          <Text variant="titleMedium">{nombre ?? (loading ? 'Cargando nombre…' : 'Nombre no disponible')}</Text>
          <Text>ID {vendedorId}</Text>
          {sellersError !== '' && <ErrorState message={sellersError} retry={refresh} />}
        </Section>
      )}
      {dniData && (
        <Section title="Documento de identidad">
          <Text variant="titleMedium">{dniData.nombre} {dniData.apellido}</Text>
          <Text>DNI {dniData.numeroDocumento}</Text>
          {dniData.sexo && <Text>Sexo · {dniData.sexo}</Text>}
          {dniData.fechaNacimiento && <Text>Nacimiento · {dniData.fechaNacimiento}</Text>}
          {dniData.fechaEmision && <Text>Emisión · {dniData.fechaEmision}</Text>}
        </Section>
      )}
      {recetaData && <Section title="Receta médica"><RecetaResult data={recetaData} /></Section>}
      {sendError !== '' && <ErrorState message={sendError} />}
      <Button mode="contained" loading={busy} disabled={busy || sucursalId === null || vendedorId === null} onPress={() => setDialog(true)}>
        Confirmar y enviar
      </Button>
      <Portal>
        <Dialog visible={dialog} onDismiss={() => setDialog(false)}>
          <Dialog.Title>¿Enviar la operación?</Dialog.Title>
          <Dialog.Content><Text>Se enviarán los datos que aparecen en el resumen.</Text></Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDialog(false)}>Cancelar</Button>
            <Button onPress={send}>Enviar</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </Layout>
  );
}
