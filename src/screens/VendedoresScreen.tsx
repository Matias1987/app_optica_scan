import { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, List, Searchbar, Text, useTheme } from 'react-native-paper';
import { FlatList, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ErrorState } from '../components/Layout';
import { LoadingRows } from '../components/LoadingRows';
import { useVendedores } from '../hooks/useVendedores';
import { useAppStore } from '../store/useAppStore';
import type { Routes } from '../navigation/routes';

function searchKey(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

export function VendedoresScreen({ navigation }: NativeStackScreenProps<Routes, 'Vendedores'>) {
  const [query, setQuery] = useState('');
  const { items, loading, error, refresh } = useVendedores();
  const selected = useAppStore(state => state.vendedorId);
  const setVendedorId = useAppStore(state => state.setVendedorId);
  const { colors } = useTheme();
  const { bottom, left, right } = useSafeAreaInsets();
  const matches = items.filter(item => searchKey(item.nombre).includes(searchKey(query)));

  return (
    <View style={{ flex: 1, width: '100%', maxWidth: 660, alignSelf: 'center', paddingLeft: left + 20, paddingRight: right + 20, paddingTop: 16, gap: 8 }}>
      <Searchbar placeholder="Buscar por nombre" accessibilityLabel="Buscar por nombre" value={query} onChangeText={setQuery}
        style={{ backgroundColor: colors.surfaceVariant }} inputStyle={{ color: colors.onSurface }} />
      <Button icon="refresh" disabled={loading} onPress={refresh}>Actualizar lista</Button>
      {error !== '' && <ErrorState message={error} retry={refresh} />}
      <FlatList
        data={matches}
        keyExtractor={item => String(item.id)}
        keyboardShouldPersistTaps="handled"
        refreshing={loading && items.length > 0}
        onRefresh={refresh}
        contentContainerStyle={{ paddingBottom: bottom + 20 }}
        ListEmptyComponent={loading ? <LoadingRows /> : error ? undefined : (
          <Text>{items.length ? 'No hay coincidencias para esa búsqueda.' : 'No hay vendedores disponibles.'}</Text>
        )}
        renderItem={({ item }) => (
          <List.Item title={item.nombre} description={`ID ${item.id}`}
            accessibilityRole="radio" accessibilityState={{ checked: item.id === selected }}
            style={{ borderRadius: 12, backgroundColor: item.id === selected ? colors.primaryContainer : colors.surface }}
            titleStyle={item.id === selected ? { color: colors.onPrimaryContainer } : undefined}
            descriptionStyle={item.id === selected ? { color: colors.onPrimaryContainer } : undefined}
            right={props => <List.Icon {...props} color={item.id === selected ? colors.onPrimaryContainer : props.color}
              icon={item.id === selected ? 'radiobox-marked' : 'radiobox-blank'} />}
            onPress={() => {
              setVendedorId(item.id);
              navigation.popTo('Inicio', { vendedor: item });
            }} />
        )}
      />
    </View>
  );
}
