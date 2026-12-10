# AGENTS.md — Guía de Arquitectura y Estilo

> Documento rector para el desarrollo de la app móvil de finanzas personales **offline**.
> Stack: **React Native (Expo SDK 51+)** + **SQLite (expo-sqlite)**.
> Toda decisión de código debe alinearse con este documento.

---

## 1. Filosofía del Proyecto

- **100% Offline-first (con excepción acotada para actualizaciones OTA).** Ningún módulo de negocio, persistencia ni UI debe hacer `fetch`, `axios`, `WebSocket` ni enviar datos del usuario a servidores externos. La **única** excepción permitida es `src/services/UpdateService.ts`, que realiza peticiones `GET` de solo lectura vía HTTPS contra dominios oficiales de GitHub (`github.com` / `githubusercontent.com`) para detectar y descargar nuevas releases firmadas en Android (ver §5).
- **Rapidez de registro** como métrica principal: el "Registro Rápido" debe completarse en ≤ 3 toques visibles.
- **Datos como fuente de verdad.** El estado en memoria es un espejo de SQLite; nunca al revés.
- **Modularidad estricta.** Cada feature vive en su propia carpeta y se comunica con el resto sólo vía _hooks_ o _servicios_ exportados.

---

## 2. Estándar de Nomenclatura

### 2.1 Variables y funciones

- `camelCase` para variables, funciones, hooks, métodos y propiedades de objetos.
- `UPPER_SNAKE_CASE` para constantes globales inmutables (ej. `MONTHS_ES`, `DB_NAME`).
- `PascalCase` para componentes React, tipos, interfaces, clases y contextos.
- Booleanos con prefijo semántico: `is`, `has`, `can`, `should` (ej. `isLoading`, `hasOverdraft`).
- Funciones de consulta: `get + Entidad + Criterio` (ej. `getSpentToday`, `getAccounts`).
- Funciones de mutación: verbo en imperativo + `Entidad` (ej. `addExpense`, `updateAccountBalance`).

### 2.2 Componentes

- Un componente por archivo. Nombre del archivo = nombre del componente (ej. `QuickExpenseForm.tsx`).
- Props tipadas con `interface NombreProps` exportada.
- Componentes puros por defecto; estado local sólo cuando no comparta información.

### 2.3 Estilos

- `StyleSheet.create` al final del archivo, exportado como `styles`.
- Evitar estilos inline salvo para valores dinámicos calculados en runtime.
- Tokens de diseño (colores, espaciados, radios) centralizados en `src/theme/tokens.ts`.

---

## 3. Estructura de Directorios

```
gastos/
├── AGENTS.md
├── app.json
├── eas.json
├── package.json
├── tsconfig.json
├── babel.config.js
├── index.ts
├── assets/
│   ├── icon.png
│   ├── splash.png
│   └── adaptive-icon.png
├── .github/
│   └── workflows/
│       ├── ci.yml                      # Verificación de tipos en push/PR
│       └── release-apk.yml             # Build ARM64 firmado, SHA-256, version.json y GitHub Release
├── docs/
│   ├── RELEASES_Y_ACTUALIZACIONES.md   # Guía de keystore, GitHub Secrets y flujo OTA
│   └── SYNC_SESIONES.md
├── modules/
│   └── apk-installer/                  # Expo Module local (Kotlin): versión nativa, SHA-256 e instalador APK
├── patches/
│   └── @react-native+gradle-plugin+0.85.3.patch
├── plugins/
│   ├── withAndroidDisableBackup.js     # Plugin Expo config custom (allowBackup="false")
│   ├── withAndroidReleaseSigning.js    # Plugin Expo config custom (firma release vía key.properties + guarda CI)
│   └── withApkUpdater.js               # Plugin Expo config custom (permisos OTA, HTTPS-only, FileProvider)
├── scripts/
│   ├── build-android.js             # Compilación local Gradle (assembleRelease)
│   ├── prebuild-if-needed.js        # Prebuild idempotente con fingerprint SHA-256
│   ├── release.js                   # Bump sincronizado + tsc + commit + tag anotado vX.Y.Z
│   ├── sync-opencode-storage.ps1
│   └── unsync-opencode-storage.ps1
└── src/
    ├── app/
    │   └── App.tsx                  # Punto de entrada, providers y navegación
    ├── theme/
    │   ├── tokens.ts                # Colores (light/dark), spacing, typography, radii
    │   ├── ThemeContext.tsx          # ThemeProvider + useTheme hook (persiste en SecureStore)
    │   └── index.ts
    ├── domain/                      # Reglas de negocio puras
    │   └── transferRules.ts         # Definición centralizada de reglas de transferencias
    ├── database/
    │   ├── connection.ts            # Singleton de expo-sqlite
    │   ├── migrations.ts            # Esquema + migraciones versionadas (v1 a v7)
    │   └── seed.ts                  # Datos iniciales (Efectivo, Débito, Crédito)
    ├── repositories/                # Capa de acceso a datos (única que toca SQL)
    │   ├── AccountsRepository.ts
    │   ├── RecurringPlansRepository.ts
    │   ├── RealExpensesRepository.ts
    │   ├── DepositsRepository.ts
    │   ├── TransfersRepository.ts
    │   ├── CatalogRepository.ts
    │   ├── ConceptsRepository.ts
    │   └── BackupRepository.ts        # Lectura/escritura cross-table para export/import
    ├── services/                    # Lógica de negocio (combina repos + reglas)
    │   ├── AccountService.ts
    │   ├── AuthService.ts            # PIN (PBKDF2-SHA256) + biometría + lockout (SecureStore)
    │   ├── BackupService.ts          # Export/import de respaldos JSON v2 firmados HMAC-SHA256
    │   ├── CatalogService.ts
    │   ├── DataSync.ts              # Bus de invalidación debounced (notifyDataChanged)
    │   ├── ExpenseService.ts
    │   ├── HistoryService.ts
    │   ├── PlanningService.ts
    │   ├── ResetService.ts
    │   └── UpdateService.ts         # Actualizaciones OTA solo-lectura vía GitHub Releases + SHA-256
    ├── hooks/                       # Hooks reutilizables de UI
    │   ├── useAccounts.ts
    │   ├── useAppLock.tsx            # AuthProvider + estado de bloqueo (capa UI)
    │   ├── useAppUpdater.tsx         # AppUpdaterProvider + check silencioso (12h) + descarga/instalación
    │   ├── useBackup.ts              # Estado de export/import + loading/error
    │   ├── useCatalog.ts
    │   ├── useConceptSuggestions.ts  # Autocompletado debounced (150ms)
    │   ├── useDoubleBackToExit.ts    # Confirmación de salida con doble back
    │   ├── useImmersiveMode.ts       # Modo inmersivo Android (debounced + toggle)
    │   ├── useMonthCalendar.ts
    │   ├── useMovementsByRange.ts
    │   ├── usePlannedVsActual.ts
    │   ├── useRecurringPlans.ts
    │   ├── useResource.ts            # Factory genérico de suscripción a DataSync / focus
    │   └── useSheetSpring.ts         # Hook de Spring con rebote (overshoot) para Sheets
    ├── components/                  # UI genérica reutilizable
    │   ├── BackupSection.tsx
    │   ├── BarChart.tsx
    │   ├── ComparisonRow.tsx          # Fila visual con barras planeado/real
    │   ├── ConfirmDeleteModal.tsx
    │   ├── DateNavigator.tsx
    │   ├── DatePickerSheet.tsx        # DatePicker modal reutilizable (MonthCalendar)
    │   ├── DayComparisonCard.tsx      # Tarjeta por día (variante barras/iconos)
    │   ├── EditExpenseSheet.tsx       # Edición de gasto (Keypad + DatePicker + PaymentMethod)
    │   ├── FormField.tsx             # Input con label + error
    │   ├── Header.tsx
    │   ├── MonthCalendar.tsx
    │   ├── PeriodSelector.tsx
    │   ├── PinConfirmModal.tsx        # Confirmación con PIN (reusa PinPad)
    │   ├── PlanSummaryCard.tsx
    │   ├── ResetConfirmSheet.tsx      # Palabra mágica "BORRAR"
    │   ├── RestoreConfirmSheet.tsx    # Palabra mágica "RESTAURAR"
    │   ├── SetInitialBalancesSheet.tsx # Captura de saldos iniciales directos
    │   ├── Sheet.tsx                  # Shell genérico con KeyboardAvoidingView
    │   ├── SmallButton.tsx            # Botón compacto con variantes (default, ghost, danger)
    │   ├── SummaryCard.tsx
    │   ├── TopConcepts.tsx
    │   ├── TransferSheet.tsx
    │   ├── UpdateBanner.tsx           # Banner discreto cuando hay nueva release disponible
    │   └── UpdateSheet.tsx            # Bottom sheet de changelog, descarga con progreso e instalación
    ├── features/                    # Pantallas/funcionalidades de negocio
    │   ├── quickExpense/
    │   │   ├── QuickExpenseScreen.tsx
    │   │   ├── components/
    │   │   │   ├── ConceptAutocomplete.tsx
    │   │   │   ├── PaymentMethodToggle.tsx
    │   │   │   └── AmountKeypad.tsx
    │   │   └── index.ts
    │   ├── accounts/
    │   │   ├── AccountsScreen.tsx
    │   │   └── components/AccountCard.tsx
    │   ├── catalog/
    │   │   ├── CatalogScreen.tsx
    │   │   └── components/CatalogItem.tsx
    │   ├── history/
    │   │   ├── HistoryScreen.tsx
    │   │   └── components/
    │   │       ├── DaySummary.tsx
    │   │       └── MovementItem.tsx
    │   ├── plannedExpenses/
    │   │   ├── PlannedExpensesScreen.tsx
    │   │   └── components/
    │   │       └── RecurringPlanForm.tsx
    │   ├── dailyComparison/
    │   │   ├── DailyComparisonScreen.tsx
    │   │   └── index.ts
    │   ├── lock/                      # Overlay de bloqueo (PIN + biometría)
    │   │   ├── LockScreen.tsx
    │   │   ├── LockSetupGate.tsx
    │   │   ├── index.ts
    │   │   └── components/
    │   │       ├── PinDots.tsx
    │   │       ├── PinPad.tsx
    │   │       └── BiometricButton.tsx
    │   └── security/                  # Pantalla "Ajustes" para PIN, biometría, backup, reset
    │       └── SecuritySettingsScreen.tsx
    ├── navigation/
    │   ├── RootNavigator.tsx          # Bottom-tabs + `SwipeContainer` (swipe lateral entre tabs)
    │   └── types.ts
    ├── types/
    │   ├── backup.ts                # Schemas Zod v2 + tipos de respaldo
    │   └── models.ts                # Tipos compartidos (Account, Expense, etc.)
    ├── utils/
    │   ├── color.ts                 # hexToRgb con validación y fallback seguro
    │   ├── crypto.ts                # constantTimeEqual para comparación segura de hashes
    │   ├── currency.ts              # parseAmount (soporta comas/miles) + formatCurrency + classifyDelta
    │   ├── date.ts                  # Helpers ISO-8601
    │   └── id.ts                    # Generador de IDs locales (uuid v4)
    └── constants/
        └── index.ts
```

