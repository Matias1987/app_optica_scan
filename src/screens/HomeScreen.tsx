import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Text } from 'react-native-paper';
import { ActionCard } from '../components/ActionCard';
import { Layout } from '../components/Layout';
import { SucursalSelector } from '../components/SucursalSelector';
import type { Routes } from '../navigation/routes';
import { useAppStore } from '../store/useAppStore';

export function HomeScreen({ navigation, route }: NativeStackScreenProps<Routes, 'Inicio'>) {
  const { sucursalId, vendedorId, dniData, recetaData } = useAppStore();
  const vendedor = route.params?.vendedor;
  const vendedorNombre = vendedor?.id === vendedorId ? vendedor.nombre : undefined;

  return (
    <Layout>
      <Text variant="headlineMedium">Nueva operación</Text>
      <SucursalSelector />
      <ActionCard title="Vendedor" detail={vendedorNombre ?? 'Seleccionar vendedor'}
        icon="account-outline" onPress={() => navigation.navigate('Vendedores')} />
      <ActionCard title="Escanear DNI" detail={dniData ? 'DNI cargado' : 'Opcional'}
        icon="card-account-details-outline" onPress={() => navigation.navigate('Dni')} />
      <ActionCard title="Escanear receta" detail={recetaData ? 'Receta procesada' : 'Opcional'}
        icon="file-document-outline" onPress={() => navigation.navigate('Receta')} />
      <Button mode="contained" icon="check" disabled={sucursalId === null || vendedorId === null}
        onPress={() => navigation.navigate('Resumen', { vendedorNombre })}>Confirmar y enviar</Button>
    </Layout>
  );
}
