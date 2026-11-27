import { Text } from 'react-native-paper';
import type { JsonObject } from '../types/domain';
import { cleanReceta } from '../utils/payload';

export function RecetaResult({ data }: { data: JsonObject }) {
  const cleaned = cleanReceta(data);
  if (!cleaned) return null;
  return (
    <>
      {typeof cleaned.paciente === 'string' && <Text variant="titleSmall">Paciente · {cleaned.paciente}</Text>}
      {Array.isArray(cleaned.medicamentos) && <Text>Medicamentos cargados · {cleaned.medicamentos.length}</Text>}
      <Text selectable variant="bodySmall">{JSON.stringify(cleaned, null, 2)}</Text>
    </>
  );
}
