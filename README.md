# Gastos — App de finanzas personales offline

App móvil para registrar gastos, gestionar saldos de **efectivo / débito / crédito / ahorro** y mantener un historial unificado. Todo funciona **100% sin conexión**: los datos viven en SQLite local, sin servidor, sin cuentas, sin sincronización.

> La arquitectura completa (esquema relacional, reglas de integridad, capas, nomenclatura) está en **[AGENTS.md](./AGENTS.md)**. Este README es la guía de uso y operación.

---

## Stack

- **React Native** (Expo SDK 56, new architecture)
- **TypeScript** con `strict: true`
- **SQLite** vía `expo-sqlite` (API síncrona, `journal_mode = WAL`)
- **React Navigation v7** (bottom tabs)
- **Expo Haptics** para feedback táctil
- **Expo SecureStore** para el hash del PIN (Keychain iOS / Keystore Android con respaldo hardware)
- **Expo LocalAuthentication** para huella / Face ID
- **Expo Crypto** para `SHA-256` del PIN + `salt` aleatorio
- **Expo Navigation Bar** para modo inmersivo en Android (oculta la barra de navegación del sistema, aparece con swipe desde abajo)
- **Expo FileSystem + Sharing + DocumentPicker** para exportar e importar respaldos JSON de la base (todo offline, 0% red)
- **Zod** para validar los respaldos importados y formularios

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
- **Historial con selector de período** (Día / Semana / Mes / Año) y navegación temporal (anterior / siguiente / ir a hoy). **Calendario visual mensual** ocultable mediante un botón flotante en la esquina superior derecha — cada día se colorea según su gasto (más oscuro = más gastó) con tap para saltar al detalle de ese día. Summary card con comparativa vs período anterior, mini-gráfico de barras (sin libs externas, puro View), top conceptos del período, y la lista completa de movimientos agrupada por día.
- **Plan con planes recurrentes**: crea planes que se repiten en días específicos de la semana (ej. "Camión ida" $24 Lun-Vie). Compara automáticamente lo planeado vs lo real en cada día, con selector de período **Día / Semana / Laborales (L-V) / Fin de semana (S-D)**. Identifica qué conceptos se pasaron del plan (⚠), cuáles quedaron dentro (✓), cuáles no se gastaron (○) y cuáles fueron gastos no planeados (?).
- **Tarjeta de crédito con deuda real**: el saldo puede ser negativo, pagar desde débito descuenta de débito y reduce la deuda simultáneamente.
- **Migraciones versionadas** con `PRAGMA user_version` — actualizar la app nunca borra los datos.
- **Catálogo de conceptos fijos** con monto sugerido. Al registrar un gasto desde el catálogo el monto se pre-rellena (editable). El monto final se copia a `Gastos_Reales` — los cambios futuros al catálogo **no** afectan registros viejos.
- **Refresco automático al cambiar de tab** vía `useFocusEffect` de React Navigation.
- **Tema de colores personalizable** (claro / oscuro / sistema): el usuario puede elegir el esquema de colores desde Ajustes. La preferencia se persiste en `expo-secure-store`. El tema se aplica dinámicamente a toda la interfaz mediante `ThemeProvider` y `useTheme()`.
- **Reset con doble verificación**: opción "Borrar datos" en Ajustes que exige escribir literalmente `BORRAR` en un modal antes de ejecutarse. Trunca todas las tablas operativas y re-siembra las 4 cuentas con saldo $0.00 dentro de una sola transacción (`withTransactionSync`).
- **Bloqueo de la app con PIN y biometría** (tab "Ajustes"): la app exige autenticación al abrir y cada vez que pasa a `background`. Al primer uso se crea un PIN de 6 dígitos (hasheado con `SHA-256` + `salt` en `expo-secure-store`, nunca en SQLite). Si el dispositivo lo permite, se ofrece activar biometría (huella / Face ID) como método principal, con el PIN como fallback. El bloqueo se renderiza como **overlay absoluto** sobre el navigator para preservar el estado de navegación (scroll, tab, formulario a medio llenar). Cambiar o desactivar el PIN requiere re-ingresar el PIN actual.
- **Respaldo y restauración** (tab "Ajustes" → sección "Respaldo"): exporta toda la base a un archivo JSON (8 tablas operativas) mediante la hoja de compartir del sistema — el usuario decide dónde guardarlo (Drive, correo, USB). Para restaurar, selecciona un archivo JSON del dispositivo y la app reemplaza los datos actuales dentro de una transacción atómica (todo-o-nada) tras confirmar escribiendo `RESTAURAR`. El JSON se valida con `zod` y un sistema de versiones impide importar respaldos de esquemas futuros o demasiado antiguos. Cero red: la app nunca sube ni descarga nada.

---

## Requisitos

| Herramienta | Versión |
|---|---|
| Node.js | ≥ 20 |
| npm | ≥ 10 |
| Expo Go (para pruebas) | última versión (descargar de Play Store / App Store) |
| Android Studio (opcional) | para emulador local o builds standalone |

---

## Cómo correr

```bash
# 1. Instalar dependencias
npm install

# 2. Alinear versiones a las del SDK
npx expo install --fix

# 3. Verificar tipos
npm run tsc

# 4. Iniciar Metro
npm start
```

Escanea el QR con **Expo Go** en el teléfono (misma red Wi-Fi que la PC), o usa un emulador:

```bash
npm run android      # Emulador Android
npm run ios          # Simulador iOS (requiere macOS)
```

