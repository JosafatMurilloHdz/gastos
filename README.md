# Gastos — App de finanzas personales offline

App móvil para registrar gastos, gestionar saldos de **efectivo / débito / crédito / ahorro** y mantener un historial unificado. Todo funciona **100% sin conexión**: los datos viven en SQLite local, sin servidor, sin cuentas, sin sincronización.

> La arquitectura completa (esquema relacional, reglas de integridad, capas, nomenclatura) está en **[AGENTS.md](./AGENTS.md)**. Este README es la guía de uso, instalación y operación.

---

## Tabla de contenidos

- [Stack](#stack)
- [Características](#características)
- [Compatibilidad con Android](#compatibilidad-con-android)
- [Requisitos](#requisitos)
- [Cómo correr en modo desarrollo](#cómo-correr-en-modo-desarrollo)
- [Probar la app con Expo Go (versión de prueba)](#probar-la-app-con-expo-go-versión-de-prueba)
- [Generar el APK localmente con Android Studio (build local)](#generar-el-apk-localmente-con-android-studio-build-local)
- [Generar el archivo `.apk` con EAS Build (en la nube)](#generar-el-archivo-apk-con-eas-build-en-la-nube)
- [Actualizar la app sin perder los datos](#actualizar-la-app-sin-perder-los-datos)
- [Respaldo y restauración](#respaldo-y-restauración)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Scripts](#scripts)
- [Modelo de datos (resumen)](#modelo-de-datos-resumen)
- [Reglas de negocio (resumen)](#reglas-de-negocio-resumen)
- [Contribución](#contribución)
- [Licencia](#licencia)

---

## Stack

- **React Native** (Expo SDK 56, new architecture habilitada)
- **TypeScript** con `strict: true`
- **SQLite** vía `expo-sqlite` (API síncrona, `journal_mode = WAL`)
- **React Navigation v7** (bottom tabs)
- **Expo Haptics** para feedback táctil
- **Expo SecureStore** para el hash del PIN (Keychain iOS / Keystore Android con respaldo hardware)
- **Expo LocalAuthentication** para huella / Face ID
- **Expo Crypto** para `SHA-256` del PIN + `salt` aleatorio
- **Expo Navigation Bar** para modo inmersivo en Android (oculta la barra de navegación del sistema, aparece con swipe desde abajo)
- **Expo System UI** para aplicar el esquema claro/oscuro/sistema de Android (requerido por `userInterfaceStyle` en `app.json`)
- **Expo FileSystem + Sharing + DocumentPicker** para exportar e importar respaldos JSON de la base (todo offline, 0% red)
- **Zod** para validar los respaldos importados y formularios
- **patch-package** (dev) reaplica automáticamente parches sobre `node_modules` tras cada `npm install` (ver `patches/` y `AGENTS.md §8.7`)

Cero dependencias de red. Cero SDKs de analytics, push, OAuth o pagos en la nube.

---

## Características

- **Registro rápido de gastos** en menos de 3 toques, con autocompletado de conceptos del historial.
- **4 cuentas simultáneas**:
  - `EFECTIVO` — dinero en mano.
  - `TARJETA_DEBITO` — cuenta bancaria.
  - `TARJETA_CREDITO` — puede tener saldo negativo (deuda).
  - `AHORRO` — apartado, accesible en cualquier momento.
- **Depósitos con concepto** (Nómina, Cambio, etc.) que incrementan saldos y se registran.
- **Transferencias internas** entre cuentas:
  - `Débito → Ahorro` ("Para el ahorro")
  - `Débito → Crédito` ("Pagar crédito")
  - `Ahorro → Débito` ("Mover a débito")
- **Historial con selector de período** (Día / Semana / Mes / Año) y navegación temporal (anterior / siguiente / ir a hoy). **Calendario visual mensual** ocultable mediante un botón flotante en la esquina superior derecha — cada día se colorea según su gasto (más oscuro = más gastó) con tap para saltar al detalle de ese día. Summary card con comparativa vs período anterior, mini-gráfico de barras (sin libs externas, puro View), top conceptos del período, y la lista completa de movimientos agrupada por día. Tocar un gasto abre un sheet para **editar** concepto / monto / método de pago / fecha / notas (con reconciliación automática de saldos entre cuentas si cambia el método de pago) o **eliminarlo** — la eliminación devuelve el monto a la cuenta original dentro de una transacción atómica y pide confirmación mostrando el monto a reembolsar y la cuenta destino.
- **Plan con planes recurrentes**: crea planes que se repiten en días específicos de la semana (ej. "Camión ida" $24 Lun-Vie). Compara automáticamente lo planeado vs lo real en cada día, con selector de período **Día / Semana / Laborales (L-V) / Fin de semana (S-D)**. Identifica qué conceptos se pasaron del plan (⚠), cuáles quedaron dentro (✓), cuáles no se gastaron (○) y cuáles fueron gastos no planeados (?).
- **Comparativa (read-only)**: tab dedicado a visualizar el cruce planeado vs real, con barras visuales por concepto (verde si real ≤ planeado, roja si lo supera), selector de período **Día / Semana / Mes** y resumen total con delta. Reusa el mismo motor de `PlanningService.getPlannedVsActual` que la pestaña Plan, pero sin el editor de planes: la edición de planes sigue viviendo en la pestaña "Plan".
- **Tarjeta de crédito con deuda real**: el saldo puede ser negativo, pagar desde débito descuenta de débito y reduce la deuda simultáneamente.
- **Migraciones versionadas** con `PRAGMA user_version` — actualizar la app nunca borra los datos.
- **Catálogo de conceptos fijos** con monto sugerido. Al registrar un gasto desde el catálogo el monto se pre-rellena (editable). El monto final se copia a `Gastos_Reales` — los cambios futuros al catálogo **no** afectan registros viejos.
- **Refresco automático al cambiar de tab** vía `useFocusEffect` de React Navigation.
- **9 temas personalizables** (galería en Ajustes): **Claro** ☀, **Oscuro** ☾, **Automático** ◐ (sigue el esquema del SO), **Glass** ◇ (glassmorphism translúcido), **Bubble** ◉ (esquinas muy redondas + sombras suaves), **Neón** ✦ (cyberpunk), **Pastel** ❀, **Forest** ♣ y **Mono** ▭. Cada preset muestra una miniatura viva antes de aplicarse. La preferencia se persiste en `expo-secure-store` bajo `app.theme.preset` (con migración automática de la clave anterior `app.theme.mode`). El tema se aplica dinámicamente a toda la interfaz mediante `ThemeProvider` y `useTheme()`.
- **Navegación por deslizamiento** (swipe lateral entre pestañas): con un gesto horizontal del dedo — de izquierda a derecha o viceversa — el usuario se traslada entre las 7 pestañas principales sin tocar la barra inferior (Inicio → Cuentas → Catálogo → Plan → Comparativa → Historial → Ajustes). Implementado con `PanResponder` nativo de React Native, sin librerías externas. El gesto se desactiva automáticamente cuando la app está bloqueada.
- **Reset con doble verificación**: opción "Borrar datos" en Ajustes que exige escribir literalmente `BORRAR` en un modal antes de ejecutarse. Trunca todas las tablas operativas y re-siembra las 4 cuentas con saldo $0.00 dentro de una sola transacción (`withTransactionSync`).
- **Bloqueo de la app con PIN y biometría** (tab "Ajustes"): la app exige autenticación al abrir y cada vez que pasa a `background`. Al primer uso se crea un PIN de 6 dígitos (hasheado con `SHA-256` + `salt` en `expo-secure-store`, nunca en SQLite). Si el dispositivo lo permite, se ofrece activar biometría (huella / Face ID) como método principal, con el PIN como fallback. El bloqueo se renderiza como **overlay absoluto** sobre el navigator para preservar el estado de navegación (scroll, tab, formulario a medio llenar). Cambiar o desactivar el PIN requiere re-ingresar el PIN actual.
- **Respaldo y restauración** (tab "Ajustes" → sección "Respaldo"): exporta toda la base a un archivo JSON (8 tablas operativas) mediante la hoja de compartir del sistema — el usuario decide dónde guardarlo (Drive, correo, USB). Para restaurar, selecciona un archivo JSON del dispositivo, revisas la vista previa con los conteos por tabla y pulsas **Aceptar** para reemplazar los datos actuales dentro de una transacción atómica (todo-o-nada). El JSON se valida con `zod` y un sistema de versiones impide importar respaldos de esquemas futuros o demasiado antiguos. Cero red: la app nunca sube ni descarga nada.
- **Actualizaciones automáticas vía GitHub Releases** (Android): al desbloquear la app (cada 12h) o de forma manual en **Ajustes → Actualizaciones**, comprueba si existe una nueva release publicada (`v1.0.0`, `v1.0.1`, …). Muestra un aviso discreto, descarga el APK firmado con barra de progreso, verifica obligatoriamente su huella `SHA-256` en código nativo y abre el instalador de Android conservando tus datos y tu PIN intactos. Ver [docs/RELEASES_Y_ACTUALIZACIONES.md](./docs/RELEASES_Y_ACTUALIZACIONES.md).

---

## Compatibilidad con Android

| Aspecto                       | Valor                                                                                                                                             |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Android mínimo**            | **Android 7.0 Nougat (API 24)** o superior                                                                                                        |
| **Android recomendado**       | Android 10 (API 29) o superior                                                                                                                    |
| **Android máximo probado**    | Android 15 (API 35) — incluye Samsung Galaxy S25 Ultra                                                                                            |
| **Arquitecturas soportadas**  | `arm64-v8a` (releases oficiales de GitHub Actions); build local soporta `arm64-v8a`, `armeabi-v7a`, `x86`, `x86_64`                               |
| **Tamaño aproximado del APK** | ~25-35 MB (ARM64)                                                                                                                                 |
| **Permisos solicitados**      | Biometría/huella; `INTERNET` y `ACCESS_NETWORK_STATE` únicamente para consultar/descargar GitHub Releases HTTPS; `REQUEST_INSTALL_PACKAGES` para instalar actualizaciones in-app. |

La app **funciona 100% offline** para todas tus finanzas personales: ningún dato financiero sale jamás de tu dispositivo. El acceso a red se limita exclusivamente a lectura HTTPS de `github.com` / `githubusercontent.com` para comprobar y descargar nuevas versiones firmadas (`usesCleartextTraffic="false"`).

> **Nota sobre Expo Go (versión de prueba)**: Expo Go corre SDKs específicos. Si tu Expo Go en Play Store dice "incompatible con SDK 56", descarga el APK específico desde [https://expo.dev/go](https://expo.dev/go) eligiendo SDK 56. Es un sideload oficial de Expo, no afecta tus datos.

---

## Requisitos

### Para desarrollo / pruebas con Expo Go

| Herramienta              | Versión                                 |
| ------------------------ | --------------------------------------- |
| Node.js                  | ≥ 20                                    |
| npm                      | ≥ 10                                    |
| Expo Go (en el teléfono) | última versión (Play Store / App Store) |

### Para generar el APK instalable

| Herramienta                                     | Versión / Cuenta                        |
| ----------------------------------------------- | --------------------------------------- |
| Node.js                                         | ≥ 20                                    |
| npm                                             | ≥ 10                                    |
| Cuenta gratuita en [expo.dev](https://expo.dev) | solo email                              |
| EAS CLI                                         | se instala con `npm install -g eas-cli` |

> No se necesita Android Studio ni Xcode para generar el APK con EAS. EAS compila en la nube y te entrega el archivo.

---

## Cómo correr en modo desarrollo

```bash
# 1. Clonar e instalar dependencias
git clone <repo>
cd gastos
npm install

# 2. Alinear versiones nativas al SDK 56
npx expo install --fix

# 3. Verificar tipos
npm run tsc

# 4. Iniciar Metro (servidor de desarrollo)
npm start
```

Una vez que Metro está corriendo verás un QR en la terminal. Desde aquí tienes dos caminos para probar:

- **Probar en tu teléfono con Expo Go** → ver [sección siguiente](#probar-la-app-con-expo-go-versión-de-prueba)
- **Probar en un emulador Android local** → `npm run android` (requiere Android Studio)
- **Probar en simulador iOS** → `npm run ios` (requiere macOS + Xcode)

---

## Probar la app con Expo Go (versión de prueba)

Esta es la forma más rápida de probar la app **sin generar un APK**. Cada vez que guardes un cambio en el código, la app se recarga automáticamente en tu teléfono.

### Paso 1 — Instalar Expo Go en tu Android

1. Abre la **Play Store** en tu S25 Ultra.
2. Busca **"Expo Go"** (publicado por 650 Industries, Inc.).
3. Pulsa **Instalar**.

> Si Play Store te muestra "Tu dispositivo no es compatible" (raro con SDK 56), descarga el APK oficial desde [https://expo.dev/go](https://expo.dev/go) → sección **SDK 56** → Android. Es un sideload legítimo de Expo.

### Paso 2 — Conectar el teléfono a la misma red Wi-Fi que tu PC

Esto es importante: la PC que corre `npm start` (Metro) y el teléfono deben estar en la **misma red local** para que se comuniquen.

### Paso 3 — Iniciar Metro

En tu PC, dentro del directorio del proyecto:

```bash
npm start
```

Verás algo así en la terminal:

```
Metro waiting on exp://192.168.1.50:8081
› Scan the QR code above with Expo Go (Android) or the Camera app (iOS).
```

### Paso 4 — Escanear el QR

1. Abre la app **Expo Go** en tu teléfono.
2. En Android: pulsa el botón **"Scan QR code"** (esquina superior derecha) y apunta al QR de la terminal.
3. En iOS: usa la **Cámara** del sistema para escanear el QR y pulsa la notificación que aparece.

> Si la cámara no enfoca bien el QR: en la terminal, pulsa `s` para que te muestre un enlace `exp://...` y ábrelo desde el navegador del teléfono (te redirigirá a Expo Go).

### Paso 5 — Esperar la primera carga

La primera vez tarda entre 30 segundos y 2 minutos (descarga el bundle JS). Las siguientes son instantáneas. Verás un splash con el logo y luego la app.

### Paso 6 — Recarga en caliente (hot reload)

A partir de ahora, **cada vez que guardes un archivo en tu editor**, la app se recarga sola en el teléfono. No necesitas reescanear el QR ni reinstalar nada.

Si algo se rompe o la app se queda en blanco, sacude el teléfono y pulsa **"Reload"**.

> **Importante**: con Expo Go los datos **sí persisten** entre recargas (viven en el almacenamiento interno de Expo Go). Pero si desinstalas Expo Go o limpias su caché desde Ajustes del sistema, los datos se borran. Para uso real en tu dispositivo con datos persistentes, genera el APK (sección siguiente).

---

## Generar el APK localmente con Android Studio (build local)

Esta es la opción para **compilar el APK en tu propia PC** con Android Studio, sin subir código a ningún servidor. Es más rápida que EAS Build en builds sucesivos (después de la primera vez) y te da control total sobre la configuración nativa.

**¿Cuándo elegir esta opción en vez de EAS Build?**

- Ya tienes Android Studio instalado.
- No quieres esperar los ~10-15 min de compilación en la nube de EAS.
- No quieres subir tu código a servidores de terceros.
- Vas a iterar mucho sobre builds (cambias el código, regeneras el APK rápido).

### Requisitos previos

| Herramienta          | Versión / Notas                                                                                                                 |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **Android Studio**   | Hedgehog (2023.1.1) o más reciente. Descarga desde [https://developer.android.com/studio](https://developer.android.com/studio) |
| **JDK 17**           | Viene **incluido** con Android Studio. No instales Java por separado a menos que sepas lo que haces.                            |
| **Android SDK**      | Se instala desde Android Studio. SDK Manager: plataforma Android 15 (API 35) + Build Tools 35.0.0+.                             |
| **Android NDK**      | Versión 27.x. SDK Manager → SDK Tools → marca "NDK (Side by side)" → Apply.                                                     |
| **Espacio en disco** | ~10 GB libres para SDK + NDK + Gradle cache + build outputs                                                                     |
| **RAM recomendada**  | 8 GB mínimo, 16 GB ideal                                                                                                        |

> **Importante:** la build local usa el wrapper de Gradle **9.3.1** (descargado automáticamente). Si tu `JAVA_HOME` apunta a un JDK distinto del 17/21, el build puede fallar — dejá que Android Studio maneje el JDK interno. Si ejecutás `gradlew` desde una terminal externa, exportá `JAVA_HOME` apuntando al JDK de Android Studio o creá `android/local.properties` con la línea `sdk.dir=<ruta_al_SDK>` para que el SDK sea encontrado.

> **Importante:** la build local usa el wrapper de Gradle **9.3.1** (descargado automáticamente). Si tu `JAVA_HOME` apunta a un JDK distinto del 17/21, el build puede fallar — dejá que Android Studio maneje el JDK interno. Si ejecutás `gradlew` desde una terminal externa, exportá `JAVA_HOME` apuntando al JDK de Android Studio o creá `android/local.properties` con la línea `sdk.dir=<ruta_al_SDK>` para que el SDK sea encontrado.

> **Tip de instalación**: durante el primer inicio de Android Studio, el wizard te preguntará qué paquetes SDK instalar. Acepta el preset "Standard" — incluye todo lo necesario para Expo SDK 56.

### Paso 1 — Generar el proyecto nativo con `expo prebuild`

Expo por defecto **no incluye** la carpeta `android/` (ni `ios/`) en el proyecto. Antes de poder abrirlo en Android Studio, hay que generar esa carpeta a partir de `app.json` y las dependencias.

Desde la raíz del proyecto:

```bash
npm run prebuild:android
```

O equivalente:

```bash
npx expo prebuild --platform android --clean
```

> La flag `--clean` borra cualquier `android/` previo antes de regenerar. Si nunca has corrido prebuild, no importa. Si ya lo corriste antes y cambiaste dependencias, **usa `--clean`** para evitar conflictos con config nativa vieja.

Verás algo así:

```
✔ Creating native directory (./android)
✔ Updated package.json | no changes
✔ Running prebuild
✔ Finished prebuild
```

> **Importante**: la carpeta `android/` queda **excluida de git** (ver `.gitignore`). Cualquier otro colaborador debe correr este mismo comando después de clonar el repositorio.

### Paso 2 — Abrir el proyecto en Android Studio

1. Abre **Android Studio**.
2. Pulsa **"Open"** (no "New Project").
3. Navega hasta la carpeta `android/` que se acaba de crear (dentro de tu proyecto, ej. `C:\xampp\htdocs\gastos\android`).
4. Selecciónala y pulsa **OK**.

Android Studio empezará el **Gradle Sync** automáticamente:

- La primera vez descarga Gradle 8.x, Android Gradle Plugin, todas las dependencias nativas y el NDK.
- Esto puede tardar **5-15 minutos** según tu conexión. La barra de progreso inferior muestra el avance.
- Si te pregunta si confías en el proyecto Gradle → **"Trust"**.

> ⚠️ **No interrumpas el primer sync**. Si lo haces, puedes quedar con un estado inconsistente. Mejor espera a que termine. Builds posteriores serán mucho más rápidas (Gradle cachea todo).

### Paso 3 — Compilar el APK

#### Opción A — Desde el menú de Android Studio (recomendado para principiantes)

1. En la barra de menú: **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
2. Espera. La primera vez tarda **5-15 min** (compila código nativo, Hermes, etc.). Builds siguientes: 1-3 min.
3. Cuando termine, aparece una notificación **"APK(s) generated successfully"**. Pulsa **"locate"** para abrir la carpeta del APK.

#### Opción B — Desde la terminal integrada (más rápido, mejor para scripting)

1. En Android Studio: **View → Tool Windows → Terminal** (o `Alt+F12`).
2. Ejecuta:

   ```powershell
   # Windows (PowerShell)
   cd android
   .\gradlew assembleRelease
   ```

   ```bash
   # macOS / Linux
   cd android
   ./gradlew assembleRelease
   ```

3. La primera vez tarda lo mismo que la Opción A. Las siguientes, 30 seg - 2 min.

> **Diferencia entre `assembleDebug` y `assembleRelease`**: `assembleDebug` produce un APK firmado con el keystore de debug (más rápido, pero muestra un banner "debug" en algunos lugares). `assembleRelease` produce un APK optimizado, listo para usar como app final en tu dispositivo. **Usa `assembleRelease`** para el uso diario.

### Paso 4 — Localizar el APK generado

El archivo queda en:

```
android/app/build/outputs/apk/release/app-release.apk
```

Tamaño aproximado: **30-50 MB**.

> **¿Por qué el APK viene firmado con el debug keystore?** El prebuild de Expo configura el build de release para que use el keystore de debug (`android/app/debug.keystore`), que se genera automáticamente. Esto es **perfectamente válido para sideload en tus dispositivos personales** — el APK es instalable y funcional. **NO uses este APK para subir a Google Play Store** (para eso necesitas generar un keystore propio, fuera del alcance de este README).

### Paso 5 — Instalar el APK en tu dispositivo

Tienes 3 opciones (igual que con EAS Build):

**A) Arrastrar el APK a una carpeta de Drive y abrirlo desde el teléfono:**

1. Ve a [https://drive.google.com](https://drive.google.com) desde tu PC.
2. Sube `app-release.apk`.
3. Abre Google Drive en el teléfono → descarga el archivo.
4. Toca el archivo → concede permiso de orígenes desconocidos para Drive → instala.

**B) Conectar el teléfono por USB y usar ADB (más rápido):**

```powershell
# Conecta el S25 Ultra por USB (con depuración USB activada)
adb devices
# debe listar tu dispositivo

# Reinstala preservando datos
adb install -r android\app\build\outputs\apk\release\app-release.apk
```

**C) Pasar el APK por USB directo:**

1. Conecta el teléfono por USB.
2. Copia el `.apk` a la carpeta `Download` del teléfono.
3. Abre el `.apk` desde el explorador de archivos del teléfono.
4. Permite orígenes desconocidos para el explorador → instala.

### ¿Cuándo necesito volver a correr `expo prebuild`?

Solo cuando cambias **configuración nativa**, no cuando cambias código JS/TS:

| Cambiaste                                               | ¿Correr `prebuild` de nuevo?                                                      |
| ------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Pantalla, hook, lógica en `.tsx`/`.ts`                  | **No**, basta con re-compilar (Build → Rebuild APK o `.\gradlew assembleRelease`) |
| Dependencias en `package.json` (incluso `expo install`) | **Sí**, porque cambia la config nativa                                            |
| `app.json` (nombre, package, plugins, iconos, splash)   | **Sí**                                                                            |
| `eas.json`                                              | No, EAS Build usa otra config. Pero para builds locales no importa                |
| Versión de Expo SDK (`npx expo install --fix`)          | **Sí**                                                                            |

> Si solo cambiaste código JS, **no hace falta** `prebuild`. Solo re-compila el APK. Si cambiaste dependencias o `app.json`, sí: `npm run prebuild:android` y luego re-compila.

### Resumen de comandos

```bash
# Una sola vez en la vida
# (instalar Android Studio + SDK + NDK desde su UI)

# Cada vez que cambias deps o app.json
npm run prebuild:android

# Cada vez que quieres generar un APK (cambies o no el código)
cd android
.\gradlew assembleRelease

# Instalar en el teléfono
adb install -r app\build\outputs\apk\release\app-release.apk
```

### Prebuild automático (idempotente)

El script `prebuild:android` **no es** un wrapper tonto. Detecta automáticamente si `package.json` o `app.json` cambiaron desde la última ejecución:

- **Si no cambiaron nada** (solo editaste `.tsx`/`.ts`) → el script imprime "Prebuild al día" y termina en ~50 ms. No borra ni regenera nada.
- **Si cambiaron** (agregaste una dep, tocaste un icono, etc.) → ejecuta `expo prebuild --platform android --clean` y guarda un fingerprint del estado actual.

**Resultado práctico:**

```bash
# Editas .tsx en Cursor → corres:
npm run prebuild:android
#   → "✓ Prebuild al día (sin cambios en package.json ni app.json)."

# Eso significa que puedes ir directo a compilar:
cd android
.\gradlew assembleRelease

# O en un solo paso (el más cómodo):
npm run build:android
#   → ejecuta prebuild (skip si no hay cambios) + assembleRelease
#   → APK queda en android/app/build/outputs/apk/release/app-release.apk
```

**El fingerprint** se guarda en `.prebuild-fingerprint` (en la raíz del proyecto, no se commitea, está en `.gitignore`). Si alguna vez sospechas que la carpeta `android/` está desincronizada, corre `npm run prebuild:android:force` para forzar una regeneración desde cero.

**¿Por qué esto es útil?** Antes tenías que recordar manualmente: "¿cambié `app.json` o agregué una dep? si sí, correr prebuild primero". Ahora puedes correr `npm run build:android` a ciegas — si no hay cambios, no pasa nada; si los hay, se regenera automáticamente.

### Problemas comunes

| Síntoma                                                         | Causa probable                                  | Solución                                                                                                                             |
| --------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| "SDK location not found"                                        | No configuraste `ANDROID_HOME`                  | Android Studio → More Actions → SDK Manager → anota la ruta; crea/edita `android/local.properties` con `sdk.dir=/ruta/a/Android/sdk` |
| "NDK not configured"                                            | No instalaste el NDK                            | SDK Manager → SDK Tools → marca "NDK (Side by side)" 27.x → Apply                                                                    |
| "JAVA_HOME is not set" o "Unsupported class file major version" | Tienes Java 8 o 11 instalado y Gradle espera 17 | File → Project Structure → SDK Location → Gradle SDK → selecciona la JDK 17 que viene con Android Studio                             |
| Build se queda colgado al 50%                                   | Proceso interrumpido o falta de RAM             | File → Invalidate Caches → Invalidate; luego Build → Clean; luego re-compila                                                         |
| "Failed to install the following Android SDK packages"          | Versiones faltantes en SDK Manager              | Acepta el diálogo y deja que Android Studio descargue lo que pide                                                                    |
| Gradle sync muestra errores rojos                               | Configuración corrupta                          | Borra `.gradle/` y `build/` dentro de `android/`, luego re-sincroniza                                                                |

> **Si nada funciona**, prueba: cerrar Android Studio, borrar las carpetas `.gradle/` y `build/` dentro de `android/`, reabrir y dejar que haga sync de cero. Es la "borrar y empezar de nuevo" del build nativo, y resuelve el 80% de los problemas.

---

## Generar el archivo `.apk` con EAS Build (en la nube)

Este es el flujo para obtener un APK firmado **en la nube de Expo** y luego instalarlo manualmente. Es ideal si no quieres instalar Android Studio o si vas a compartir el APK con otras personas.

> ¿Quieres **compilar en tu propia PC** con Android Studio en vez de en la nube? Ve a la sección anterior: [Generar el APK localmente con Android Studio](#generar-el-apk-localmente-con-android-studio-build-local).

Este es el flujo para obtener un APK firmado listo para **sideload** (instalación manual, sin pasar por Play Store). El APK se puede instalar en cualquier Android 7.0+ y tus datos persisten entre versiones.

### Paso 1 — Crear cuenta en Expo (una sola vez)

1. Ve a [https://expo.dev/signup](https://expo.dev/signup).
2. Regístrate con email (es gratis).
3. Confirma el email.

### Paso 2 — Instalar EAS CLI (una sola vez)

En tu PC:

```bash
npm install -g eas-cli
```

Verifica con:

```bash
eas --version
```

### Paso 3 — Iniciar sesión

```bash
eas login
```

Te pedirá email y contraseña de tu cuenta de Expo. Esto guarda tus credenciales localmente para futuros builds.

### Paso 4 — Generar el APK

Desde la raíz del proyecto:

```bash
npm run apk
```

O equivalente:

```bash
eas build --profile preview --platform android
```

> **¿Qué hace `eas build`?** Sube tu código a los servidores de Expo, lo compila en una máquina Linux con Gradle, firma el APK con un certificado y te devuelve un enlace de descarga. No necesitas Android Studio ni Java instalado en tu PC.

Verás algo así en la terminal:

```
✔ Build started
» It can take 10-15 minutes, wait and we'll email you when it's done
```

> La compilación tarda entre **10 y 15 minutos** la primera vez. Builds posteriores son más rápidas (5-8 min) porque Gradle cachea dependencias.

### Paso 5 — Esperar y obtener el enlace

Tienes dos formas de saber que terminó:

- **Email**: Expo te envía un correo con el enlace.
- **Volver a correr el comando**: `eas build:list` muestra el estado.
- **Web**: ve a [https://expo.dev/accounts/<tu-usuario>/projects/gastos/builds](https://expo.dev) y descarga desde ahí.

### Paso 6 — Instalar el APK en tu dispositivo

#### Opción A — Directamente desde el teléfono (recomendado)

1. En el teléfono, abre el enlace del build en **Chrome**.
2. Chrome descargará el archivo `app.apk`.
3. Android te preguntará: **"¿Permitir que Chrome instale apps de orígenes desconocidos?"** → pulsa **Ajustes** y activa el toggle para Chrome.
4. Vuelve atrás y pulsa el archivo descargado en la barra de notificaciones.
5. Android muestra la pantalla de instalación con los permisos → pulsa **Instalar**.
6. Espera 5 segundos → **App instalada**.

#### Opción B — Por USB con ADB

1. En el S25 Ultra: **Ajustes → Acerca del teléfono → toca 7 veces "Número de compilación"** para activar Opciones de desarrollador.
2. Vuelve a **Ajustes → Opciones de desarrollador** y activa **Depuración USB**.
3. Conecta el teléfono a la PC por USB.
4. En la PC, instala ADB ([Android Platform Tools](https://developer.android.com/studio/releases/platform-tools)) y ejecuta:

```bash
adb devices
# debe aparecer tu S25 Ultra en la lista

adb install -r app.apk
```

La flag `-r` reinstala la app **preservando los datos** (esto es clave: `-r` = "reinstall, keep data").

#### Opción C — Subirlo a la nube y descargarlo

1. Sube el `.apk` a Google Drive / OneDrive desde la PC.
2. Ábrelo en el teléfono y descárgalo.
3. Permite instalación de orígenes desconocidos para Drive.
4. Instala.

### Resumen de comandos

```bash
# Una sola vez en tu vida
npm install -g eas-cli
eas login

# Cada vez que quieras generar un APK
npm run apk
```

---

## Actualizar la app sin perder los datos

Esta es la parte importante: **cada vez que modifiques el código y regeneres el APK, tus datos se conservan** automáticamente al instalarlo encima del anterior. No hay que hacer nada especial.

### ¿Por qué no se pierden los datos?

Android identifica una app por su **package name**. En este proyecto el `package` está fijado a `com.gastos.app` en `app.json`:

```json
"android": {
  "package": "com.gastos.app",
  ...
}
```

Cuando instalas un nuevo APK con **el mismo `package`** encima de la versión anterior, Android:

1. **No desinstala** la app anterior.
2. **Sustituye** los archivos binarios (código nativo, JS bundle, assets).
3. **Conserva intacto** el almacenamiento privado:
   - La base SQLite en `/data/data/com.gastos.app/databases/`
   - El hash del PIN y el flag de biometría en `SecureStore` (Keychain/Keystore)
   - La preferencia de tema (light/dark/autoLightDark/glass/bubble/neon/pastel/forest/mono)
   - Cualquier archivo en `FileSystem.document` o `FileSystem.cache`

Esto aplica a cualquier **cambio de código**, incluyendo nuevas features, arreglos de bugs, nuevas dependencias nativas, etc. No hay límite: puedes actualizar 1 vez o 100 veces y los datos siguen ahí.

### Procedimiento paso a paso (Actualización automática vía GitHub Releases — recomendado)

1. Publica una nueva release desde `main` con:
   ```bash
   npm run release -- patch --notes "Descripción breve de mejoras" --push
   ```
2. GitHub Actions (`.github/workflows/release-apk.yml`) compila automáticamente el APK ARM64 firmado, calcula su `SHA-256`, genera `version.json` y publica la release en GitHub.
3. En tu teléfono, abre **Gastos** (aviso discreto automático cada 12h) o ve a **Ajustes → Actualizaciones → Buscar actualizaciones de Gastos**.
4. Pulsa **Actualizar ahora**. La app descarga el APK, verifica el `SHA-256` y abre el instalador nativo de Android.
5. Pulsa **Actualizar**. Todos tus datos (SQLite, PIN, biometría y tema) permanecen intactos.

> Consulta la guía completa de firma con keystore, GitHub Secrets y transición única a `v1.0.0` en [docs/RELEASES_Y_ACTUALIZACIONES.md](./docs/RELEASES_Y_ACTUALIZACIONES.md).

### Procedimiento alternativo (APK manual con EAS o build local)

1. Verifica tipos: `npm run tsc`.
2. Regenera el APK con `npm run apk` (EAS) o `npm run build:android` (local).
3. Instala el APK encima (debe estar firmado con la misma llave que la versión instalada) y pulsa **Actualizar**.

### ¿Cuándo se pierden los datos?

Solo en estos casos (todos intencionales):

| Acción                                                      | ¿Pierde datos?                                                   |
| ----------------------------------------------------------- | ---------------------------------------------------------------- |
| Instalar APK encima (mismo `package`)                       | **No**                                                           |
| Cambiar la versión de la app (mayor / menor / patch)        | **No**                                                           |
| Reinstalar con `adb install -r`                             | **No**                                                           |
| Reiniciar el teléfono                                       | **No**                                                           |
| Actualizar Android                                          | **No**                                                           |
| **Desinstalar la app** desde Ajustes                        | **Sí**                                                           |
| **"Borrar datos"** desde Ajustes del sistema                | **Sí**                                                           |
| Usar el botón **"Borrar todos los datos"** dentro de la app | **Sí** (es lo que tú quieres)                                    |
| Cambiar el `package` en `app.json` y reinstalar             | **Sí** (Android lo ve como app distinta)                         |
| Reset de fábrica del teléfono                               | **Sí** (a menos que uses respaldo previo, ver siguiente sección) |

### ¿Cuándo necesito regenerar el APK?

| Cambiaste                                                   | ¿Regenerar APK?                                             |
| ----------------------------------------------------------- | ----------------------------------------------------------- |
| Solo código JS/TS (lógica, UI, hooks)                       | **No** si usas un dev build. **Sí** si quieres un APK final |
| Dependencia nueva de Expo nativa (`expo-file-system`, etc.) | **Sí**                                                      |
| Versión de una dep nativa que ya tenías                     | **Sí**                                                      |
| `app.json`, iconos, splash, nombre visible                  | **Sí**                                                      |
| Solo modificas datos ya existentes (no hay migración)       | **No** se pierde nada, **sí** necesitas reinstalar          |

---

## Respaldo y restauración

Como red de seguridad adicional (para cambio de dispositivo, recuperación tras pérdida, mudanza de teléfono) la app incluye un sistema de **export/import JSON** que vive en la app, no en la nube.

### ¿Qué se respalda?

**Sí se respalda** (las 8 tablas operativas de SQLite):

- `Cuentas` — los 4 tipos de cuenta con sus saldos
- `Gastos_Reales` — todos los gastos efectivos
- `Depositos` — dinero que entró a las cuentas
- `Transferencias` — movimientos entre cuentas
- `Gastos_Previstos` — planificación pendiente
- `Conceptos` — historial de conceptos para autocompletado
- `Catalogo_Conceptos` — conceptos fijos con monto sugerido
- `Planes_Recurrentes` — planes que se repiten por día de la semana

**NO se respalda** (es deliberado, son cosas _del dispositivo actual_):

- El **PIN** de bloqueo — vive en `SecureStore` con respaldo hardware. Si cambias de teléfono, debes crear un PIN nuevo.
- El **flag de biometría** — depende del hardware del dispositivo. Se reconfigura en cada dispositivo.
- El **tema de colores** (light/dark/autoLightDark/glass/bubble/neon/pastel/forest/mono) — preferencia visual local.

Razón: estos datos son credenciales de seguridad vinculadas al hardware. Transferir un PIN a un archivo JSON en la nube lo expondría innecesariamente.

### Formato del archivo

El respaldo es un único archivo `.json` con esta estructura:

```json
{
  "schemaVersion": 1,
  "appVersion": "1.0.0",
  "appPlatform": "android",
  "exportedAt": "2026-06-16T20:30:00.000Z",
  "exportedAtDevice": "2026-06-16 15:30:00",
  "tables": {
    "cuentas": [
      /* 4 cuentas con saldos */
    ],
    "gastosReales": [
      /* todos los gastos */
    ],
    "depositos": [
      /* ... */
    ],
    "transferencias": [
      /* ... */
    ],
    "gastosPrevistos": [
      /* ... */
    ],
    "conceptos": [
      /* ... */
    ],
    "catalogoConceptos": [
      /* ... */
    ],
    "planesRecurrentes": [
      /* ... */
    ]
  }
}
```

El archivo está formateado con indentación de 2 espacios, así que es legible si lo abres con cualquier editor de texto. El nombre es `gastos-backup-AAAA-MM-DD.json` con la fecha del día de exportación.

### Exportar un respaldo

1. Abre la app.
2. Ve a **Ajustes** (tab ⚙).
3. Baja hasta la sección **Respaldo**.
4. Pulsa **"Exportar respaldo"**.
5. Espera 1-3 segundos mientras se genera el archivo.
6. Se abre la **hoja de compartir del sistema**. Elige dónde guardarlo:
   - Google Drive / OneDrive
   - Gmail / WhatsApp / Telegram (te lo envías a ti mismo)
   - Archivos locales del teléfono
   - USB conectado

> El archivo **nunca sale de tu dispositivo** sin tu acción explícita. La app no hace `fetch` ni sube nada a ningún servidor. Tú decides dónde va.

### Restaurar un respaldo

1. Ten el archivo `.json` en el dispositivo (descargado de Drive, correo, USB, etc.).
2. Abre la app.
3. Ve a **Ajustes → Respaldo**.
4. Pulsa **"Restaurar respaldo"**.
5. Se abre el **selector de archivos** del sistema. Navega hasta el `.json` y selecciónalo.
6. La app **valida el archivo** con `zod`:
   - Si tiene la forma correcta → muestra un **resumen** con los conteos por tabla (ej. "Cuentas: 4, Gastos: 152, Depósitos: 23, …") y dos botones: **Aceptar** y **Cancelar**.
   - Si el archivo es inválido → muestra un error en español indicando el problema (ej. "El respaldo no es válido (gastosReales.0.monto: expected number)").
7. Pulsa **Aceptar** para confirmar.
8. Espera unos segundos. La app reemplaza todos los datos actuales **atómicamente**: o se restauran las 8 tablas completas, o no se cambia nada (rollback ante cualquier error).
9. Aparece una alerta con el total de filas restauradas. Listo.

> La restauración es destructiva y reemplaza los datos actuales por los del archivo. La única confirmación es el sheet con vista previa + botón Aceptar. **Si quieres conservar los datos actuales antes de restaurar, primero expórtalos como respaldo.**

### ¿Es seguro abrir el archivo JSON?

Sí. Es un archivo de texto plano con tus datos serializados. Puedes inspeccionarlo con cualquier editor (Bloc de notas, VS Code, etc.) sin riesgo. La app lo valida con `zod` antes de aceptarlo, así que un JSON malformado o con campos inesperados se rechaza sin causar daño.

### ¿Y si quiero transferir mis datos a otro teléfono?

1. **En el teléfono viejo**: Ajustes → Respaldo → Exportar respaldo → guarda en Drive.
2. **En el teléfono nuevo**: descarga el `.json` de Drive.
3. **Instala la app** en el nuevo (mismo proceso que ya conoces: descarga el APK, instala).
4. Abre la app, ve a Ajustes → Respaldo → Restaurar respaldo → selecciona el `.json`.
5. Revisa la vista previa y pulsa **Aceptar**.
6. Listo. Todos tus gastos, depósitos, transferencias, catálogo y planes están en el teléfono nuevo.
7. **Crea un nuevo PIN** en el teléfono nuevo (Ajustes → crea PIN).

---

## Estructura del proyecto

```
gastos/
├── AGENTS.md            # Arquitectura, esquema, reglas (vinculante)
├── README.md            # Este archivo
├── app.json             # Configuración de Expo
├── eas.json             # Perfiles de EAS Build (dev / preview / production)
├── android/             # Generado por `npm run prebuild:android` (NO se commitea, ver .gitignore)
├── package.json
├── tsconfig.json
└── src/
    ├── app/             # Entry point (App.tsx)
    ├── database/        # Conexión, migraciones, seed
    ├── repositories/    # Única capa que toca SQL
    │   └── BackupRepository.ts   # Lectura/escritura cross-table para export/import
    ├── services/        # Lógica de negocio y transacciones
    │   └── BackupService.ts      # Export/import JSON (FileSystem + Sharing + DocumentPicker)
    ├── hooks/           # Hooks de UI (useAccounts, useMovements, useAppLock, useBackup, etc.)
    ├── features/        # Pantallas por feature
    │   ├── quickExpense/
    │   ├── accounts/
    │   ├── history/
    │   ├── plannedExpenses/
    │   ├── dailyComparison/
    │   ├── lock/        # Overlay de bloqueo (LockScreen + LockSetupGate + PinPad/PinDots)
    │   └── security/    # Pantalla "Ajustes" (tema, toggle biometría, cambiar PIN, desactivar, respaldo, borrar datos)
    ├── components/      # UI reutilizable (Header, TransferSheet, BackupSection, etc.)
    ├── navigation/      # React Navigation (bottom tabs)
    ├── theme/           # Tokens de diseño (colores light/dark, spacing, radii) + ThemeProvider
    ├── types/           # Modelos compartidos + tipos del backup
    ├── utils/           # Helpers (currency, date, id)
    └── constants/       # Constantes globales (labels de cuentas)
```

Las dependencias entre capas son estrictas: `features → hooks → services → repositories → database`. Ver detalles en [AGENTS.md](./AGENTS.md).

---

## Scripts

| Comando | Descripción |
|---|---|
| `npm start` | Inicia Metro (servidor de desarrollo, para usar con Expo Go o dev client) |
| `npm run android` | Compila y arranca en emulador Android local |
| `npm run ios` | Compila y arranca en simulador iOS local (requiere macOS) |
| `npm run web` | Arranca en navegador (no funcional, `expo-sqlite` no soporta web) |
| `npm run tsc` | Verifica tipos sin emitir (TypeScript strict) |
| `npm run apk` | Genera un APK sideload con EAS Build (perfil `preview`, en la nube) |
| `npm run prebuild:android` | Genera/regenera `android/` (idempotente: solo corre si cambió `package.json`, `app.json`, `plugins/` o módulos locales) |
| `npm run prebuild:android:force` | Igual al anterior pero ignora el fingerprint y siempre corre con `--clean` |
| `npm run build:android` | Pipeline completo: prebuild idempotente + `assembleRelease`. Es el comando del 99% del tiempo |
| `npm run release` | Sincroniza `version` y `android.versionCode`, corre `tsc`, hace commit y crea tag `vX.Y.Z` para GitHub Releases |
| `postinstall` (auto) | Reaplica los parches de `patches/` con `patch-package` después de cada `npm install` (no se invoca manualmente) |

---

## Modelo de datos (resumen)

| Tabla                | Propósito                                                                            |
| -------------------- | ------------------------------------------------------------------------------------ |
| `Cuentas`            | Una fila por tipo de cuenta; saldo puede ser negativo en crédito.                    |
| `Gastos_Reales`      | Gastos efectivos con concepto, cuenta y fecha.                                       |
| `Depositos`          | Dinero que entra a una cuenta, con motivo opcional.                                  |
| `Transferencias`     | Reasignaciones internas entre cuentas (origen → destino).                            |
| `Catalogo_Conceptos` | Conceptos fijos con `monto_sugerido` (no es FK de gastos — sólo un _default_ de UI). |
| `Conceptos`          | Catálogo dinámico de conceptos usados (alimenta autocompletado).                     |
| `Gastos_Previstos`   | Planificación de gastos por día (funcionalidad futura).                              |
| `Planes_Recurrentes` | Planes que se repiten en días específicos de la semana.                              |

Las FKs usan `ON UPDATE CASCADE` para que renombrar un tipo de cuenta propague a las referencias. El esquema completo, migraciones y reglas de integridad están en [AGENTS.md §4](./AGENTS.md).

---

## Reglas de negocio (resumen)

- **Gastos**: monto > 0, validar saldo suficiente (excepto en `TARJETA_CREDITO` donde puede volverse negativo).
- **Depósitos**: monto > 0, registrar concepto opcional.
- **Transferencias**: origen ≠ destino, origen no puede ser `TARJETA_CREDITO`, saldo origen debe alcanzar.
- **Restauración de respaldo**: atómica, dentro de `withTransactionSync`. Borra todas las tablas operativas en orden inverso de FKs y re-inserta en orden de dependencia.
- **Todo** se ejecuta dentro de `withTransactionSync` para garantizar atomicidad (rollback ante cualquier fallo).

---

## Contribución

Lee primero [AGENTS.md](./AGENTS.md) — es vinculante. Toda propuesta de cambio debe:

1. Cumplir la arquitectura por capas y las reglas offline.
2. Actualizar `AGENTS.md` y/o `README.md` en el mismo commit (ver [AGENTS.md §7](./AGENTS.md)).
3. Pasar `npm run tsc` sin errores.

---

## Licencia

Privado / uso personal.
