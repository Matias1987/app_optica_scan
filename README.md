# Escáner de Datos

Aplicación Android en React Native y TypeScript. Permite seleccionar una sucursal y un vendedor, y confirmar una operación con un DNI, una receta, ambos documentos o sin capturas.

## Ejecutar en Android

Para Expo SDK 58, usá Node.js 22.16 o posterior de la rama 22, 24.3 o posterior de la rama 24, o Node.js 26 o posterior. Instalá JDK 17 y Android Studio con Android SDK 37, Android SDK Build-Tools 37.0.0, las herramientas de plataforma, NDK 27.1.12297006 y CMake. Configurá `JAVA_HOME` y `ANDROID_HOME`. Para probar la lectura por cámara, usá preferentemente un teléfono Android con depuración USB. La app requiere una compilación nativa por VisionCamera y ML Kit.

```powershell
npm ci
Copy-Item .env.example .env
```

Completá `API_BASE_URL` con la URL HTTPS de tu backend, por ejemplo `https://api.ejemplo.com`. Las otras tres variables aceptan rutas relativas a esa base. Volvé a iniciar Metro al modificar el archivo. La configuración queda incluida en la aplicación, así que no debe contener secretos.

```powershell
npm run android
```

Expo genera el proyecto Android en el primer build. Para generar solo los archivos nativos, ejecutá `npm run prebuild`. Si cambiás la configuración nativa después de generarlos, regenerá con `npm run prebuild -- --clean`.

## Contratos REST

| Método | Ruta predeterminada | Contrato |
| --- | --- | --- |
| GET | `/api/sucursales` | Arreglo de objetos con `id` entero y `nombre`. |
| GET | `/api/vendedores` | Arreglo de objetos con `id` entero y `nombre`. |
| POST | `/api/recetas/procesar` | Multipart con una foto JPEG en el campo `imagen`. Devuelve un objeto JSON. |
| POST | `/api/operaciones/confirmar` | JSON con `sucursalId`, `vendedorId` y, cuando corresponda, `dni` y `receta`. |

La pantalla inicial muestra sucursal y vendedor antes de las acciones de captura. La última sucursal se guarda en AsyncStorage y se conserva al confirmar.

Los POST requieren una acción explícita del usuario si fallan. El GET puede reintentarse automáticamente una vez ante errores transitorios. El contrato adjunto no especifica autenticación ni idempotencia del backend. Después de un timeout en la confirmación, verificá si el servidor registró la operación antes de reenviarla.

Al tocar «Escanear DNI», la app abre la cámara y lee localmente el QR o PDF417 del documento. La lectura válida abre el formulario de revisión. Si un código no se reconoce, el escáner sigue activo. Las fotos de recetas son temporales y se eliminan al salir de la pantalla de receta. El resultado de la receta queda en memoria hasta eliminarlo o confirmar con éxito. Se omiten valores nulos, cadenas vacías y colecciones vacías del JSON final.

## Verificación local

```powershell
npm run typecheck
npm test
```