### Reglas de dependencia (capas)

```
features/  →  hooks/  →  services/  →  repositories/  →  database/
   ↑                                                         ↑
   └───────────────  components/  ───────────────────────────┘
```

- **Prohibido** importar `database/` directamente desde `features/` o `components/`.
- **Prohibido** usar `useState` para datos persistentes; usar hooks que lean de SQLite.
- **Prohibido** instanciar más de una conexión a SQLite.
- **Prohibido** commitear la carpeta `android/` (ni `ios/`). Está en `.gitignore` porque se regenera con `expo prebuild`. Cada colaborador corre `npm run prebuild:android` localmente cuando cambia `app.json` o dependencias nativas.

---

## 4. Esquema Relacional de SQLite

> Motor: **expo-sqlite** con `synchronous` API y `journal_mode = WAL`.
> Llaves primarias `TEXT` (UUID v4 generado en cliente) para evitar colisiones futuras.
>
> **Implementación**: `utils/id.ts` expone `generateId()` que delega en `uuid.v4()` con el polyfill `react-native-get-random-values` (cargado en `src/app/App.tsx` línea 1). Nunca usar `Date.now() + Math.random()`: colisiona en inserciones dentro del mismo milisegundo (batch imports). Para nuevas tablas o columnas con PK, siempre asigná `id: generateId()` en el servicio antes de enviar al repo.
> Fechas almacenadas como `TEXT` en ISO-8601 (`YYYY-MM-DD HH:mm:ss`) para legibilidad y ordenamiento.

### 4.1 Tabla `Cuentas`

Almacena los saldos disponibles por método de pago. Sólo debe existir un registro por tipo.

| Columna      | Tipo | Restricciones       | Descripción                                                                                   |
| ------------ | ---- | ------------------- | --------------------------------------------------------------------------------------------- |
| `id`         | TEXT | PRIMARY KEY         | UUID                                                                                          |
| `tipo`       | TEXT | NOT NULL, UNIQUE    | `'EFECTIVO'` \| `'TARJETA_DEBITO'` \| `'TARJETA_CREDITO'` \| `'AHORRO'`                       |
| `saldo`      | REAL | NOT NULL, DEFAULT 0 | Saldo actual en moneda local. **En `TARJETA_CREDITO` puede ser negativo** y representa deuda. |
| `created_at` | TEXT | NOT NULL            | Timestamp ISO                                                                                 |
| `updated_at` | TEXT | NOT NULL            | Timestamp ISO                                                                                 |

### 4.2 Tabla `Conceptos`

Catálogo dinámico de conceptos usados (alimenta el autocompletado del campo Concepto).

| Columna        | Tipo    | Restricciones       | Descripción                               |
| -------------- | ------- | ------------------- | ----------------------------------------- |
| `id`           | TEXT    | PRIMARY KEY         | UUID                                      |
| `nombre`       | TEXT    | NOT NULL, UNIQUE    | Texto normalizado (trim + lowercase)      |
| `uso_count`    | INTEGER | NOT NULL, DEFAULT 1 | Veces que se ha usado (ordenar historial) |
| `last_used_at` | TEXT    | NOT NULL            | Timestamp ISO                             |

### 4.3 Tabla `Gastos_Previstos`

Planificación de gastos por día. Genera la checklist.

| Columna          | Tipo    | Restricciones       | Descripción                        |
| ---------------- | ------- | ------------------- | ---------------------------------- |
| `id`             | TEXT    | PRIMARY KEY         | UUID                               |
| `concepto`       | TEXT    | NOT NULL            | Texto libre escrito por el usuario |
| `monto_previsto` | REAL    | NOT NULL, CHECK > 0 | Monto estimado                     |
| `fecha`          | TEXT    | NOT NULL            | `YYYY-MM-DD` (día planificado)     |
| `categoria`      | TEXT    | NULL                | Opcional, para futuras mejoras     |
| `completado`     | INTEGER | NOT NULL, DEFAULT 0 | 0 = pendiente, 1 = marcado         |
| `created_at`     | TEXT    | NOT NULL            | Timestamp ISO                      |

Índices: `idx_previstos_fecha` sobre `fecha`.

### 4.4 Tabla `Gastos_Reales`

Registro de gastos efectivamente realizados. Es la fuente de los "Gastos Reales" del día.

| Columna       | Tipo | Restricciones                 | Descripción                                                             |
| ------------- | ---- | ----------------------------- | ----------------------------------------------------------------------- |
| `id`          | TEXT | PRIMARY KEY                   | UUID                                                                    |
| `monto`       | REAL | NOT NULL, CHECK > 0           | Monto gastado                                                           |
| `concepto`    | TEXT | NOT NULL                      | Texto libre (puede no existir en tabla Conceptos)                       |
| `concepto_id` | TEXT | NULL, FK → `Conceptos.id`     | Si el concepto fue seleccionado del historial                           |
| `cuenta_tipo` | TEXT | NOT NULL, FK → `Cuentas.tipo` | `'EFECTIVO'` \| `'TARJETA_DEBITO'` \| `'TARJETA_CREDITO'` \| `'AHORRO'` |
| `fecha`       | TEXT | NOT NULL                      | `YYYY-MM-DD` del gasto                                                  |
| `created_at`  | TEXT | NOT NULL                      | Timestamp ISO                                                           |
| `notas`       | TEXT | NULL                          | Observaciones opcionales                                                |

Índices:

- `idx_reales_fecha` sobre `fecha`
- `idx_reales_cuenta_fecha` sobre `(cuenta_tipo, fecha)`

### 4.5 Tabla `Depositos`

Registro de dinero que **entra** a una cuenta (nómina, transferencias recibidas, abonos manuales, pagos directos a crédito).

| Columna       | Tipo | Restricciones                 | Descripción                              |
| ------------- | ---- | ----------------------------- | ---------------------------------------- |
| `id`          | TEXT | PRIMARY KEY                   | UUID                                     |
| `cuenta_tipo` | TEXT | NOT NULL, FK → `Cuentas.tipo` | Cuenta que recibe el dinero              |
| `monto`       | REAL | NOT NULL, CHECK > 0           | Monto depositado                         |
| `concepto`    | TEXT | NULL                          | Motivo opcional (ej. "Nómina", "Cambio") |
| `fecha`       | TEXT | NOT NULL                      | `YYYY-MM-DD`                             |
| `created_at`  | TEXT | NOT NULL                      | Timestamp ISO                            |

Índices: `idx_depositos_fecha` sobre `fecha`; `idx_depositos_cuenta_fecha` sobre `(cuenta_tipo, fecha)`.

### 4.6 Tabla `Transferencias`

Movimientos de dinero **entre cuentas** (no son gastos ni ingresos, son reasignaciones internas). Casos: "Retiro" (débito → efectivo), "Para el ahorro" (débito → ahorro), "Pago de crédito" (débito → crédito), "Desde ahorro" (ahorro → débito).

