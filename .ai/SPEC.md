# SPEC.md — Especificación Técnica del Dominio

## 1. Dominio y Alcance

Aplicación móvil monolingüe (`es-MX`) de finanzas personales **100% offline** (con única excepción acotada de red de solo lectura para actualizaciones OTA en Android). Permite registrar gastos rápidos (≤ 3 toques), administrar 4 cuentas fijas, planificar gastos diarios/recurrentes, comparar planeado vs. real, consultar historial filtrable con desglose por categoría y respaldar/restaurar datos localmente.

## 2. Motor y Esquema SQLite (`gastos.db`, migraciones v1–v8)

- **Configuración (`src/database/connection.ts`):** `expo-sqlite` síncrono con `PRAGMA journal_mode = WAL`, `PRAGMA foreign_keys = ON`, `PRAGMA secure_delete = ON`.
- **Claves primarias:** `TEXT` UUID v4 vía `generateId()`. Fechas en `YYYY-MM-DD` y timestamps en ISO-8601.
- **Migraciones (`src/database/migrations.ts`):** Versionadas con `PRAGMA user_version` (actual: `8`).

### Tablas operativas (8)

1. **`Cuentas`** (`id`, `tipo` UNIQUE, `saldo` CHECK `[-1e9, 1e9]`, `created_at`, `updated_at`)
   - 4 registros fijos sembrados por `seedAccounts`: `EFECTIVO`, `TARJETA_DEBITO`, `TARJETA_CREDITO`, `AHORRO`.
   - Solo `TARJETA_CREDITO` permite `saldo < 0` (representa deuda).
2. **`Conceptos`** (`id`, `nombre` UNIQUE normalizado, `uso_count`, `last_used_at`)
   - Historial dinámico para autocompletado.
3. **`Gastos_Reales`** (`id`, `monto > 0`, `concepto`, `concepto_id` FK→`Conceptos`, `cuenta_tipo` FK→`Cuentas.tipo`, `fecha`, `created_at`, `notas`, `categoria` [v8])
   - Índices: `idx_reales_fecha`, `idx_reales_cuenta_fecha`.
4. **`Gastos_Previstos`** (`id`, `concepto`, `monto_previsto > 0`, `fecha`, `categoria`, `completado`, `created_at`)
   - Índice: `idx_previstos_fecha`. Se compara con `Gastos_Reales` en `PlanningService` por `(fecha, concepto normalizado)` sin FK.
5. **`Depositos`** (`id`, `cuenta_tipo` FK→`Cuentas.tipo`, `monto > 0`, `fecha`, `created_at`, `concepto` [v4])
   - Índices: `idx_depositos_fecha`, `idx_depositos_cuenta_fecha`.
6. **`Transferencias`** (`id`, `origen_tipo` FK→`Cuentas.tipo`, `destino_tipo` FK→`Cuentas.tipo`, `monto > 0`, `fecha`, `created_at`, `concepto`)
   - Índice: `idx_transferencias_fecha`.
7. **`Catalogo_Conceptos`** (`id`, `nombre` UNIQUE, `monto_sugerido > 0`, `activo`, `created_at`, `updated_at`)
   - Plantilla de UI sin FK hacia `Gastos_Reales` (editar precios no altera el historial). Índice: `idx_catalogo_activo`.
8. **`Planes_Recurrentes`** (`id`, `concepto`, `monto_previsto > 0`, `dias_semana`, `cuenta_tipo`, `categoria`, `activo`, `created_at`, `updated_at`)
   - Índice: `idx_planes_rec_activo`.

## 3. Flujos Clave y Reglas de Negocio

