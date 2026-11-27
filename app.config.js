module.exports = {
  name: 'Escáner de Datos',
  slug: 'escaner-datos',
  version: '1.0.0',
  platforms: ['android'],
  android: {
    package: 'com.escanerdatos.app',
    allowBackup: false,
    blockedPermissions: [
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.WRITE_EXTERNAL_STORAGE',
      'android.permission.RECORD_AUDIO',
    ],
  },
  plugins: [
    'expo-font',
    ['react-native-vision-camera', { enableMicrophonePermission: false, enableCodeScanner: true }],
    './plugins/withWindowsCmakeStaging',
  ],
  extra: {
    API_BASE_URL: process.env.API_BASE_URL,
    RECETA_ENDPOINT: process.env.RECETA_ENDPOINT,
    VENDEDORES_ENDPOINT: process.env.VENDEDORES_ENDPOINT,
    CONFIRMACION_ENDPOINT: process.env.CONFIRMACION_ENDPOINT,
  },
};