| Columna        | Tipo | Restricciones                 | Descripción                  |
| -------------- | ---- | ----------------------------- | ---------------------------- |
| `id`           | TEXT | PRIMARY KEY                   | UUID                         |
| `origen_tipo`  | TEXT | NOT NULL, FK → `Cuentas.tipo` | Cuenta que entrega el dinero |
| `destino_tipo` | TEXT | NOT NULL, FK → `Cuentas.tipo` | Cuenta que recibe el dinero  |
| `monto`        | REAL | NOT NULL, CHECK > 0           | Monto transferido            |
| `concepto`     | TEXT | NULL                          | Motivo opcional              |
| `fecha`        | TEXT | NOT NULL                      | `YYYY-MM-DD`                 |
| `created_at`   | TEXT | NOT NULL                      | Timestamp ISO                |

Índices: `idx_transferencias_fecha` sobre `fecha`.

### 4.7 Tabla `Catalogo_Conceptos`

Catálogo de **conceptos fijos** definidos por el usuario, cada uno con un `monto_sugerido` por defecto. Al registrar un gasto desde el autocompletado del Inicio, si el usuario elige un item del catálogo, el monto sugerido se pre-rellena (pero puede modificarlo en el momento). El monto **final** se copia a `Gastos_Reales.monto` — los cambios posteriores al catálogo **no afectan** los registros históricos.

| Columna          | Tipo    | Restricciones       | Descripción                               |
| ---------------- | ------- | ------------------- | ----------------------------------------- |
| `id`             | TEXT    | PRIMARY KEY         | UUID                                      |
| `nombre`         | TEXT    | NOT NULL, UNIQUE    | Texto normalizado (trim + lowercase)      |
| `monto_sugerido` | REAL    | NOT NULL, CHECK > 0 | Precio sugerido actual (editable)         |
| `activo`         | INTEGER | NOT NULL, DEFAULT 1 | 0 = oculto en autocompletado, 1 = visible |
| `created_at`     | TEXT    | NOT NULL            | Timestamp ISO                             |
| `updated_at`     | TEXT    | NOT NULL            | Timestamp ISO                             |

Índices: `idx_catalogo_activo` sobre `activo`.

> **Decisión clave:** `Catalogo_Conceptos` **no** tiene FK con `Gastos_Reales`. Es solo una "plantilla" de UI; el gasto es autónomo una vez registrado. Esto garantiza la inmutabilidad del historial ante cambios de precio en el catálogo.

### 4.8 Diagrama lógico de relaciones

```
Cuentas (1) ──< (N) Gastos_Reales   [por cuenta_tipo]
Cuentas (1) ──< (N) Depositos      [por cuenta_tipo]
Cuentas (1) ──< (N) Transferencias [por origen_tipo y destino_tipo]
Conceptos (1) ──< (N) Gastos_Reales [por concepto_id, opcional]
Catalogo_Conceptos es independiente (referenciado sólo por la UI, no por FK)

Gastos_Previstos y Gastos_Reales NO se enlazan por FK:
  se comparan en la capa de servicio por (fecha, concepto normalizado).
```

### 4.9 Reglas de integridad (en servicios, no en DB)

- Al insertar un `Gasto_Real`:
  1. Validar `monto > 0`.
  2. Verificar `saldo >= monto` en la cuenta correspondiente, **excepto si la cuenta es `TARJETA_CREDITO`** (el saldo puede volverse negativo, representando deuda acumulada).
  3. Iniciar **transacción**: restar del `Cuentas.saldo` + insertar gasto + upsert en `Conceptos`.
  4. Si falla, `ROLLBACK` y propagar el error.
- Al insertar un `Deposito`:
  1. Validar `monto > 0`.
  2. Verificar que la cuenta destino exista.
  3. Iniciar **transacción**: sumar al `Cuentas.saldo` + insertar depósito.
- Al insertar una `Transferencia`:
  1. Validar `monto > 0` y que la combinación `origenTipo → destinoTipo` esté en `TRANSFER_RULES` (fuente única de verdad en `domain/transferRules.ts`). Combinaciones permitidas: Débito → Efectivo ("Retiro"), Débito → Ahorro ("Para ahorro"), Débito → Crédito ("Pagar crédito"), Ahorro → Débito ("Mover a débito").
  2. Verificar `saldo >= monto` en el origen.
- Al insertar o actualizar un `Catalogo_Concepto`:
  1. `nombre` debe ser único (case-insensitive tras `trim().toLowerCase()`).
  2. `monto_sugerido > 0`.
  3. **No** se referencia desde `Gastos_Reales`: cambiar el catálogo nunca altera el historial.
  4. Iniciar **transacción**: insertar o actualizar en `Catalogo_Conceptos`.
  5. Si falla, `ROLLBACK` y propagar el error.
- Al establecer o ajustar un **Saldo Inicial**:
  1. Validar `nuevoSaldo` en el rango `[-1,000,000,000, 1,000,000,000]`. Para cuentas no crediticias (`EFECTIVO`, `TARJETA_DEBITO`, `AHORRO`), `nuevoSaldo >= 0`.
  2. Para `TARJETA_CREDITO`, permitir saldos negativos (deuda acumulada) o positivos (saldo a favor).
  3. Iniciar **transacción** (`AccountService.setInitialBalancesBatch` / `updateAccountBalanceDirect`): reescribe el saldo directamente mediante `AccountsRepository.updateSaldo`.
  4. **No** inserta registros en la tabla `Depositos` ni `Gastos_Reales`. Garantiza que los concentrados e historial de ingresos/gastos no se contaminen.
  5. Notifica cambios a toda la UI mediante `notifyDataChanged()`.
- Nunca eliminar `Cuentas`; los saldos siempre pueden volver a 0.
- Borrar un `Gasto_Real` debe revertir el saldo (transacción inversa).
  - **Implementación**: `ExpenseService.deleteExpense(id)` en `services/ExpenseService.ts` es el único entrypoint permitido. Ejecuta dentro de `withTransactionSync`: lee el gasto con `RealExpensesRepository.getById`, recupera la cuenta con `AccountsRepository.getByType`, llama `AccountsRepository.updateSaldo(cuentaTipo, saldo + monto)` (inverso al insert, que restaba) y finalmente `RealExpensesRepository.deleteById`.
  - **Prohibido** consumir `RealExpensesRepository.deleteById` desde `features/` o `components/`: no revierte saldo por sí solo.
  - Válido para las 4 cuentas, incluida `TARJETA_CREDITO`: su saldo puede ser negativo (representa deuda) y la suma devuelve el saldo (deuda) a su estado anterior.
  - **UI**: el único punto de entrada visible al usuario es el botón "Eliminar gasto" dentro de `EditExpenseSheet` (sección "Zona peligrosa", separada de los botones Cancelar/Guardar por un divider). Al pulsarlo se muestra un `Alert.alert` con el monto y la cuenta destino del reembolso ("Se devolverán $X.XX a Efectivo"). Confirmar elimina el gasto y cierra el sheet. El hook `useMovementsByRange` se refresca automáticamente vía `notifyDataChanged`.
- `ResetService.resetAllData` es la acción de "Borrar datos" de Ajustes. Dentro de `withTransactionSync` debe `DELETE` de las **8 tablas operativas** en orden de FK hijos→padres: `Transferencias`, `Depositos`, `Gastos_Reales`, `Gastos_Previstos`, `Catalogo_Conceptos`, `Planes_Recurrentes`, `Conceptos`, `Cuentas` — en ese orden. Después debe re-llamar `seedAccounts(db)` para recrear las 4 cuentas con saldo 0. Omitir cualquiera de las 8 tablas deja artefactos (es un bug, no una opción).

### 4.10 Seguridad de la app (PIN + biometría)

> **No** es parte del esquema relacional: las credenciales viven en `expo-secure-store` (Keychain iOS / Keystore Android con respaldo hardware), **nunca** en SQLite.

- **PIN** de longitud fija `PIN_LENGTH = 6` dígitos numéricos. Se almacena como PBKDF2-SHA256 (600,000 iteraciones, OWASP 2023) con el formato `pbkdf2-600000$<saltB64>$<hashB64>`. También soporta formatos legacy `sha256$<saltHex>$<hashHex>` y hash raw de versiones previas (migración automática al cambiar o actualizar el PIN).
- **Clave de respaldo**: `auth.backup.signer` es un secreto aleatorio de 32 bytes guardado en SecureStore para firmar los respaldos JSON (HMAC-SHA256).
- **Rate-limiting y Lockout del PIN (VUL-1, VUL-018)**: `MAX_PIN_ATTEMPTS = 5` fallos consecutivos. Al superarlo, se aplica un bloqueo progresivo (`LOCKOUT_DURATIONS_MS`: 30s, 1m, 5m, 30m).
  - VUL-018: el lockout está anclado al timestamp del primer bloqueo (`auth.pin.firstLockout` en SecureStore) y se calcula con `cumulativeLockoutMs(attempts)`. Es resistente a manipulación del reloj del dispositivo (clock-skew/rewind).
  - `PinLockedError` expone `remainingMs`. `LockScreen` y `PinConfirmModal` muestran un temporizador regresivo y deshabilitan la entrada hasta que expire.