> **Tip:** si Expo Go en Play Store dice "incompatible con SDK 56", descarga el APK específico desde [https://expo.dev/go](https://expo.dev/go) (sección SDK 56). Es un sideload oficial de Expo.

---

## Estructura del proyecto

```
gastos/
├── AGENTS.md            # Arquitectura, esquema, reglas (vinculante)
├── README.md            # Este archivo
├── app.json             # Configuración de Expo
├── eas.json             # Perfiles de EAS Build (dev / preview / production)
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
| `npm start` | Inicia Metro (servidor de desarrollo) |
| `npm run android` | Compila y arranca en emulador Android |
| `npm run ios` | Compila y arranca en simulador iOS |
| `npm run web` | Arranca en navegador (no funcional, `expo-sqlite` no soporta web) |
| `npm run tsc` | Verifica tipos sin emitir (TypeScript strict) |
| `npm run apk` | Genera un APK sideload con EAS Build (perfil `preview`) |

---

## Generar APK standalone (sideload)

El proyecto incluye `eas.json` con tres perfiles listos para usar:

| Perfil | Salida | Cuándo usarlo |
|---|---|---|
| `development` | APK con dev client (conecta a Metro) | Iteración rápida: cambias código y la app en el dispositivo se recarga sola |
| `preview` | **APK** firmado (sideload) | Tu uso diario en el S25 Ultra. Genera un APK que instalas manualmente |
| `production` | AAB (Android App Bundle) | Subir a Google Play Store |

Para distribución directa (sideload en tu Samsung Galaxy S25 Ultra):

```bash
# Instala EAS CLI una sola vez
npm install -g eas-cli
eas login

# Genera el APK (perfil preview, ya configurado en eas.json)
npm run apk
# o equivalente:
eas build --profile preview --platform android
```

EAS entrega una **URL del APK** al terminar (~10-15 min). Desde tu S25 Ultra:

1. Abre esa URL en Chrome.
2. Descarga → concede permiso de "Instalar apps de orígenes desconocidos" para Chrome/Archivos cuando lo pida.
3. Instala. **Tus datos se conservan** porque el `package` (`com.gastos.app`) no cambia.

### ¿Cuándo regenerar el APK?

| Cambiaste | ¿Regenerar APK? |
|---|---|
| Solo código JS/TS (lógica, UI, hooks) | **No** si usas un dev build. **Sí** si quieres un APK final |
| Dependencia nueva de Expo nativa (`expo-file-system`, `expo-secure-store`, etc.) | **Sí** |
| Versión de una dep nativa que ya tenías | **Sí** |
| `app.json`, `app.config.js`, iconos, splash | **Sí** |

### ¿Se pierden los datos al reinstalar el APK?

**No**, siempre que no cambies el `package` (`com.gastos.app` en `app.json:14`). Android trata como "misma app" cualquier APK que se instala encima con el mismo `package`, y conserva:

- La base SQLite en `/data/data/com.gastos.app/databases/`
- El hash del PIN y el flag de biometría en SecureStore (Keychain/Keystore)
- La preferencia de tema

Solo se pierden cuando:
- Desinstalas la app
- "Borrar datos" desde Ajustes del sistema
- Usas el botón "Borrar todos los datos" de la app (intencional)
- Cambias el `package` y reinstalas

### Backup como red de seguridad

Para no depender de la persistencia automática (cambio de dispositivo, pérdida, etc.) la app incluye **export/import JSON** (Ajustes → Respaldo):

- **Exportar respaldo**: genera `gastos-backup-YYYY-MM-DD.json` con las 8 tablas operativas y abre la hoja de compartir para que lo guardes en Drive, Gmail, USB, etc.
- **Restaurar respaldo**: selecciona un archivo `.json`, ves el resumen (cuántas filas de cada tabla contiene), escribes literalmente `RESTAURAR` y la app reemplaza todos los datos actuales. La operación es atómica (todo-o-nada, rollback ante cualquier error).

**Lo que NO incluye el respaldo**: el PIN, el flag de biometría ni el tema. Esos son *del dispositivo actual* (SecureStore). Restaurar un respaldo en un teléfono nuevo no transfiere el PIN.

---

## Modelo de datos (resumen)

| Tabla | Propósito |
|---|---|
| `Cuentas` | Una fila por tipo de cuenta; saldo puede ser negativo en crédito. |
| `Gastos_Reales` | Gastos efectivos con concepto, cuenta y fecha. |
| `Depositos` | Dinero que entra a una cuenta, con motivo opcional. |
| `Transferencias` | Reasignaciones internas entre cuentas (origen → destino). |
| `Catalogo_Conceptos` | Conceptos fijos con `monto_sugerido` (no es FK de gastos — sólo un *default* de UI). |
| `Conceptos` | Catálogo dinámico de conceptos usados (alimenta autocompletado). |
| `Gastos_Previstos` | Planificación de gastos por día (funcionalidad futura). |

Las FKs usan `ON UPDATE CASCADE` para que renombrar un tipo de cuenta propague a las referencias. El esquema completo, migraciones y reglas de integridad están en [AGENTS.md §4](./AGENTS.md).

---

## Reglas de negocio (resumen)

- **Gastos**: monto > 0, validar saldo suficiente (excepto en `TARJETA_CREDITO` donde puede volverse negativo).
- **Depósitos**: monto > 0, registrar concepto opcional.
- **Transferencias**: origen ≠ destino, origen no puede ser `TARJETA_CREDITO`, saldo origen debe alcanzar.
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
