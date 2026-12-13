---
last_audited_commit: 238e2c8
last_audited_date: 2026-12-12
---

# AGENTS.md — Gastos

App móvil **100% offline** de finanzas personales en React Native + Expo con persistencia local en SQLite, enfoque de registro rápido (≤ 3 toques), seguridad local (PIN + biometría) y actualizador OTA firmado vía GitHub Releases.

## Stack (versiones verificadas en `package.json`)

- **Runtime / UI:** React `19.2.3`, React Native `0.85.3`, Expo `~56.0.12` (`newArchEnabled: true`), TypeScript `~6.0.3` (`strict: true`, alias `@/*` → `./src/*`).
- **Navegación:** `@react-navigation/native` `^7.3.4`, `bottom-tabs` `^7.18.3`, `native-stack` `^7.18.6`.
- **Persistencia y validación:** `expo-sqlite` `56.0.4`, `expo-secure-store` `~56.0.4`, `zod` `^3.25.76`.
- **Seguridad y archivos:** `expo-local-authentication` `~56.0.4`, `expo-crypto` `~56.0.4`, `react-native-quick-crypto` `^1.1.5`, `expo-file-system` `~56.0.8`, `expo-document-picker` `~56.0.4`, `expo-sharing` `~56.0.18`.
- **Utilidades / Build:** `uuid` `^11.0.0`, `react-native-get-random-values` `~1.11.0`, `react-native-svg` `15.15.4`, `patch-package` `^8.0.1`, `expo-build-properties` `~56.0.19`.

## Mapa de arquitectura

- `src/app/` — Punto de entrada (`App.tsx`), polyfill RNG, inicialización DB, auto-backup y providers raíz.
- `src/database/` — Singleton SQLite (`connection.ts`), migraciones versionadas v1–v8 (`migrations.ts`) y seed (`seed.ts`).
- `src/repositories/` — Única capa que ejecuta SQL (8 repositorios, uno por tabla/grupo).
- `src/services/` — Lógica de negocio, transacciones atómicas, auth/PIN, backups firmados, reset, `DataSync` y `UpdateService` (OTA).
- `src/domain/` — Reglas de negocio puras (ej. `transferRules.ts` como fuente única de transferencias permitidas).
- `src/hooks/` — Hooks de lectura reactivos a `DataSync`/focus (`useResource`), bloqueo (`useAppLock`), OTA (`useAppUpdater`) y UI.
- `src/features/` — Pantallas por dominio (`quickExpense`, `accounts`, `catalog`, `plannedExpenses`, `dailyComparison`, `history`, `lock`, `security`).
- `src/components/` — Componentes UI genéricos y sheets reutilizables (`Sheet`, `Edit*Sheet`, `TransferSheet`, `Update*`, gráficas).
- `src/navigation/` — `RootNavigator.tsx` (7 bottom tabs + stack con `AccountDetailScreen` + swipe lateral).
- `src/theme/`, `src/types/`, `src/utils/`, `src/constants/` — Tokens light/dark, modelos/schemas Zod, helpers puros.
- `modules/apk-installer/` — Expo Module local (Kotlin): versión nativa, SHA-256 e instalador APK para Android.
- `plugins/` — Config plugins Expo (`withAndroidDisableBackup`, `withAndroidReleaseSigning`, `withApkUpdater`).
- `patches/` — Parche `patch-package` para `@react-native/gradle-plugin@0.85.3`.
- `scripts/` — Prebuild idempotente (`prebuild-if-needed.js`), build Gradle (`build-android.js`) y release (`release.js`).
- `.github/workflows/` — CI (`ci.yml`) y build/firma/publicación de APK ARM64 en GitHub Releases (`release-apk.yml`).
- `docs/` — Guía de keystore, GitHub Secrets y flujo OTA (`RELEASES_Y_ACTUALIZACIONES.md`).
- `.ai/` — Contexto vivo del proyecto (`SPEC.md`, `PLAN.md`, `HANDOFF.md`).

## Comandos verificados