- **Biometría**: `auth.biometric.enabled` (`"1"` / `"0"`) en `SecureStore`. La disponibilidad real del hardware se consulta con `expo-local-authentication.hasHardwareAsync()` + `isEnrolledAsync()` + `supportedAuthenticationTypesAsync()` y se actualiza dinámicamente cada vez que la app vuelve a `active` (`AppState`).
- **Modo inmersivo (VUL-019)**: oculta la barra de navegación del sistema en Android (`expo-navigation-bar`). Configurable por el usuario desde Ajustes (`app.ui.immersiveMode` en SecureStore), con debounce de 1s tras swipe y fallback seguro para evitar que la barra quede invisible permanentemente.
- **Estados** del `useAppLock`: `loading` → `noPin` (forzar setup) → `locked`/`unlocked`. La transición `unlocked` → `locked` ocurre **únicamente** cuando `AppState` pasa a `background` (listener registrado en el `AuthProvider`).
  - **Decisión**: NO se bloquea en `'inactive'`. Ese estado es **transitorio** y se dispara por overlays del sistema que NO implican que la app dejó de ser el foco del usuario: file picker (`DocumentPicker`), share sheet (`Sharing`), central de notificaciones, llamada entrante, control center, etc. Si bloqueamos en `'inactive'`, cada export o import de respaldo obliga al usuario a re-autenticarse con Face ID + PIN, generando un ciclo confuso y rompiendo el flujo de restaurar/exportar (BUG-RESTORE-1: ciclo Face ID + file picker + RESTAURAR).
  - El único estado que indica "el usuario ya no está mirando la app" es `'background'`. En Android, abrir el file picker manda la app a `'background'` (actividad separada); en iOS, la manda a `'inactive'` mientras el sheet del sistema está encima. El nuevo comportamiento bloquea solo cuando el usuario cambia a otra app, bloquea el celular, o sale de la app desde el task switcher.
- **`AuthProvider`** vive en `App.tsx` envolviendo `RootNavigator`. Cuando el estado es `locked`, `LockScreen` se renderiza como **overlay absoluto** encima del navigator para preservar el estado de navegación.
- **Confirmación con PIN (VUL-3)**: la acción destructiva "Borrar todos los datos" desde Ajustes exige re-ingresar el PIN vía `PinConfirmModal` antes de mostrar el sheet de confirmación. Si el usuario no tiene PIN configurado (`noPin`), el modal se omite.
- **Cambio / desactivación de PIN** desde `Ajustes` requiere re-ingresar el PIN actual; `AuthService.disableWithPin` verifica y luego borra `salt` + `hash` + flag de biometría + contadores de lockout.
- La **biometría no es método de recuperación**: si el usuario falla/cancela biometría debe poder usar el PIN. Por eso `disableDeviceFallback: true` en `LocalAuthentication.authenticateAsync` (no delegamos al passcode del sistema).
- **Tema de colores**: el usuario puede elegir entre **9 presets nombrados** desde Ajustes: `light`, `dark`, `autoLightDark` (sigue el esquema del SO), `glass` (glassmorphism translúcido), `bubble` (esquinas muy redondas + sombras suaves), `neon` (cyberpunk neón), `pastel` (mascotas suaves), `forest` (verde bosque oscuro) y `mono` (monocromo). La preferencia se guarda en `SecureStore` bajo la clave `app.theme.preset`. `ThemeProvider` envuelve toda la app en `App.tsx` y expone `useTheme()` que retorna `{ preset, isDark, colors, effects, availablePresets, setPreset }`. Todos los componentes obtienen los colores dinámicos vía `useTheme()` en lugar de importar `colors` estáticos.
  - **Migración legacy**: si existe la clave antigua `app.theme.mode` (`system`/`light`/`dark`), el primer arranque la migra automáticamente a `app.theme.preset` mapeando `system`→`autoLightDark`, `light`→`light`, `dark`→`dark`. La clave legacy no se borra (best-effort) por si hay rollback.
  - **Definición de presets**: `src/theme/tokens.ts` exporta `PRESETS: ThemePresetDefinition[]`, cada uno con `key`, `label`, `glyph`, `isDark`, `followsSystem`, `colors`, `effects`. `ThemeEffects` contiene flags `glass`/`bubble` + `surfaceRadius`, `backdropBlur`, `translucentOverlay` que los componentes consumen opt-in vía `useTheme().effects`. Para añadir un nuevo preset: agregarlo al arreglo `PRESETS` con su `ThemeColors` completa (los 23 tokens) y su `ThemeEffects`.
  - **Restricción Android**: React Native no soporta `backdrop-filter` CSS real y `expo-blur` sólo funciona en iOS. El preset `glass` se implementa con `colors.surface` en formato `rgba(..., 0.78)` + bordes translúcidos + `shadow`/`cardShadow` como fallback. El `blurRadius` de `ThemeEffects.backdropBlur` está disponible para imágenesOverlay pero no produce blur real sobre Views en Android.

### 4.11 Respaldo y restauración (export/import JSON)

> **Propósito**: permitir al usuario sacar una copia de seguridad de su base SQLite a un archivo JSON, y restaurarla después (cambio de dispositivo, recuperación tras un error, mudanza de teléfono). **No** es parte del esquema relacional: el archivo vive en el sistema de archivos del usuario.

- **Formato y Firma (VUL-009, VUL-010)**: un objeto JSON `BackupPayload` versión 2:
  ```
  {
    schemaVersion: 2,          // CURRENT_BACKUP_VERSION = 2
    appVersion: string,        // Versión real de app.json (vía Constants.expoConfig.version)
    appPlatform: 'android' | 'ios' | 'unknown',
    exportedAt: string,        // ISO-8601 UTC
    exportedAtDevice: string,  // timestamp local (YYYY-MM-DD HH:mm:ss)
    tables: {
      cuentas: Account[],
      conceptos: Concept[],
      gastosReales: RealExpense[],
      gastosPrevistos: PlannedExpense[],
      depositos: Deposit[],
      transferencias: Transfer[],
      catalogoConceptos: CatalogoConcepto[],
      planesRecurrentes: PlanRecurrente[],
    },
    signature: string,         // HMAC-SHA256 del contenido firmada con clave aleatoria (auth.backup.signer)
  }
  ```
- **Versionado y Firma**: `CURRENT_BACKUP_VERSION = 2` y `MIN_SUPPORTED_BACKUP_VERSION = 1`. Los respaldos v2 incluyen firma HMAC-SHA256 (`signature`). Al importar, si la firma no coincide (ej. el archivo proviene de otro dispositivo o fue modificado), `BackupService.pickBackupFile` retorna un indicador `signatureWarning: true` y la UI muestra una advertencia de seguridad permitiendo importar bajo el propio riesgo del usuario. Si la firma directamente falta en v2 o está corrupta, se rechaza. Los respaldos v1 (legacy) sin firma se aceptan por backward compatibility.
- **Validación estricta (VUL-017, VUL-015)**: los esquemas Zod en `src/types/backup.ts` limitan la longitud máxima de todos los strings (IDs ≤ 36, conceptos ≤ 200, notas ≤ 500) y restringen los saldos al rango ±$1,000,000,000 (coincidiendo con la migración v7 de SQLite).
- **Lo que NO se respalda**: PIN, flag de biometría, ni el tema de colores. Esos viven en `SecureStore` (Keychain/Keystore) y son estrictamente _del dispositivo actual_. Restaurar un respaldo en un teléfono nuevo no transfiere el PIN; el usuario deberá crear uno nuevo.
- **Lo que SÍ se respalda**: **todo** el contenido de las 8 tablas operativas (Cuentas, Conceptos, Gastos_Reales, Gastos_Previstos, Depositos, Transferencias, Catalogo_Conceptos, Planes_Recurrentes).
- **Exportar** (`BackupService.exportBackup`):
  1. Llama a `BackupRepository.exportAll(db)` que recorre las 8 tablas y devuelve los datos en el formato TS del modelo.
  2. Empaqueta en `BackupPayload` con metadatos reales y genera la firma HMAC-SHA256.
  3. `JSON.stringify(..., null, 2)` para que sea legible si el usuario abre el archivo.
  4. Escribe a `Paths.cache/gastos-backup-YYYY-MM-DD.json` con `expo-file-system` (nueva API `File`).
  5. Abre la hoja de compartir del sistema con `expo-sharing` → el usuario decide dónde guardarlo (Drive, Gmail, USB, etc.). No se sube nada a ningún servidor de forma automática: es 100% offline-first.
