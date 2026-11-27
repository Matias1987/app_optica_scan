import { View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

export function LoadingRows() {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="progressbar" accessibilityLabel="Cargando vendedores" style={{ gap: 12 }}>
      <Text variant="bodyMedium">Cargando vendedores…</Text>
      {[90, 68, 82].map(width => (
        <View key={width} importantForAccessibility="no-hide-descendants"
          style={{ height: 48, width: width === 90 ? '90%' : width === 68 ? '68%' : '82%',
            borderRadius: 12, backgroundColor: colors.surfaceVariant }} />
      ))}
    </View>
  );
}