- **Dev local (Metro):** `npm start` | Android nativo: `npm run android` | iOS: `npm run ios` | Web: `npm run web`
- **Typecheck:** `npm run tsc` (`tsc --noEmit`)
- **Prebuild Android:** `npm run prebuild:android` (idempotente) | `npm run prebuild:android:force`
- **Build Android:** `npm run build:android` (Gradle local release) | `npm run apk` (EAS preview APK)
- **Release Git / OTA:** `npm run release` (`node scripts/release.js`: bump `version`/`versionCode` + `tsc` + commit + tag `vX.Y.Z`)
- **Lint / Formatter:** No configurado (sin ESLint ni Prettier en `package.json`).
- **Tests (unitarios / E2E):** No configurado (0 tests actualmente).
- **Migraciones BD:** Sin CLI; corren automáticamente al iniciar en `getDatabase()` → `runMigrations()` vía `PRAGMA user_version` (v1–v8).

## Reglas y restricciones críticas

- **100% Offline-first (excepción acotada OTA):** Prohibido usar `fetch`, `axios`, `WebSocket` o telemetría en negocio, persistencia o UI. **Única excepción:** `src/services/UpdateService.ts` (`GET` HTTPS de solo lectura a `github.com`/`githubusercontent.com` con verificación SHA-256 obligatoria, sin envío de datos del usuario).
- **Capas estrictas:** `features/` → `hooks/` → `services/` → `repositories/` → `database/`. Prohibido importar `database/` o `repositories/` desde `features/` o `components/`.
- **Fuente de verdad en SQLite:** Nunca mantener datos persistentes solo en `useState`; mutar vía `services/` y refrescar con `notifyDataChanged()`. No crear más de una conexión SQLite (`getDatabase()` singleton).
- **Integridad transaccional:** Toda mutación que altere saldos (crear/editar/borrar gastos, depósitos o transferencias) debe ejecutarse dentro de `withTransactionSync` y revertir/ajustar saldos atómicamente. Solo `TARJETA_CREDITO` admite saldo negativo (deuda); rango global `[-1e9, 1e9]`.
- **Cuentas y saldos iniciales:** Nunca eliminar registros de `Cuentas` (las 4 cuentas base son fijas). Los ajustes de saldo inicial reescriben `Cuentas.saldo` directamente sin crear filas en `Depositos` ni `Gastos_Reales`.
- **Inmutabilidad de catálogo:** `Catalogo_Conceptos` no tiene FK hacia `Gastos_Reales`; editar precios del catálogo nunca altera gastos históricos.
- **IDs y polyfill:** Generar PKs con `generateId()` (`uuid.v4()`). **No remover** `import 'react-native-get-random-values'` de la línea 1 de `src/app/App.tsx`.
- **Seguridad:** Credenciales de PIN (PBKDF2-SHA256 600k iteraciones), lockout y llave HMAC viven exclusivamente en `expo-secure-store`, nunca en SQLite. Comparar hashes siempre con `constantTimeEqual`. No desactivar `withAndroidDisableBackup.js`.
- **Reset total:** `ResetService.resetAllData` debe vaciar las 8 tablas en orden FK hijos → padres y re-ejecutar `seedAccounts(db)`.
- **Build / Git / Firma:** Prohibido commitear `android/`, `ios/` o keystores/secrets (`key.properties`, `*.jks`). No modificar `patches/` ni `plugins/` sin confirmación explícita.
- **Convenciones:** `camelCase` funciones/variables, `PascalCase` componentes/tipos, `UPPER_SNAKE_CASE` constantes, `StyleSheet.create` al final de cada archivo con tokens de `src/theme/tokens.ts`.
- **Detalles de dominio y esquema completo:** Consultar `.ai/SPEC.md` antes de tocar tablas, reglas de transferencia, backup o flujo OTA.

## Protocolo de mantenimiento de contexto

- Antes de terminar una tarea, actualiza `.ai/HANDOFF.md` (máx. 20 líneas) y marca checkboxes en `.ai/PLAN.md`.
- Actualiza `AGENTS.md` ÚNICAMENTE si cambiaron dependencias mayores, estructura de carpetas, comandos, variables de entorno o reglas de arquitectura; cuando lo hagas, actualiza `last_audited_commit` y `last_audited_date`.
- No registres avances diarios ni bugs temporales dentro de `AGENTS.md`.