- **Importar** (`BackupService.restoreBackup(payload)`):
  1. La UI (`BackupSection.handlePickRestore`) llama primero a `BackupService.pickBackupFile()` que abre el selector de archivos del sistema con `expo-document-picker` filtrando por `application/json`, lee el contenido y lo valida con zod (`backupSchema` en `BackupService.ts`) — si el JSON no tiene la forma esperada se rechaza con el motivo exacto del fallo (`path: message`).
  2. La UI guarda el `BackupPayload` validado en estado (`pendingPayload`) y muestra `RestoreConfirmSheet` con un resumen de lo que contiene el respaldo (conteos por tabla).
  3. **Flujo con palabra mágica de confirmación (VUL-020)**: el sheet muestra el resumen, un `TextInput` donde el usuario debe escribir literalmente `RESTAURAR` (mayúsculas) y dos botones ("Aceptar" deshabilitado hasta que el input coincida, "Cancelar"). Al tocar "Aceptar" se llama a `BackupService.restoreBackup(pendingPayload)` (o vía `useBackup.restoreFromPayload(payload)`), que ejecuta `BackupRepository.importAll(db, tables)` dentro de `withTransactionSync`: borra **todo** (orden inverso de FKs) y reinserta en orden de dependencia. Si algo falla, ROLLBACK automático. La UI NO vuelve a llamar a `pickBackupFile` en la confirmación.
  4. Alerta de éxito con el total de filas restauradas. Tras el éxito, la UI limpia `pendingPayload` para forzar un pick fresco si el usuario quiere restaurar otra vez.
  - **Decisión de gate (VUL-020)**: el usuario debe escribir `RESTAURAR` para confirmar (mismo patrón que `BORRAR` en `ResetConfirmSheet`). Se eligió palabra mágica sobre PIN por dos motivos: (1) consistencia con el patrón existente de confirmación destructiva, (2) menor fricción — un usuario legítimo que viene de exportar el archivo desde otro dispositivo no necesariamente recuerda su PIN si el dispositivo actual es nuevo. El gate "Borrar todos los datos" sigue exigiendo PIN (ver `ResetService` + `PinConfirmModal`). La destrucción sigue siendo destructiva; el gate es para evitar taps accidentales.
  - **BUG-RESTORE-1 (resuelto)**: una versión anterior de `useBackup.pickAndRestore` re-abría el file picker en la confirmación. Combinado con el bloqueo en `'inactive'`, esto causaba un ciclo Face ID + file picker + RESTAURAR que bloqueaba las opciones del celular. La solución es la separación actual: el pick ocurre una sola vez (en `handlePickRestore`) y la confirmación reutiliza el payload en memoria.
  - **BUG-RESTORE-2 (resuelto)**: la nueva API `new File(uri).text()` de `expo-file-system` falla con `Missing 'READ' permission` al leer el URI que devuelve `DocumentPicker.getDocumentAsync` en Android (content URIs / SAF URIs), porque no usa el `ContentResolver` nativo. La lectura de archivos seleccionados por el usuario se hace con la API legacy `expo-file-system/legacy`'s `readAsStringAsync`, que sí maneja SAF. Solo la **escritura** (export) sigue usando la nueva API, porque escribe en `Paths.cache` (file:// URI del propio cache de la app, sin problemas de permisos).
- **Atomicidad**: el import es todo-o-nada. No existe "importar parcialmente".
- **Validación previa a la tx**: `BackupRepository.importAll` verifica que `tables.cuentas` contenga las 4 cuentas obligatorias (`EFECTIVO`, `TARJETA_DEBITO`, `TARJETA_CREDITO`, `AHORRO`, ver §4.1). Si falta alguna, aborta **antes** de abrir la transacción y lanza un `Error` en español con los tipos faltantes y pista "Restaura un respaldo válido exportado desde la misma app.". Evita dejar al usuario sin una cuenta system utilizable tras un import defectuoso.
- **UI**: la sección "Respaldo" vive en `SecuritySettingsScreen` (tab Ajustes), justo arriba de la "Zona peligrosa" (Borrar datos). Dos filas: "Exportar respaldo" (acción segura, con indicador de carga) y "Restaurar respaldo" (acción destructiva, abre el modal de confirmación).
- **Capas**: respeta la regla general. `BackupRepository` es la única capa que toca SQL para backup/restore. `BackupService` orquesta file I/O, validación y transacciones. `useBackup` expone el estado React. `BackupSection` + `RestoreConfirmSheet` son UI pura.
- **Cero red**: ni el export ni el import hacen `fetch`. El archivo va del teléfono a otra app del sistema (Drive, correo, etc.) o viceversa. La nube es decisión del usuario.

### 4.12 Pin de `expo-sqlite` por BUG-13

> **Regla de entorno:** `package.json` declara `"expo-sqlite": "56.0.4"` (versión **exacta**, sin `~`) y debe mantenerse así hasta nuevo aviso. **No** bumpear a `56.0.5` ni a versiones superiores sin antes:
>
> 1. Verificar que el issue upstream del JNI crash post-COMMIT en el path `withTransactionSync` + `notifyDataChanged` → `flush` → `use*.refresh` haya sido resuelto (ver `PENDIENTES.md` → BUG-13).
> 2. Probar el flujo completo de Create/Update/Delete en Android release con `newArchEnabled: true` (APK local, no Expo Go) y confirmar que la app NO crashea post-COMMIT.
>
> **Por qué:** `expo-sqlite@56.0.5` introdujo una regresión JNI fatal en su binario prebuilt: el `COMMIT` de `withTransactionSync` deja la conexión en un estado interno que hace que el siguiente `sqlite3_step` (vía `getAllSync`/`getFirstSync` desde los hooks suscritos a `DataSync`) dispare un assert nativo que mata el proceso sin throw JS. Como el bus `DataSync` dispara el refresh 50ms después del COMMIT en cada mutación, **toda** operación Create/Update/Delete en cualquier tab crashea la app. Las lecturas funcionan porque no hubo COMMIT previo en la misma conexión dentro de esa ventana. Ver `PENDIENTES.md` BUG-13 para el detalle del diagnóstico, los criterios de aceptación y la acción de seguimiento.
>
> **Excepción permitida:** al restaurar un respaldo o al ejecutar "Borrar todos los datos" el reset pasa por `ResetService` / `BackupService` que también terminan llamando a `notifyDataChanged()` — esos paths también dependen del pin, no son casos especiales.

---

## 5. Reglas Estrictas para Código 100% Offline

1. **Sin red (con única excepción acotada para OTA).** Está prohibido el uso de:
   - `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource` en cualquier módulo de negocio, persistencia o UI.
   - **Única excepción permitida:** `src/services/UpdateService.ts` puede ejecutar `GET` HTTPS de solo lectura contra `github.com` / `githubusercontent.com` (sin tokens ni envío de datos del usuario, con verificación SHA-256 obligatoria) para comprobar y descargar nuevas releases firmadas en Android (`android:usesCleartextTraffic="false"`).
   - `axios`, `swr` con revalidación remota, `react-query` con `fetcher` externo.
   - SDKs de analytics, crashlytics, push notifications remotas, OAuth, mapas online.
