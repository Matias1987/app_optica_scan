import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Sucursal } from '../types/domain';
import { isSucursal } from '../utils/sucursal';

const key = '@escaner-datos/sucursal';

export async function loadSucursal(): Promise<Sucursal | null> {
  const raw = await AsyncStorage.getItem(key);
  if (raw === null) return null;
  const value: unknown = JSON.parse(raw);
  return isSucursal(value) ? value : null;
}

export function saveSucursal(sucursal: Sucursal): Promise<void> {
  return AsyncStorage.setItem(key, JSON.stringify(sucursal));
}
