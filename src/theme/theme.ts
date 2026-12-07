import { MD3LightTheme } from 'react-native-paper';

const palette = {
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceContainer: '#E2E8F0',
  primary: '#059669',
  onPrimary: '#FFFFFF',
  primaryContainer: '#D1FAE5',
  onPrimaryContainer: '#064E3B',
  text: '#0F172A',
  secondaryText: '#475569',
};

export const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: palette.primary,
    onPrimary: palette.onPrimary,
    primaryContainer: palette.primaryContainer,
    onPrimaryContainer: palette.onPrimaryContainer,
    secondary: palette.secondaryText,
    onSecondary: palette.onPrimary,
    secondaryContainer: palette.primaryContainer,
    onSecondaryContainer: palette.onPrimaryContainer,
    background: palette.background,
    onBackground: palette.text,
    surface: palette.surface,
    onSurface: palette.text,
    surfaceVariant: palette.surfaceContainer,
    onSurfaceVariant: palette.secondaryText,
    outline: palette.surfaceContainer,
    outlineVariant: palette.surfaceContainer,
    inverseSurface: palette.text,
    inverseOnSurface: palette.background,
    inversePrimary: palette.primaryContainer,
    elevation: {
      ...MD3LightTheme.colors.elevation,
      level1: palette.surface,
      level2: palette.surface,
      level3: palette.surface,
      level4: palette.surface,
      level5: palette.surface,
    },
  },
};