2. **Persistencia exclusiva local.** Toda fuente de datos pasa por los _repositories_; nada se guarda sólo en `AsyncStorage` para datos de negocio (sólo se permite para preferencias de UI no críticas).
3. **Tiempo local.** Usar `new Date()` del dispositivo; no NTP, no APIs de hora.
4. **Imágenes y assets** empaquetados en `assets/`; nada de URLs remotas en `Image`, `ImageBackground` ni `expo-image`.
5. **Dependencias permitidas** (lista cerrada, revisar antes de añadir):
   - `expo`, `expo-sqlite`, `expo-status-bar`, `expo-haptics`
   - `expo-secure-store` — almacenamiento seguro del hash del PIN (Keychain/Keystore con respaldo hardware)
   - `expo-local-authentication` — biometría (huella / Face ID)
   - `expo-crypto` — SHA-256 para hashear el PIN + generación de `salt`
   - `expo-navigation-bar` — modo inmersivo en Android (oculta la barra de navegación del sistema, aparece con swipe desde abajo)
   - `expo-system-ui` — aplicar el esquema claro/oscuro/sistema de Android (requerido por `userInterfaceStyle` en `app.json`).
   - `expo-file-system` — I/O de archivos. Se usa la **nueva API** (`File`, `Paths`, `Directory`) para escribir el respaldo en el cache de la app. Para **leer** un archivo seleccionado por el usuario (vía `expo-document-picker`) se usa la **API legacy** (`expo-file-system/legacy`'s `readAsStringAsync`): la nueva `File.text()` falla con `Missing 'READ' permission` sobre los content URIs / SAF URIs que devuelve el picker en Android, porque no usa el `ContentResolver` nativo. Ver `BackupService.pickBackupFile`.
   - `expo-sharing` — abre la hoja de compartir del sistema para distribuir el archivo de respaldo. No envía datos a ningún servidor.
   - `expo-document-picker` — selector de archivos del sistema para importar un respaldo. No envía datos a ningún servidor.
   - `react-native-quick-crypto` — implementación rápida de crypto (HMAC-SHA256, PBKDF2).
   - `expo-constants` — acceso a metadatos de la app (versión).
   - `react`, `react-native`
   - `@react-navigation/native`, `@react-navigation/native-stack` (o `bottom-tabs`)
   - `uuid` (con `react-native-get-random-values` como polyfill) o generador propio
   - `zod` (validación de formularios y de respaldos importados)
6. **Dependencias de desarrollo permitidas** (no se incluyen en el bundle):
   - `patch-package` — aplicación de parches sobre `node_modules` versionados en `patches/`. Se ejecuta automáticamente vía `postinstall` después de `npm install`. Ver §8.7.
7. **Dependencias prohibidas**: `firebase`, `supabase`, `@aws-amplify/*`, `axios`, `socket.io`, cualquier SDK de pagos en la nube.
8. **Migraciones** versionadas en `database/migrations.ts` con `PRAGMA user_version`; nunca `DROP TABLE` en producción.
9. **Tipado estricto.** `tsconfig.json` con `"strict": true`. Prohibido `any` salvo en bordes justificados y comentados.
10. **Errores.** Capturar y propagar a la UI; nunca silenciar. Mostrar mensajes en español.
11. **Pruebas mínimas** (Vitest o Jest) para `services/` y `repositories/`; no se requiere E2E online.

---

## 6. Convenciones de Commit (sugerido)

- `feat(scope): …` para nuevas features
- `fix(scope): …` para correcciones
- `refactor(scope): …` para refactorizaciones sin cambio funcional
- `db(scope): …` para migraciones/cambios de esquema

Scopes válidos: `db`, `accounts`, `quickExpense`, `planned`, `comparison`, `nav`, `theme`, `auth`.

---

## 7. Mantenimiento de Documentación

### 7.0 Regla vinculante

> **Este archivo (`AGENTS.md`) y el `README.md` deben actualizarse en el mismo cambio** (mismo commit / mismo prompt / mismo PR) que introduzca cualquiera de las modificaciones listadas abajo. La deuda de documentación es tan real como la deuda técnica: un README desactualizado es peor que no tener README, porque miente al usuario.
>
> **Principio de duda razonable:** si no estás seguro de si un cambio requiere actualizar la documentación, **actualízala**. Sobra documentación a que falte.

### 7.1 Actualizar `AGENTS.md` cuando cambie

- Esquema de SQLite (nuevas tablas, columnas, índices, migraciones, versionado).
- Reglas de integridad o de negocio en los servicios.
- Estructura de directorios (nuevas carpetas, archivos significativos).
- Capas o reglas de dependencia entre módulos.
- Convenciones de nomenclatura o de commits.
- Dependencias permitidas o prohibidas (incluye plugins de `app.json`).
- Esquema/versionado del sistema de respaldos (`CURRENT_BACKUP_VERSION`, `MIN_SUPPORTED_BACKUP_VERSION`).

### 7.2 Actualizar `README.md` cuando cambie

`README.md` es la **cara visible** del proyecto para el usuario final y para cualquier nuevo colaborador. Cualquier cambio que el usuario pueda percibir, ejecutar o encontrarse debe quedar reflejado. La lista exhaustiva de disparadores es:

#### Stack y entorno

- **Stack tecnológico** (sección "Stack"): cualquier nueva dependencia de runtime, plugin de Expo, SDK, lenguaje o framework.
- **Dependencias** en `package.json` (tanto `dependencies` como `devDependencies`): añadir, eliminar o cambiar de versión mayor.
- **Requisitos del entorno**: versión de Node, npm, Expo CLI, Android SDK, Java, Xcode, etc.

#### Plataforma y build

- **Compatibilidad con Android** (sección "Compatibilidad con Android"): cambios en `minSdkVersion`, `targetSdkVersion`, `compileSdkVersion`, `newArchEnabled`, arquitecturas soportadas (arm64-v8a, x86, etc.).
- **Compatibilidad con iOS** (si aplica): `deploymentTarget`, capabilities nativas.
- **Permisos del sistema** solicitados por la app (cámara, ubicación, almacenamiento, etc.) — añadir nueva sección o actualizar la existente.
- **Perfiles de EAS Build** en `eas.json`: cambios en `buildType`, distribución, dev client, canales.
- **Flujo de build local con Android Studio**: cambios en `prebuild`, en la configuración de firmado (debug vs release keystore), en versiones de Android SDK / NDK / JDK requeridas, o en scripts de build del `package.json`. Si se añade / cambia / elimina un script relacionado a build, actualizar README "Scripts" + AGENTS.md §8.5.
- **Scripts de npm** en `package.json`: añadir/quitar/modificar cualquier script.
- **Tamaño aproximado del APK** si cambia sustancialmente.

#### Instalación y ejecución

- **Pasos de instalación** (clonar, instalar deps, alinear SDK con `expo install --fix`).
- **Pasos para generar el APK** (cuenta Expo, EAS CLI, login, build, descarga, instalación).
- **Pasos para probar con Expo Go** (instalar Expo Go, escanear QR, hot reload).
- **Métodos de instalación** del APK en el dispositivo (enlace directo, ADB, nube, USB).
- **Variables de entorno** nuevas (EAS Secrets, `.env`, etc.).
- **Configuración previa** necesaria (credenciales, keystores, certificados).

#### Features y comportamiento visible

- **Lista de características** (sección "Características"): cualquier pantalla, flujo, acción o comportamiento nuevo que el usuario pueda ver o ejecutar.
- **Navegación**: nuevo tab, sub-pantalla, modal, navegación por gestos, deep links.
- **Flujos del usuario** que cambien: registro rápido, depósito, transferencia, planificación, comparación, respaldo, restaurar, borrar, bloquear, etc.
- **Pantallas de Ajustes**: cualquier nueva opción visible al usuario.
- **Confirmaciones destructivas** nuevas (escribir palabra, doble tap, etc.) — documentar la palabra mágica.

#### Datos y persistencia

- **Modelo de datos** (sección "Modelo de datos"): nuevas tablas, nuevas columnas visibles, cambios en el formato de las existentes.
- **Reglas de negocio** (sección "Reglas de negocio"): cualquier restricción nueva que el usuario pueda encontrar (validaciones, mensajes de error en español, topes).
- **Comportamiento de persistencia**: ¿qué datos se conservan entre versiones?, ¿cuándo se pierden?
- **Sistema de respaldos**: cambios en el formato (`BackupPayload`), qué tablas incluye/excluye, versionado (`CURRENT_BACKUP_VERSION`), nuevas tablas respaldadas, cambios en la UI de exportar/restaurar.
- **Transferencia entre dispositivos**: el flujo documentado en README (exportar → instalar → restaurar → configurar PIN) debe seguir siendo exacto.

#### Estructura y código

- **Estructura del proyecto** (árbol de carpetas): nuevas carpetas, archivos significativos, nuevos hooks, services, repositories, components, features.
- **Nombre o ubicación** de scripts, comandos, archivos importantes.
- **Dependencias internas** entre capas (si cambia la regla `features → hooks → services → repositories → database`).

#### Persistencia y reglas de actualización

- **Procedimiento para actualizar la app sin perder datos** (sección "Actualizar la app sin perder los datos"): debe permanecer exacto. Si cambia el `package` en `app.json`, si cambia el comportamiento de Android, si cambia el formato del respaldo, etc., esta sección necesita reescribirse.
- **Tabla "¿Cuándo se pierden los datos?"**: cualquier nueva causa de pérdida (o cualquier causa eliminada) debe reflejarse.
- **Tabla "¿Cuándo regenerar el APK?"**: añadir nuevas filas si hay nuevos tipos de cambio (por ejemplo, "cambiaste el ícono de la app").

### 7.3 Cuándo actualizar ambos

- Al añadir o eliminar una feature completa.
- Al cambiar la arquitectura de forma sustancial.
- Al modificar el modelo de datos de manera que afecte al usuario.
- Al añadir, renombrar o eliminar una dependencia importante.
- Al cambiar el flujo de instalación, build o despliegue.

### 7.4 Checklist obligatorio antes de cerrar un cambio

Antes de hacer commit / cerrar PR / dar por terminado un prompt, recorrer mentalmente (o en papel) este checklist:

- [ ] **¿Agregué una feature visible al usuario?** → actualizar lista en README "Características" + la sección detallada correspondiente.
- [ ] **¿Agregué o cambié una dependencia en `package.json` o `app.json`?** → actualizar README "Stack" + AGENTS.md "Dependencias permitidas/prohibidas".
- [ ] **¿Cambié la navegación (nuevo tab, nueva pantalla)?** → actualizar README "Estructura del proyecto" + el árbol de archivos.
- [ ] **¿Modifiqué el esquema de SQLite (nueva tabla, columna, índice)?** → actualizar AGENTS.md §4 + README "Modelo de datos" + AGENTS.md §4.11 si toca respaldos.
- [ ] **¿Modifiqué el formato del respaldo JSON?** → actualizar AGENTS.md §4.11 (ejemplo de `BackupPayload`) + README "Respaldo y restauración" (sección "Formato del archivo") + incrementar `CURRENT_BACKUP_VERSION` en `src/types/backup.ts`.
- [ ] **¿Cambié las reglas de negocio (validaciones, mensajes, topes)?** → actualizar AGENTS.md §4.9 + README "Reglas de negocio".
- [ ] **¿Cambié el flujo de instalación / build / APK?** → actualizar README "Generar el archivo .apk" + sección "Compatibilidad" si aplica.
- [ ] **¿Cambié el `package` en `app.json` o el `slug`?** → actualizar README "Actualizar la app sin perder los datos" (advierte al usuario que cambiar el package borra datos).
- [ ] **¿Cambié una dependencia nativa o `app.json` (plugins, package, iconos)?** → recordar que quien compile local debe correr `npm run prebuild:android` y que `android/` NO se commitea. El script detecta cambios automáticamente (ver §8.6) — no se requiere acción manual extra, solo usar `npm run build:android`. Si agregué un nuevo script de build, actualizar AGENTS.md §8.5.
- [ ] **¿Cambié permisos del sistema que la app solicita?** → actualizar README "Compatibilidad con Android" (sección "Permisos solicitados").
- [ ] **¿Agregué un nuevo script en `package.json`?** → actualizar README "Scripts".
- [ ] **¿Cambié la confirmación destructiva (palabra mágica)?** → actualizar README donde aparezca esa palabra (ej. `BORRAR`, `RESTAURAR`) + AGENTS.md si lo nombra.
- [ ] **¿Pasé `npm run tsc` sin errores?** → obligatorio siempre.
- [ ] **¿Estoy trabajando sobre un ítem listado en `PENDIENTES.md`?** → actualizar el `Estado` (⏳ → ✅/❌) **y** marcar todos los criterios de aceptación como `☑` **en el mismo turno en que completo la tarea** (no esperar a que el usuario lo pida). Ver §7.6.

> Si marcaste **cualquier** ítem arriba y no actualizaste los archivos correspondientes, **el cambio está incompleto**. No se considera terminado hasta que la documentación quede sincronizada.

### 7.5 Anti-patrones

- **"Lo actualizo después"**: la documentación desactualizada es peor que la ausencia de documentación, porque el usuario confiará en información incorrecta.
- **"Es un cambio interno, no afecta al usuario"**: si afecta a un script de npm, a un paso de build, a una migración de DB o a un flujo de instalación, **sí afecta al usuario o al próximo colaborador**.
- **"README.md es muy grande, no quiero tocarlo"**: si README.md quedó grande es porque el proyecto es serio. No es razón para dejarlo obsoleto. Las secciones están ancladas en la tabla de contenidos, se puede editar quirúrgicamente.
- **"El commit anterior ya rompió esto, lo arreglo en otro PR"**: no. Si introduces un cambio que vuelve obsoleta una sección, lo correcto es actualizar la sección **en el mismo commit** que introduce el cambio.
- **"Agregué la feature pero no documenté el nuevo flujo en README"**: el usuario nunca descubrirá la feature. Sin documentación, la feature no existe para el 99% de los casos.

### 7.6 Actualizar `PENDIENTES.md` cuando se trabaje en un ítem

`PENDIENTES.md` es la **lista viva de trabajo** del proyecto (bugs, vulnerabilidades, mejoras). Cuando se cierra un ítem listado en ese archivo, debe actualizarse **en el mismo turno en que se completa la tarea**, no después y no a pedido del usuario. La trazabilidad ítem-por-ítem es tan importante como el código mismo: un `PENDIENTES.md` desactualizado hace perder tiempo (el colaborador re-abre un bug ya resuelto) y rompe la confianza en el documento.

**Reglas obligatorias al cerrar un ítem:**

1. **Cambiar el estado** de `⏳ Pendiente` (o `🟡 En progreso`) a uno terminal:
   - `✅ Completado` — la implementación mergeada satisface todos los criterios de aceptación.
   - `❌ Descartado` — se evaluó y se rechazó (con razón documentada en una sub-línea).
   - `⏸ Pausado` — bloqueado por otra tarea o decisión pendiente.
2. **Marcar todos los criterios de aceptación** cambiando `☐` por `☑`. Si alguno no se cumple, **no marcar como ✅**: el ítem sigue abierto.
3. **Actualizar el campo `Archivos`** con la línea final del archivo modificado (puede haber cambiado desde la documentación inicial).
4. **Agregar una entrada al Changelog** al final de `PENDIENTES.md` con la fecha, el ID, la acción (`✅ Completado` / `❌ Descartado` / `⏸ Pausado`) y un resumen de 1-2 líneas del cambio.
5. **Si es parte de un sprint/ciclo** (sección 10), verificar que la tabla "Resumen de ciclos" sigue consistente. Actualizar contadores (`🔴 Alta`, `🟠 Media`, `🟢 Baja`) solo al final del ciclo, no por cada ítem individual.

**Reglas al descubrir un ítem nuevo durante el trabajo:**

- Si el ítem NO está en `PENDIENTES.md`, agregarlo en la sección correspondiente (`VUL-`, `BUG-`, `NEC-`, `MEJ-`, `UX1/2/3-`) con su próximo ID secuencial. Si no encaja en ninguna categoría existente, agregarlo en §8 "Pendientes sin clasificar" con prefijo `NEW-` para clasificarlo después.
- No postergar la creación del ítem "para más tarde": la deuda de documentación se acumula y genera retrabajo.

**Regla de atomicidad:**

> El cierre de un ítem en `PENDIENTES.md` debe ser **atómico con el cierre del ítem en el código**: misma sesión, mismo turno, sin esperar confirmación. Si el usuario tiene que pedir "ahora actualizá PENDIENTES.md", el flujo ya se rompió.

**Anti-patrones:**

- **"Lo actualizo al final del ciclo"** — un ciclo puede tener 8-16 ítems; postergar la actualización 8-16 turnos lleva inevitablemente a olvidos.
- **"Lo marco como ✅ aunque un criterio no se cumplió"** — el documento miente y el próximo sprint descubre que el ítem no está realmente cerrado.
- **"Lo dejo como ⏳ porque solo cambié un archivo"** — si los criterios se cumplen y el código funciona, está cerrado.
- **"PENDIENTES.md es secundario, primero el código"** — son la misma cosa. El documento registra el estado real del proyecto; sin él, el estado real está solo en la cabeza de quien lo hizo.

---

## 8. Build y empaquetado (APK)

### 8.1 Dos caminos para generar el APK

El proyecto soporta dos flujos paralelos para producir el APK final:

| Camino                       | Herramienta                 | Dónde compila      | Comando                                                                   | Cuándo conviene                                                       |
| ---------------------------- | --------------------------- | ------------------ | ------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| **Local con Android Studio** | Gradle en tu PC             | Tu máquina         | `npm run prebuild:android` + `.\gradlew assembleRelease`                  | Iteración rápida, no subir código a la nube, ya tienes Android Studio |
| **En la nube con EAS**       | EAS Build (servidores Expo) | Servidores de Expo | `npm run apk` (alias de `eas build --profile preview --platform android`) | No quieres instalar Android Studio, vas a distribuir a otras personas |

Ambos producen un APK funcionalmente idéntico e instalable en el mismo dispositivo. La diferencia es solo dónde se compila.

### 8.2 Carpeta `android/` (generada, NO se commitea)

- La carpeta `android/` (y `ios/`) **se genera** con `expo prebuild` y está en `.gitignore`.
- Cada colaborador corre `npm run prebuild:android` localmente la primera vez y cada vez que cambien `app.json` o dependencias nativas.
- Si commiteas `android/` por accidente, Android Studio / Expo prebuild van a sobreescribirla en builds futuros, y los diffs van a ser enormes y ruidosos. Mantenla ignorada.

### 8.3 Cuándo correr `expo prebuild` (regenerar `android/`)

| Cambiaste                                                                      | ¿Correr prebuild?                                                                                                                                |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Código JS/TS, pantallas, hooks, servicios                                      | **No** — solo re-compila el APK                                                                                                                  |
| Dependencias nativas en `package.json` (`expo install`, agregar/quitar)        | **Sí**                                                                                                                                           |
| `app.json` (package, iconos, splash, plugins, orientaciones)                   | **Sí**                                                                                                                                           |
| Versión del SDK de Expo (`npx expo install --fix` con cambio de versión mayor) | **Sí**                                                                                                                                           |
| Código nativo manual en `android/`                                             | **No** corre prebuild o se borran tus cambios — primero commitea los cambios nativos, después corre prebuild con `--no-clean` o no usar prebuild |

> Si modificas código nativo a mano (raro, solo para debugging profundo), esos cambios **no deben** entrar al repo vía `prebuild --clean`. La convención es: prebuild regenera desde `app.json` + deps, nunca commitees la carpeta `android/`.

### 8.6 Prebuild automático e idempotente

El script `prebuild:android` **no es** un wrapper tonto que siempre corre `expo prebuild --clean`. Es un script inteligente (`scripts/prebuild-if-needed.js`) que:

1. Calcula un **fingerprint** (hash SHA-256) de:
   - `package.json` → solo `dependencies` y `devDependencies` (los cambios a `scripts` no requieren prebuild)
   - `app.json` → todo el archivo (cualquier cambio afecta la config nativa)
2. Compara ese fingerprint con el último guardado en `.prebuild-fingerprint` (en la raíz del proyecto, gitignored).
3. **Si son iguales**: imprime "Prebuild al día" y termina en ~50 ms. No borra ni regenera nada.
4. **Si son distintos** (o no hay fingerprint previo): corre `expo prebuild --platform android --clean` y guarda el nuevo fingerprint.

**Resultado práctico para el flujo diario:**

```bash
# Editas .tsx/.ts en Cursor → corres build:
npm run build:android
#   → prebuild verifica: "nada cambió, skip" (~50 ms)
#   → Gradle compila el APK (1-3 min)
#   → Listo, APK en android/app/build/outputs/apk/release/app-release.apk

# Editas app.json (cambias icono, agregas plugin, etc.) → corres build:
npm run build:android
#   → prebuild detecta cambio, regenera android/ desde app.json
#   → Gradle compila el APK (5-10 min, primera vez)
#   → Listo

# Haces npm install expo-secure-store → corres build:
npm run build:android
#   → prebuild detecta nueva dep, regenera android/
#   → Gradle compila el APK
#   → Listo
```

**Scripts disponibles:**

| Script                           | Qué hace                                                                                                    |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `npm run prebuild:android`       | Verifica fingerprint, corre prebuild solo si hay cambios                                                    |
| `npm run prebuild:android:force` | Ignora fingerprint, fuerza prebuild con `--clean` (útil si sospechas que el `android/` está desincronizado) |
| `npm run build:android`          | Pipeline completo: prebuild idempotente + `assembleRelease`. Es lo que usarás el 99% del tiempo             |

**Archivo de fingerprint:** `.prebuild-fingerprint` (en la raíz del proyecto, gitignored). Si lo borras manualmente, el próximo `prebuild:android` re-corre desde cero.

**¿Por qué solo `dependencies` y no todo `package.json`?** Los cambios a `scripts`, `name`, `version` u otros campos no afectan la generación nativa. Hashear solo las deps evita falsos positivos (re-prebuilds innecesarios).

**Limitación conocida:** si modificas manualmente archivos dentro de `android/` y luego corres `prebuild:android` con cambios en `package.json`/`app.json`, el prebuild borra tus cambios manuales (porque usa `--clean`). Solución: haz commit de los cambios nativos primero, o usa `expo prebuild --platform android` (sin `--clean`) directamente.

**Patches post-prebuild (`patchGradleProperties` + `ensureLocalProperties`):** además de invocar `expo prebuild`, el script aplica dos correcciones que `expo prebuild` no permite fijar desde `app.json` y que necesitamos para que el build de release no falle en el primer intento:

1. **`patchGradleProperties`**: reescribe `org.gradle.jvmargs` en `android/gradle.properties` a `-Xmx4096m -XX:MaxMetaspaceSize=1024m -XX:+HeapDumpOnOutOfMemoryError -Dfile.encoding=UTF-8`. El default de Expo (`-Xmx2048m -XX:MaxMetaspaceSize=512m`) lanza `OutOfMemoryError: Metaspace` en `:app:lintVitalAnalyzeRelease` con AGP 8.x + SDK 56 / RN 0.85 + `newArchEnabled=true`. Si la línea ya está, no toca nada (idempotente).
2. **`ensureLocalProperties`**: crea `android/local.properties` con `sdk.dir=...` si no existe. Prioriza `ANDROID_HOME` / `ANDROID_SDK_ROOT`; si no están, busca en `%USERPROFILE%\AppData\Local\Android\Sdk`, `C:\Android\Sdk`, `D:\Android\Sdk`; si tampoco encuentra nada, advierte en consola. Sin esto, Gradle aborta con `SDK location not found` en cada `--clean` (el archivo se borra junto con `android/`).

### 8.4 Firmado del APK

- **GitHub Actions Release (`.github/workflows/release-apk.yml`)**: firma automáticamente el APK ARM64 (`gastos-<version>.apk`) con el keystore definitivo inyectado desde GitHub Secrets (`GASTOS_KEYSTORE_BASE64`, `GASTOS_KEYSTORE_PASSWORD`, `GASTOS_KEY_ALIAS`, `GASTOS_KEY_PASSWORD`) vía el plugin `plugins/withAndroidReleaseSigning.js`. Una guarda de Gradle bloquea cualquier build de release en CI sin `android/key.properties` para impedir romper actualizaciones OTA. Ver `docs/RELEASES_Y_ACTUALIZACIONES.md`.
- **Build local** (`npm run build:android`): si existe `android/key.properties` + el `.jks`, firma con el keystore de producción; si no existe, hace fallback a `debug.keystore` solo para pruebas locales.
- **EAS Build** (perfil `preview`): EAS genera un keystore administrado por Expo. No mezclar firmas de EAS con las de GitHub Releases en el mismo teléfono sin respaldo/reinstalación previa.

### 8.5 Scripts de npm del build

| Script                           | Qué hace                                                                           |
| -------------------------------- | ---------------------------------------------------------------------------------- |
| `npm start`                      | Metro (desarrollo con Expo Go)                                                     |
| `npm run android`                | Compila y arranca en emulador Android local                                        |
| `npm run tsc`                    | Verifica tipos                                                                     |
| `npm run apk`                    | EAS Build en la nube (perfil preview → APK)                                        |
| `npm run prebuild:android`       | Genera/regenera la carpeta `android/` para build local (**idempotente**: ver §8.6) |
| `npm run prebuild:android:force` | Fuerza el prebuild con `--clean` ignorando el fingerprint                          |
| `npm run build:android`          | Pipeline completo: prebuild idempotente + `assembleRelease` (ver §8.6)             |
| `npm run release`                | Prepara una release Git (`version` + `versionCode` + `tsc` + commit + tag `vX.Y.Z`) |

> Toda adición, eliminación o cambio de nombre de un script debe reflejarse en el README "Scripts" (ver §7.4).

### 8.7 Parches sobre `node_modules` (patch-package)

Algunos paquetes upstream — como `@react-native/gradle-plugin` en SDK 56 / RN 0.85.3 — declaran plugins en su `settings.gradle.kts` que son incompatibles con el Gradle que usa el wrapper del proyecto. El caso actual:

- **Problema**: `@react-native/gradle-plugin/settings.gradle.kts` aplica `org.gradle.toolchains.foojay-resolver-convention:0.5.0`, que referencia estáticamente `org.gradle.jvm.toolchain.JvmVendorSpec.IBM_SEMERU`. Esa constante fue **removida** en Gradle 9.x (el wrapper usa 9.3.1, ver §8.1), por lo que el composite build aborta con `NoSuchFieldError: ... IBM_SEMERU`.
- **Solución**: bumpear Foojay a `1.0.0` (cuyo changelog dice textualmente _"Removed direct references to deprecated JvmVendorSpec.IBM_SEMERU, to prepare for Gradle 9 compatibility"_) vía un patch versionado.
- **Mecanismo**: `patch-package` + `postinstall`. Cada `npm install` reaplica automáticamente el patch.

**Archivos involucrados:**

- `patches/@react-native+gradle-plugin+0.85.3.patch` — el diff en sí (debe commitearse).
- `package.json`:
  - `devDependencies.patch-package` (única dep nueva).
  - `scripts.postinstall = "patch-package"` (se ejecuta tras `npm install`).
- `node_modules/@react-native/gradle-plugin/settings.gradle.kts` — modificado en disco por el patch (no commitear, se regenera).

**Flujo de trabajo:**

```bash
# Tras clonar / npm install: el postinstall reaplica los patches automáticamente.
git clone … && cd gastos && npm install   # patch-package se ejecuta solo

# Si modificás node_modules a mano y querés crear un nuevo patch:
$EDITOR node_modules/algun-paquete/archivo.ts
npx patch-package algun-paquete   # genera patches/algun-paquete+version.patch
git add patches/                  # commitear el patch
```

**Reglas:**

- Todo patch debe estar commiteado en `patches/`.
- El nombre del patch (`<pkg>+<version>.patch`) **debe** matchear la versión exacta de la dep; si bumpeás la versión, regeneralo con `npx patch-package <pkg> --force` y commiteá el nuevo archivo (borrando el viejo).
- Si un patch queda obsoleto (la upstream lo arregla), eliminá el archivo `.patch` y la entrada sigue sin aplicarse.
- Los patches son **específicos del ecosistema offline**: nunca agregar parches que requieran red, telemetría, o servicios externos.

---

**Este archivo y `README.md` son vinculantes.** Cualquier PR, prompt o cambio que los contradiga debe actualizarlos primero. **Si un cambio rompe una sección de `AGENTS.md` o `README.md` sin actualizarla, ese cambio está incompleto.**
