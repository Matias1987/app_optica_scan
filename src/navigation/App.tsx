import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { HomeScreen } from '../screens/HomeScreen';
import { VisionDniCodeReader } from '../components/VisionDniCodeReader';
import { DniScreen } from '../screens/DniScreen';
import { RecetaScreen } from '../screens/RecetaScreen';
import { VendedoresScreen } from '../screens/VendedoresScreen';
import { ResumenScreen } from '../screens/ResumenScreen';
import { theme } from '../theme/theme';
import type { Routes } from './routes';

const Stack = createNativeStackNavigator<Routes>();
const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: theme.colors.background,
    primary: theme.colors.primary,
    card: theme.colors.surface,
    text: theme.colors.onSurface,
    border: theme.colors.outline,
  },
};

export function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <NavigationContainer theme={navigationTheme}>
          <Stack.Navigator screenOptions={{
            headerTintColor: theme.colors.primary,
            headerTitleStyle: { color: theme.colors.onSurface },
            headerShadowVisible: false,
            statusBarStyle: 'dark',
          }}>
            <Stack.Screen name="Inicio" component={HomeScreen} options={{ title: 'Escáner de Datos' }} />
            <Stack.Screen name="Dni" options={{ title: 'Documento de identidad' }}>
              {props => <DniScreen {...props} CodeReader={VisionDniCodeReader} />}
            </Stack.Screen>
            <Stack.Screen name="Receta" component={RecetaScreen} options={{ title: 'Receta médica' }} />
            <Stack.Screen name="Vendedores" component={VendedoresScreen} options={{ title: 'Seleccionar vendedor' }} />
            <Stack.Screen name="Resumen" component={ResumenScreen} options={{ title: 'Resumen de la operación' }} />
          </Stack.Navigator>
        </NavigationContainer>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