- **Gastos reales (`ExpenseService`):** Validar `monto > 0` y `saldo >= monto` (excepto `TARJETA_CREDITO`). En `withTransactionSync`: descontar saldo + insertar gasto + upsert `Conceptos`. Editar/eliminar revierte y recalcula saldos atómicamente.
- **Depósitos (`AccountService`):** Validar `monto > 0`; sumar saldo + insertar en `Depositos`. Soportan edición y eliminación con reversión atómica de saldo.
- **Transferencias (`src/domain/transferRules.ts` + `AccountService`):** Combinaciones permitidas únicas:
  - `TARJETA_DEBITO → EFECTIVO` ("Retiro")
  - `TARJETA_DEBITO → AHORRO` ("Para ahorro")
  - `TARJETA_DEBITO → TARJETA_CREDITO` ("Pagar crédito")
  - `AHORRO → TARJETA_DEBITO` ("Mover a débito")
  - Requieren `saldo >= monto` en origen; soportan edición y eliminación atómica.
- **Saldos iniciales (`AccountService`):** Actualizan `Cuentas.saldo` directamente sin crear movimientos en `Depositos` ni `Gastos_Reales`.
- **Seguridad (`AuthService` + `useAppLock`):**
  - PIN de 6 dígitos hasheado con PBKDF2-SHA256 (`600_000` iteraciones, keylen 32) guardado en `expo-secure-store` (compatibilidad con hash legacy SHA-256).
  - Rechazo de PINs débiles, comparación en tiempo constante (`constantTimeEqual`) y lockout progresivo (tras 5 fallos, anclado a `auth.pin.firstLockout`, hasta 30 min).
  - Desbloqueo biométrico opcional vía `expo-local-authentication`.
- **Respaldos (`BackupService`):**
  - JSON v2 validado con `zod` (límites de longitud anti-OOM y rangos de saldo) y firmado con HMAC-SHA256 cuya llave persiste en `SecureStore`.
  - Soporta importación con advertencia de seguridad si la firma no coincide (respaldos de otro dispositivo/instalación).
  - Auto-backup automático al iniciar la app (`App.tsx` → `BackupService.autoBackup()`) y banner recordatorio.
- **Actualizaciones OTA Android (`UpdateService` + `useAppUpdater` + `modules/apk-installer`):**
  - Única excepción de red: `GET` HTTPS de solo lectura contra `github.com`/`githubusercontent.com` (check silencioso cada 12h, verificación SHA-256 obligatoria, descarga con progreso e instalación vía `FileProvider`).
  - `scripts/release.js` (`npm run release`) sincroniza versión, ejecuta `tsc`, crea commit y tag `vX.Y.Z` para disparar `.github/workflows/release-apk.yml`.
- **Reset total (`ResetService.resetAllData`):** Dentro de `withTransactionSync` vacía en orden `Transferencias`, `Depositos`, `Gastos_Reales`, `Gastos_Previstos`, `Catalogo_Conceptos`, `Planes_Recurrentes`, `Conceptos`, `Cuentas` y re-ejecuta `seedAccounts(db)`.

## 4. Navegación y Entorno Local

- **Tabs (`RootNavigator.tsx`):** `Inicio`, `Cuentas` (con drill-down a `AccountDetailScreen`), `Catalogo`, `Plan`, `Comparativa`, `Historial` (con búsqueda, filtros y desglose por categorías), `Ajustes`. Soporta swipe lateral entre tabs.
- **Build Android y firma:** `android/` e `ios/` no se versionan. `scripts/prebuild-if-needed.js` calcula un SHA-256 en `.prebuild-fingerprint` para regenerar `android/` solo cuando cambian `app.json`, `plugins/`, `modules/` o dependencias nativas. Plugins activos: `withAndroidDisableBackup.js` (`allowBackup="false"`), `withAndroidReleaseSigning.js` (firma vía `key.properties` con guarda en CI) y `withApkUpdater.js` (permisos OTA, `usesCleartextTraffic="false"`, `FileProvider`). Ver `docs/RELEASES_Y_ACTUALIZACIONES.md`.
- **Nota sobre permisos Android:** `USE_FINGERPRINT` persiste en el manifest por `expo-local-authentication` y el manifest merger; está documentado en `app.json` como aceptado.
