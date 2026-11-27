import { useEffect, useState } from 'react';
import { ScrollView } from 'react-native';
import { ActivityIndicator, Button, Dialog, List, Portal, Text } from 'react-native-paper';
import { useSucursales } from '../hooks/useSucursales';
import { useAppStore } from '../store/useAppStore';
import { Section } from './Layout';

export function SucursalSelector() {
  const { sucursalId, sucursalNombre, sucursalLista, sucursalStorageError, restoreSucursal, setSucursal } = useAppStore();
  const { items, loading, error, refresh } = useSucursales();
  const [visible, setVisible] = useState(false);

  useEffect(() => { void restoreSucursal(); }, [restoreSucursal]);

  return (
    <Section title="Sucursal">
      <Button mode="outlined" icon="store-outline" onPress={() => setVisible(true)}
        accessibilityLabel={sucursalNombre ? `Sucursal: ${sucursalNombre}` : 'Seleccionar sucursal'}>
        {sucursalNombre ?? (sucursalLista ? 'Seleccionar sucursal' : 'Recuperando selección…')}
      </Button>
      {sucursalStorageError === 'read' && (
        <>
          <Text accessibilityRole="alert">No se pudo recuperar la última sucursal.</Text>
          <Button onPress={() => { void restoreSucursal(); }}>Reintentar</Button>
        </>
      )}
      {sucursalStorageError === 'write' && sucursalId !== null && sucursalNombre !== null && (
        <>
          <Text accessibilityRole="alert">La sucursal está seleccionada. No se pudo guardar para el próximo inicio.</Text>
          <Button onPress={() => setSucursal({ id: sucursalId, nombre: sucursalNombre })}>Guardar de nuevo</Button>
        </>
      )}
      <Portal>
        <Dialog visible={visible} onDismiss={() => setVisible(false)}>
          <Dialog.Title>Seleccionar sucursal</Dialog.Title>
          <Dialog.ScrollArea>
            <ScrollView style={{ maxHeight: 320 }}>
              {loading && <ActivityIndicator accessibilityLabel="Cargando sucursales" />}
              {!!error && <Text accessibilityRole="alert">{error}</Text>}
              {!loading && !error && !items.length && <Text>No hay sucursales disponibles.</Text>}
              {items.map(item => (
                <List.Item key={item.id} title={item.nombre} titleNumberOfLines={2}
                  accessibilityRole="radio" accessibilityState={{ checked: item.id === sucursalId }}
                  right={props => <List.Icon {...props} icon={item.id === sucursalId ? 'radiobox-marked' : 'radiobox-blank'} />}
                  onPress={() => {
                    setSucursal(item);
                    setVisible(false);
                  }} />
              ))}
            </ScrollView>
          </Dialog.ScrollArea>
          <Dialog.Actions>
            <Button disabled={loading} onPress={refresh}>{error ? 'Reintentar' : 'Actualizar'}</Button>
            <Button onPress={() => setVisible(false)}>Cerrar</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </Section>
  );
}
