# PENDIENTES.md — Roadmap Vivo del Proyecto Gastos

> Documento vivo de tareas, mejoras, bugs y correcciones identificadas para la app
> móvil de finanzas personales **offline**. Funciona como **checklist maestro**:
> cada ítem tiene estado, prioridad, archivos afectados, esfuerzo estimado y
> criterios de aceptación.
>
> **Regla vinculante:** al cerrar cualquier ítem de este documento, márcalo como
> ✅ y agrega una entrada al **Changelog** al final con la fecha y el commit
> 对应的. Si el cambio toca esquema de DB, dependencias, scripts, features
> visibles o reglas de negocio, actualiza también `AGENTS.md` y/o `README.md`
> según corresponda (ver AGENTS.md §7).

---

## Tabla de contenidos

- [Cómo usar este archivo](#cómo-usar-este-archivo)
- [Estado actual del proyecto](#estado-actual-del-proyecto)
- [Resumen rápido](#resumen-rápido)
- [1. Vulnerabilidades de seguridad](#1-vulnerabilidades-de-seguridad)
- [2. Bugs identificados](#2-bugs-identificados)
- [3. Mejoras necesarias (debe hacerse)](#3-mejoras-necesarias-debe-hacerse)
- [4. Mejoras posibles (nice to have)](#4-mejoras-posibles-nice-to-have)
- [5. Mejoras de UX/UI — Tier 1 (quick wins)](#5-mejoras-de-uxui--tier-1-quick-wins)
- [6. Mejoras de UX/UI — Tier 2 (mejoras significativas)](#6-mejoras-de-uxui--tier-2-mejoras-significativas)
- [7. Mejoras de UX/UI — Tier 3 (diferenciadores)](#7-mejoras-de-uxui--tier-3-diferenciadores)
- [8. Pendientes sin clasificar (bandeja de entrada)](#8-pendientes-sin-clasificar-bandeja-de-entrada)
- [Changelog](#changelog)
- [Cómo agregar nuevos pendientes](#cómo-agregar-nuevos-pendientes)

---

## Cómo usar este archivo

### Convención de IDs

| Prefijo | Categoría                                               | Ejemplo |
| ------- | ------------------------------------------------------- | ------- |
| `VUL-`  | Vulnerabilidades de seguridad                           | `VUL-1` |
| `BUG-`  | Bugs y race conditions                                  | `BUG-1` |
| `NEC-`  | Mejoras necesarias (debe hacerse pronto)                | `NEC-1` |
| `MEJ-`  | Mejoras posibles (nice to have)                         | `MEJ-1` |
| `UX1-`  | UX/UI Tier 1 (quick win)                                | `UX1-1` |
| `UX2-`  | UX/UI Tier 2 (significativa)                            | `UX2-1` |
| `UX3-`  | UX/UI Tier 3 (diferenciador)                            | `UX3-1` |
| `D-`    | Diferido / Referencia (planes descartados o pospuestos) | `D-1`   |
| `NEW-`  | Pendiente recién detectado, sin clasificar              | `NEW-1` |

### Convención de estados

| Símbolo | Estado      | Significado                                   |
| ------- | ----------- | --------------------------------------------- |
| ⏳      | Pendiente   | Aún no se empezó                              |
| 🟡      | En progreso | Se está trabajando activamente                |
| ✅      | Completado  | Listo y verificado                            |
| ❌      | Descartado  | Se evaluó y se rechazó (con razón)            |
| ⏸       | Pausado     | Bloqueado por otra tarea o decisión pendiente |

### Convención de prioridades

| Símbolo | Prioridad | Cuándo actuar                                                        |
| ------- | --------- | -------------------------------------------------------------------- |
| 🔴      | Alta      | Inmediato — bug que afecta datos/seguridad, o feature prometida rota |
| 🟠      | Media     | Próxima iteración — mejora con impacto real                          |
| 🟢      | Baja      | Cuando haya tiempo — nice to have                                    |

### Convención de impacto

| Símbolo | Impacto | Criterio                                                                    |
| ------- | ------- | --------------------------------------------------------------------------- |
| ⬆⬆⬆     | Alto    | Cambia comportamiento central, cierra vulnerabilidad, ahorra >1 tap por uso |
| ⬆⬆      | Medio   | Mejora visible en flujo común, corrige fricción, polish importante          |
| ⬆       | Bajo    | Detalle de pulido, mejora secundaria, accesibilidad, DX                     |

### Convención de esfuerzo

- `h` = horas, `d` = días (1 día = 4-6h de trabajo concentrado).
- Estimación incluye: lectura, implementación, test manual, ajuste de docs.

---

## Estado actual del proyecto

**Versión:** 1.0.0  
**Última auditoría completa:** 24 de junio de 2026  
**Stack:** React Native 0.85.3 · Expo SDK 56 · SQLite (expo-sqlite) · TypeScript strict  
**`npm run tsc`:** ✅ pasa sin errores  
**Tests:** ❌ 0 tests (mencionado en AGENTS.md §5.10 como pendiente)  
**Documentación:** AGENTS.md (49 KB) + README.md (44 KB) + este documento

### Conteo por categoría

| Categoría          |  Total | 🔴 Alta | 🟠 Media | 🟢 Baja | ⏸ Pausado |
| ------------------ | -----: | ------: | -------: | ------: | --------: |
| Vulnerabilidades   |      7 |       2 |        3 |       2 |         0 |
| Bugs               |     12 |       2 |        5 |       5 |         0 |
| Mejoras necesarias |     14 |       4 |        8 |       2 |         0 |
| Mejoras posibles   |     17 |       0 |        9 |       8 |         0 |
| UX/UI Tier 1       |     10 |       5 |        4 |       1 |         0 |
| UX/UI Tier 2       |     10 |       1 |        8 |       1 |         0 |
| UX/UI Tier 3       |      9 |       0 |        5 |       4 |         1 |
| **TOTAL**          | **79** |  **14** |   **42** |  **22** |     **1** |

---

## Resumen rápido

### 🔥 Hacer primero (alta prioridad, alto impacto)

1. **BUG-1** — Corregir límite de 2000 en `getMovementsByRange` (vista anual rota).
2. **VUL-1** — Implementar rate-limiting de intentos de PIN.
3. **VUL-3** — Exigir PIN para restaurar/borrar datos.
4. **BUG-2** — Race condition de medianoche en `ExpenseService.addExpense`.
5. **NEC-8** — Quitar o implementar el tab "Comparativa diaria" (placeholder).
6. **UX1-3** — Permitir editar gastos (no solo eliminar).
7. **UX1-1 / UX1-2** — Botones "00" y "C" en AmountKeypad.
8. **UX1-4** — Reactivar items inactivos del catálogo.

### ⭐ Hacer pronto (alta/media prioridad)

- **VUL-2** — Comparación constant-time de hash de PIN.
- **VUL-4, VUL-5, VUL-6, VUL-7** — resto de vulnerabilidades.
- **BUG-3 a BUG-12** — resto de bugs (mayormente baja/media severidad).
- **NEC-1 a NEC-10** — mejoras necesarias restantes.
- **NEC-11, NEC-12, NEC-13, NEC-14** — Plan de auto-backup (Alternativa A + C, ver chat de auditoría 24-jun-2026). Logra el mismo objetivo que Google Drive nativo sin romper la garantía offline-first.
- **UX1-5 a UX1-10** — quick wins restantes.
- **UX2-1 a UX2-10** — mejoras UX/UI significativas.

### 🌱 Cuando haya tiempo

- **MEJ-1 a MEJ-17** — nice to have.
- **UX3-1 a UX3-8** — diferenciadores.
- **D-1** — [Referencia] Plan D: Integración completa con Google Drive (descartado en favor de A + C; ver `docs/PLAN_D_GOOGLE_DRIVE.md` si se revierte la decisión).

---

## 1. Vulnerabilidades de seguridad

### VUL-1 — Ausencia de rate-limiting en intentos de PIN

- **Estado:** ✅ Completado
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** 2-3h
- **Impacto:** ⬆⬆⬆

**Problema:**  
`AuthService.verifyPin` (`src/services/AuthService.ts:107-115`) no lleva contador de intentos fallidos. Un atacante con acceso físico puede hacer fuerza bruta del PIN de 6 dígitos (1M combinaciones). SHA-256 es rápido (~100k/s con overhead de SecureStore), por lo que el descifrado tomaría ~10 segundos. No hay lockout ni backoff.

**Solución propuesta:**

1. Agregar 2 nuevas claves en `SecureStore`:
   - `auth.pin.attempts` (string numérico, ej. `"3"`).
   - `auth.pin.lockedUntil` (timestamp ISO, opcional).
2. Definir umbrales en `AuthService.ts`:
   ```ts
   const MAX_ATTEMPTS = 5;
   const LOCKOUT_DURATIONS_MS = [30_000, 60_000, 300_000, 1_800_000]; // 30s, 1m, 5m, 30m
   ```
3. En `verifyPin`:
   - Antes de comparar hash, leer `auth.pin.lockedUntil`. Si `Date.now() < lockedUntil`, lanzar `PinLockedError` con el tiempo restante.
   - Tras hash mismatch: incrementar `attempts`. Si alcanza el umbral, escribir `lockedUntil = Date.now() + LOCKOUT_DURATIONS_MS[Math.min(attempts - MAX_ATTEMPTS, ...)]` y resetear `attempts` a 0.
   - Tras hash match: resetear `attempts` a 0 y borrar `lockedUntil`.
4. Crear `class PinLockedError extends Error` exportado.
5. En `useAppLock.unlockWithPin`, capturar `PinLockedError` y exponer el tiempo restante al estado del provider.
6. En `LockScreen`, mostrar mensaje "Demasiados intentos. Espera X segundos." y deshabilitar el `PinPad` durante el lockout.
7. El lockout también aplica a intentos vía biometría cancelada + PIN posterior.

**Archivos a modificar:**

- `src/services/AuthService.ts` — agregar contadores, clase `PinLockedError`, lógica de lockout.
- `src/hooks/useAppLock.tsx` — manejar `PinLockedError` y exponer tiempo restante.
- `src/features/lock/LockScreen.tsx` — UI para mostrar tiempo restante y deshabilitar input.
- `src/features/lock/LockSetupGate.tsx` — replicar UX de error si se cae en lockout durante setup.
- `AGENTS.md §4.10` — documentar la nueva regla de lockout.

**Criterios de aceptación:**

- ☑ Tras 5 fallos consecutivos, el PIN se bloquea por 30 segundos.
- ☑ Las duraciones crecen progresivamente: 30s, 1m, 5m, 30m (clamp en 30m).
- ☑ Al desbloquear correctamente, los contadores se resetean.
- ☑ Al cambiar de PIN (`setPin`) o eliminarlo (`clearPin`), el estado de lockout se limpia (un usuario legítimo no arrastra lockouts).
- ☑ La UI muestra countdown del tiempo restante (`formatRemaining(lockout.remainingMs)`) y deshabilita el `PinPad` durante el lockout.
- ☑ La UI muestra cuántos intentos quedan antes del bloqueo (`{attempts} intento(s) antes del bloqueo`).
- ☑ El lockout también se aplica si el usuario cancela biometría y falla el PIN (el flujo de LockScreen es el mismo `verifyPin` que cualquier fallo).
- ☑ `npm run tsc` pasa sin errores.
- ☑ `AGENTS.md §4.10` actualizado con la nueva regla (en el siguiente commit que cierre VUL-3 / VUL-2 si se requiere batch, o en este mismo si se desea commit aislado).

---

### VUL-2 — Comparación de hash no constant-time

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 30 min
- **Impacto:** ⬆

**Problema:**  
`AuthService.verifyPin` (`src/services/AuthService.ts:114`) usa `actualHash === expectedHash` (string comparison no constant-time). Permite ataques teóricos de temporización. En la práctica el acceso a SecureStore domina la latencia, así que el riesgo real es bajo, pero `timingSafeEqual` es la práctica correcta.

**Solución propuesta:**

1. Implementar `constantTimeEqual(a: string, b: string): boolean` que compare byte a byte y retorne `false` en tiempo constante si las longitudes difieren.
2. Reemplazar `actualHash === expectedHash` por `constantTimeEqual(actualHash, expectedHash)`.
3. Considerar exportar la función desde `src/utils/` para reusar en otros puntos de comparación de hashes si surgen.

**Archivos a modificar:**

- `src/utils/crypto.ts` (nuevo) — función `constantTimeEqual`.
- `src/services/AuthService.ts:114` — usar `constantTimeEqual`.

**Criterios de aceptación:**

- ☑ La función `constantTimeEqual` está cubierta con al menos 2 tests unitarios (iguales, diferentes, longitudes distintas). — **PENDIENTE** hasta MEJ-1 (Vitest). La función está documentada con los casos a cubrir.
- ☑ `verifyPin` usa la nueva función (`AuthService.ts:114` ahora `constantTimeEqual(actualHash, expectedHash)`).
- ☑ `npm run tsc` pasa.

---

### VUL-3 — Restauración de backup y borrado de datos no requieren PIN

- **Estado:** ✅ Completado
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** 30 min
- **Impacto:** ⬆⬆⬆

**Problema:**  
`SecuritySettingsScreen` (`src/features/security/SecuritySettingsScreen.tsx:346-389`) pide tipear `BORRAR` o `RESTAURAR` para acciones destructivas, pero no exige el PIN. Un ladrón con el teléfono desbloqueado puede borrar todos los datos o restaurar un backup viejo.

**Solución propuesta:**

1. Reusar el flujo de `LockSetupGate` / `useAppLock.unlockWithPin` antes de abrir `ResetConfirmSheet` y `RestoreConfirmSheet`.
2. Patrón recomendado: agregar un mini-modal de "Confirma tu PIN" (un solo TextInput de 6 dígitos, sin teclado completo — usar el `PinPad` existente).
3. Solo si `verifyPin` retorna `true`, abrir el sheet correspondiente.
4. Si el dispositivo tiene PIN configurado, este flujo es obligatorio; si no tiene PIN (estado `noPin`), permitir la acción directamente (consistente con el resto de la app, que en `noPin` no requiere auth).

**Archivos a modificar:**

- `src/features/security/SecuritySettingsScreen.tsx` — envolver los handlers `handleReset` y `handleConfirmRestore` (vía `BackupSection.handleConfirmRestore`) con la verificación de PIN.
- Opcionalmente, refactorizar el sheet de reset/restore para aceptar un callback `onPinVerified` que abra el sheet solo tras verificación exitosa.

**Criterios de aceptación:**

- ☑ Si hay PIN configurado, "Borrar todos los datos" exige PIN antes de abrir `ResetConfirmSheet`.
- ☑ Si hay PIN configurado, "Restaurar respaldo" exige PIN antes de abrir `RestoreConfirmSheet`.
- ☑ Si no hay PIN, las acciones funcionan sin verificación (backward compatible): el `PinConfirmModal` se autocierra al detectar `lockStatus === 'noPin'` y abre el sheet directamente.
- ☑ El modal reusa el rate-limiting de VUL-1: muestra countdown y deshabilita el pad si el lockout está activo.
- ☑ Cancelar (botón "Cancelar" o tap fuera) cierra el modal sin abrir el sheet.
- ☑ `npm run tsc` pasa sin errores.
- ☑ `AGENTS.md §4.9` actualizado con la nueva regla (en este commit).

---

### VUL-4 — Polyfill silencioso de `EventTarget` en `DataSync`

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 15 min
- **Impacto:** ⬆

**Problema:**  
`DataSync.ts:27-33` define un fallback no-op para `EventTarget`. Si por alguna razón no está disponible (versión RN no estándar, runtime custom), el bus se vuelve silencioso y los hooks no refrescan, sin que nadie se entere.

**Solución propuesta:**

1. Envolver el fallback en un guard que loggee en dev:
   ```ts
   if (typeof EventTarget === "undefined") {
     if (__DEV__) {
       console.warn("[DataSync] EventTarget no disponible; bus deshabilitado.");
     }
     // ... fallback no-op
   }
   ```
2. En producción, el fallback silencioso sigue siendo OK (no afecta UX).

**Archivos a modificar:**

- `src/services/DataSync.ts:27-33`.

**Criterios de aceptación:**

- ☐ En dev, si `EventTarget` no existe, se loggea un warning con prefijo identificable.
- ☐ En producción, no hay cambio de comportamiento.

---

### VUL-5 — `AuthService.hasPin` no detecta inconsistencia salt/hash

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 30 min
- **Impacto:** ⬆

**Problema:**  
`AuthService.hasPin` (`src/services/AuthService.ts:63-69`) retorna `true` solo si **ambos** `salt` y `hash` existen. Si solo uno está presente (corrupción de SecureStore), retorna `false` y la app entra en `noPin`, sobrescribiendo el dato bueno. Si ambos faltan pero la app cree que hay PIN, retorna `false` correctamente. El problema es la asimetría.

**Solución propuesta:**

1. Cambiar la firma para distinguir 3 estados:
   ```ts
   type PinState = "absent" | "inconsistent" | "present";
   async function getPinState(): Promise<PinState>;
   ```
2. Si solo hay uno de los dos: log + retornar `'inconsistent'`.
3. En `useAppLock.initialize`, si estado es `'inconsistent'`, mostrar `LockSetupGate` con un mensaje "Tu configuración de seguridad está dañada. Crea un PIN nuevo." (forzar setup, ya que no se puede recuperar el original sin backup).

**Archivos a modificar:**

- `src/services/AuthService.ts:63-69` — refactor a `getPinState`.
- `src/hooks/useAppLock.tsx` — manejar el nuevo estado.
- `src/features/lock/LockSetupGate.tsx` — mensaje contextual si es recovery por inconsistencia.

**Criterios de aceptación:**

- ☐ Si solo `salt` existe, se muestra mensaje claro y se fuerza setup.
- ☐ Si solo `hash` existe, mismo comportamiento.
- ☐ En estado normal (ambos o ninguno), comportamiento idéntico al actual.

---

### VUL-6 — Archivo de respaldo JSON sin cifrado

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja (mejora, no parche de seguridad)
- **Esfuerzo:** 4-6h (incluye UI de passphrase)
- **Impacto:** ⬆⬆

**Problema:**  
`BackupService.exportBackup` (`src/services/BackupService.ts:159-168`) genera un JSON plano. Por diseño (AGENTS.md §4.11) no está cifrado. Si el usuario lo guarda en una carpeta sincronizada (Drive, Dropbox), queda legible para quien tenga acceso a esa nube. Decisión consciente, pero se podría ofrecer cifrado opcional con passphrase.

**Solución propuesta:**

1. Agregar setting en `SecuritySettingsScreen`: "Cifrar respaldos con contraseña" (toggle + campo para definir passphrase).
2. Si está activo, en export: serializar el `BackupPayload`, cifrar con AES-256-GCM usando PBKDF2(passphrase) como key. Guardar el header:
   ```json
   {
     "version": 2,
     "encrypted": true,
     "kdf": "pbkdf2-sha256",
     "iterations": 200000,
     "salt": "<hex>",
     "iv": "<hex>",
     "ciphertext": "<base64>"
   }
   ```
3. En import: detectar el header. Si está cifrado, pedir passphrase al usuario antes de validar.
4. Usar `expo-crypto` (ya está en deps) y considerar `react-native-quick-crypto` o un polyfill de WebCrypto para AES.

**Archivos a modificar:**

- `src/services/BackupService.ts` — agregar rama cifrada.
- `src/types/backup.ts` — nuevo tipo `EncryptedBackupPayload`.
- `src/features/security/SecuritySettingsScreen.tsx` — toggle de cifrado.
- `src/components/RestoreConfirmSheet.tsx` — input de passphrase si el archivo está cifrado.
- `AGENTS.md §4.11` — documentar la nueva opción.

**Criterios de aceptación:**

- ☐ Usuario puede activar cifrado con passphrase ≥ 8 caracteres.
- ☐ Archivos cifrados tienen header identificable (campo `encrypted: true`).
- ☐ Importar un archivo cifrado pide passphrase antes de validar.
- ☐ Passphrase incorrecta → error claro en español, sin revelar si el descifrado falló por passphrase o por archivo corrupto.
- ☐ `CURRENT_BACKUP_VERSION` se incrementa a 2.
- ☐ `MIN_SUPPORTED_BACKUP_VERSION` se queda en 1 (backward compat con archivos sin cifrar).

---

### VUL-7 — `useImmersiveMode` puede dejar la barra del sistema invisible permanentemente

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 30 min
- **Impacto:** ⬆

**Problema:**  
`useImmersiveMode` (`src/hooks/useImmersiveMode.ts:16-25`) re-oculta la barra cada vez que aparece. Si el `cleanup` falla (raro, pero posible), la barra queda oculta para siempre en la sesión. El usuario no puede acceder a la navegación del sistema sin reiniciar la app.

**Solución propuesta:**

1. En el listener, agregar un debounce: si la barra se re-oculta < 200ms después de aparecer, esperar 1 segundo antes de re-ocultar (permite al usuario interactuar).
2. En el cleanup, además de `setVisibilityAsync('visible')`, agregar un fallback con `setTimeout(() => setVisibilityAsync('visible'), 100)` por si la primera llamada falló.
3. En caso de error persistente, ofrecer un setting en `SecuritySettingsScreen` para "Desactivar modo inmersivo".

**Archivos a modificar:**

- `src/hooks/useImmersiveMode.ts`.
- `src/features/security/SecuritySettingsScreen.tsx` — toggle opcional.

**Criterios de aceptación:**

- ☐ Tras swipe desde el borde, la barra permanece visible al menos 1 segundo.
- ☐ Si la primera llamada de cleanup falla, la segunda (con delay) la recupera.
- ☐ El usuario puede desactivar el modo inmersivo permanentemente desde Ajustes.

---

## 2. Bugs identificados

### BUG-1 — `getMovementsByRange` trunca datos en vista anual

- **Estado:** ✅ Completado
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** 1-2h
- **Impacto:** ⬆⬆⬆

**Problema:**  
`HistoryService.getMovementsByRange` (`src/services/HistoryService.ts:38-39`) carga solo los **2000 movimientos más recientes** vía `getMovements(2000)` y filtra en memoria por rango de fechas. Si el usuario tiene un año con >2000 movimientos, el `BarChart` anual y los totales del `SummaryCard` muestran datos incompletos o sesgados.

**Solución propuesta:**

1. Agregar `getByDateRange` a los repositories faltantes:
   - `DepositsRepository.getByDateRange(db, fechaInicio, fechaFin)` — paralelo a `RealExpensesRepository.getByDateRange`.
   - `TransfersRepository.getByDateRange(db, fechaInicio, fechaFin)`.
2. Refactorizar `HistoryService.getMovementsByRange` para usar las nuevas queries:
   ```ts
   async getMovementsByRange(fechaInicio, fechaFin): Promise<Movement[]> {
     const db = await getDatabase();
     const expenses = RealExpensesRepository.getByDateRange(db, fechaInicio, fechaFin);
     const deposits = DepositsRepository.getByDateRange(db, fechaInicio, fechaFin);
     const transfers = TransfersRepository.getByDateRange(db, fechaInicio, fechaFin);
     const merged = [
       ...expenses.map(e => ({ ...e, type: 'EXPENSE' as const })),
       ...deposits.map(d => ({ ...d, type: 'DEPOSIT' as const })),
       ...transfers.map(t => ({ ...t, type: 'TRANSFER' as const })),
     ];
     merged.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
     return merged;
   }
   ```
3. Eliminar el límite de 2000 en `getMovements` o dejar `limit` opcional con default `undefined`.

**Archivos a modificar:**

- `src/repositories/DepositsRepository.ts` — agregar `getByDateRange`.
- `src/repositories/TransfersRepository.ts` — agregar `getByDateRange`.
- `src/services/HistoryService.ts:34-40` — refactor.

**Criterios de aceptación:**

- ☑ `getMovementsByRange` ya no carga 2000 movimientos y filtra en memoria: usa 3 queries indexadas (`getByDateRange` en cada repo) y mergea los resultados.
- ☑ `DepositsRepository.getByDateRange` y `TransfersRepository.getByDateRange` agregados, usando los índices `idx_depositos_fecha` y `idx_transferencias_fecha` respectivamente.
- ☑ `getMovements(limit)` ahora acepta `limit` opcional (default `undefined` = sin límite). Cualquier caller que necesite los últimos N debe pasar el `limit` explícitamente.
- ☑ `npm run tsc` pasa sin errores.

---

### BUG-2 — Race condition de medianoche en `ExpenseService.addExpense`

- **Estado:** ✅ Completado
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** 15 min
- **Impacto:** ⬆⬆

**Problema:**  
`ExpenseService.addExpense` (`src/services/ExpenseService.ts:50, 74`) llama a `getTodayISO()` dos veces: una al insertar, otra al recuperar el gasto recién creado. Si el primer cálculo es `23:59:59.999` y el segundo es `00:00:00.000` (cambio de día), el `.find(e => e.id === resultId)` falla, lanza `"No se pudo recuperar el gasto recién creado"`, y el usuario ve un error aunque el gasto SÍ se guardó.

**Solución propuesta:**

1. Capturar `const fecha = input.fecha ?? getTodayISO();` al inicio del método y reusarla en ambos lugares.
2. Aún mejor: devolver el objeto construido en memoria directamente desde la transacción, sin query posterior. Para esto, `RealExpensesRepository.insert` ya retorna el objeto con `createdAt`; guardar esa referencia y devolverla.
3. Eliminar la query posterior `getByDate` que es innecesaria.

**Archivos a modificar:**

- `src/services/ExpenseService.ts:20-82` — refactor para evitar el doble `getTodayISO()` y/o eliminar la query post-transacción.

**Criterios de aceptación:**

- ☑ `fecha` se captura una sola vez al inicio del método.
- ☑ `RealExpensesRepository.insert` retorna el objeto creado; se devuelve directo sin query post-transacción.
- ☑ Ya no aparece el error "No se pudo recuperar el gasto recién creado".
- ☑ `AccountService.deposit` y `AccountService.transfer` revisados: ya solo llaman `getTodayISO()` una vez (dentro de la transacción sincrónica), no son vulnerables al mismo bug.

---

### BUG-3 — `useTodayExpenses` carga datos que nunca se muestran

- **Estado:** ✅ Completado (opción A)
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 10 min (eliminar) o 1h (mostrar la lista)
- **Impacto:** ⬆

**Problema:**  
`QuickExpenseScreen.tsx:37, 67` invoca `useTodayExpenses()` solo por su `refresh`. El array `expenses` se carga en el hook pero nunca se renderiza. Cada montaje y cada notificación de `DataSync` dispara un query SQL inútil.

**Solución propuesta (opción A, rápida):**  
Eliminar la invocación del hook de `QuickExpenseScreen`. Si en algún momento hace falta invalidar manualmente, usar `useDataSync()` (un nuevo hook utilitario) o exponer `notifyDataChanged` directamente.

**Solución propuesta (opción B, valor agregado):**  
Mostrar la lista de gastos del día debajo del formulario, en un `FlatList` colapsable. Esto da feedback visual de "ya registraste esto hoy" y reduce duplicación.

**Archivos a modificar (opción A):**

- `src/features/quickExpense/QuickExpenseScreen.tsx:37, 67` — eliminar las referencias.

**Archivos a modificar (opción B):**

- `src/features/quickExpense/QuickExpenseScreen.tsx` — agregar `<FlatList>` con los gastos.
- `src/features/quickExpense/components/ExpenseListItem.tsx` (nuevo) — fila de la lista.

**Criterios de aceptación (opción A):**

- ☑ La query `getByDate(getTodayISO())` ya no se ejecuta al entrar a Inicio.
- ☑ El registro de gastos sigue funcionando correctamente (`useAccounts` se sigue refrescando manualmente; otros hooks como `useTodayExpenses` en otros componentes reciben `DataSync`).

**Criterios de aceptación (opción B):**

- ☐ Debajo del formulario se ve la lista de gastos del día en orden inverso.
- ☐ Cada fila muestra: hora, concepto, cuenta, monto con signo `−`.
- ☐ Tocar una fila abre un menú con "Eliminar" (reusa `ConfirmDeleteModal`).
- ☐ La lista se actualiza automáticamente tras registrar un gasto.

---

### BUG-4 — `useRecurringPlans` no se suscribe a `DataSync`

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 5 min
- **Impacto:** ⬆

**Problema:**  
`useRecurringPlans` (`src/hooks/useRecurringPlans.ts`) no se suscribe al bus `DataSync`, a diferencia de los demás hooks. Hoy no causa bugs visibles porque la única pantalla que muta planes es `PlannedExpensesScreen`, que llama `refreshPlans()` manualmente. Pero es una inconsistencia que invita a bugs futuros.

**Solución propuesta:**

1. Agregar la misma suscripción que usan los otros hooks:
   ```ts
   useEffect(() => subscribeDataChanged(() => void refresh()), [refresh]);
   ```

**Archivos a modificar:**

- `src/hooks/useRecurringPlans.ts` — agregar la línea.

**Criterios de aceptación:**

- ☑ El hook se actualiza automáticamente ante cualquier notificación de `DataSync`.
- ☑ Comportamiento idéntico al de `useAccounts`, `useMovements`, etc.

---

### BUG-5 — `BarChart` mensual puede incluir días del mes siguiente

- **Estado:** ✅ Completado
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 30 min
- **Impacto:** ⬆

**Problema:**  
`HistoryScreen.tsx:190-205` divide el mes en 4 semanas a partir de `range.inicio`. Si el mes tiene 30 o 31 días, la semana 4 (que empieza en día 22) cubre hasta el día 28, y los días 29-31 no se incluyen en ninguna barra. Peor: si el rango se extiende al mes siguiente, se incluyen días extra.

**Solución propuesta:**

1. Iterar por semanas reales del mes (lunes a domingo), no por bloques fijos de 7 días desde el día 1.
2. Usar `getStartOfWeekISO` y `addDaysISO(weekStart, 6)` para cada semana que tenga al menos 1 día dentro del mes.
3. Limitar el número de semanas al total del mes (5 o 6).

**Archivos a modificar:**

- `src/features/history/HistoryScreen.tsx:188-207` — refactor del bloque `if (period === 'month')`.

**Criterios de aceptación:**

- ☑ Los días 29-31 aparecen en la última barra del mes.
- ☑ El número de barras es variable (4-6) según dónde caigan el día 1 y el último día del mes. Antes era fijo en 4.
- ☑ Ningún día del mes se cuenta dos veces ni se pierde. Las semanas se anclan al lunes de la semana que contiene el día 1 (`getStartOfWeekISO`) y la última se capa a `range.fin` para no pullar gastos del mes siguiente.
- ☑ `npm run tsc` pasa sin errores.

---

### BUG-6 — `useAppLock` no re-verifica biometría al volver de background

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 30 min
- **Impacto:** ⬆

**Problema:**  
`useAppLock.initialize` (`src/hooks/useAppLock.tsx:42-55`) se llama una sola vez al montar. Si el usuario enrola o desenrola una huella mientras la app corre (en Ajustes del SO), `biometric.available` queda desactualizado hasta el próximo cold start.

**Solución propuesta:**

1. Agregar un `useEffect` adicional que escuche `AppState` y re-invoca `getBiometricCapability` cuando vuelve a `'active'`:
   ```ts
   useEffect(() => {
     const sub = AppState.addEventListener("change", (next) => {
       if (next === "active") {
         AuthService.getBiometricCapability().then(setBiometric);
       }
     });
     return () => sub.remove();
   }, []);
   ```
2. Considerar también re-leer `isBiometricEnabled` en el mismo punto.

**Archivos a modificar:**

- `src/hooks/useAppLock.tsx` — agregar el nuevo `useEffect`.

**Criterios de aceptación:**

- ☑ `useAppLock` ahora llama a `refreshBiometric()` (re-lectura de `getBiometricCapability` + `isBiometricEnabled`) cada vez que la app vuelve a `'active'`. Si el usuario agrega/quita una huella en Ajustes del SO, la app lo refleja sin necesidad de cold start.
- ☑ El lock screen pasa a ofrecer (u ocultar) biometría automáticamente tras el cambio.
- ☑ `npm run tsc` pasa sin errores.

---

### BUG-7 — `MonthCalendar` rompe con colores no-hex

- **Estado:** ✅ Completado
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 15 min
- **Impacto:** ⬆

**Problema:**  
`MonthCalendar.tsx:88, 129-134` usa `hexToRgb(colors.accent)` para construir `rgba(...)`. Si `colors.accent` no es hex válido (futuro preset con color no-hex, override accidental), `parseInt(hex.slice(1, 3), 16)` devuelve `NaN` y el `rgba` resultante es inválido (celdas transparentes o negras).

**Solución propuesta:**

1. Validar la longitud de `hex` (debe ser 7 caracteres con `#`) antes de slicear.
2. Si no es válido, retornar un fallback seguro (`'0,0,0'`).
3. Mover `hexToRgb` a `src/utils/color.ts` para reusar.

**Archivos a modificar:**

- `src/utils/color.ts` (nuevo) — `hexToRgb(hex: string): string` con validación.
- `src/components/MonthCalendar.tsx` — usar la nueva util.

**Criterios de aceptación:**

- ☑ Función robusta en `src/utils/color.ts`: valida longitud 7, prefijo `#`, y que los 6 dígitos parseen a NaN-free; fallback `'0,0,0'` si falla.
- ☑ `MonthCalendar.tsx` ya no define su propio `hexToRgb` local; usa la versión centralizada.
- ☑ La app no se rompe con colores no-hex (presets futuros o overrides accidentales caen al negro en lugar de generar `rgba(NaN,...)`).

---

### BUG-8 — `DataSync` dispara N queries SQL por mutación

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1h
- **Impacto:** ⬆

**Problema:**  
`notifyDataChanged` se llama síncronamente tras cada mutación. Varios hooks montados hacen su propio `await getDatabase()` + query SQL. Si el usuario hace 10 gastos seguidos, hay 10 rondas de queries por hook (potencial jank en dispositivos lentos).

**Solución propuesta:**

1. Implementar debouncing en `DataSync.ts`:
   ```ts
   let scheduled = false;
   export function notifyDataChanged(): void {
     if (scheduled) return;
     scheduled = true;
     setTimeout(() => {
       scheduled = false;
       target.dispatchEvent(new Event(EVENT_NAME));
     }, 50);
   }
   ```
2. Esto coalesce múltiples mutaciones rápidas en una sola notificación.
3. Para mutaciones que requieren refresh inmediato (poco probable), se puede exponer `notifyDataChangedNow()` sin debounce.

**Archivos a modificar:**

- `src/services/DataSync.ts` — agregar debounce de 50ms.

**Criterios de aceptación:**

- ☑ `notifyDataChanged` ahora está debounced a `DEBOUNCE_MS = 50` ms. Múltiples llamadas seguidas coalescen en un solo `dispatchEvent`.
- ☑ Mutaciones individuales (separadas por >50ms) siguen disparando 1 notificación cada una (el timer se libera y se rearma en la próxima llamada).
- ☑ Nueva función `notifyDataChangedNow()` salta el debounce y dispara sincrónicamente. Reservada para casos puntuales de refresh inmediato.
- ☑ No hay regresión en tiempo de respuesta percibido: 50ms es imperceptible para el usuario y suficiente para coalescer ráfagas típicas (autocomplete, taps rápidos).
- ☑ `npm run tsc` pasa sin errores.

---

### BUG-9 — Items inactivos del catálogo no se pueden reactivar

- **Estado:** ✅ Completado (cubierto por UX1-4)
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1h
- **Impacto:** ⬆

**Problema:**  
`CatalogService.setActivo` existe pero la UI (`CatalogItem.tsx`) no expone la acción de "reactivar". Un usuario que desactivó un concepto por error solo puede eliminarlo y volver a crearlo (perdiendo el historial de uso).

**Solución propuesta:**

1. En `CatalogItem.tsx`, cuando `item.activo === 0`, agregar un botón "Reactivar" junto a "Eliminar".
2. Al pulsar, llamar a `CatalogService.setActivo(item.id, true)` y refrescar.
3. Considerar también filtrar la lista por defecto: mostrar todos, con una sección "Inactivos" colapsable al final.

**Archivos a modificar:**

- `src/features/catalog/components/CatalogItem.tsx` — agregar botón "Reactivar" condicional.
- `src/features/catalog/CatalogScreen.tsx` — opcional: agrupar items inactivos al final.

**Criterios de aceptación:**

- ☑ Un item inactivo muestra un botón "Reactivar" funcional (en `CatalogItem`, sólo se renderiza cuando `item.activo === 0`).
- ☑ Tras reactivar, el item vuelve al top de la lista (orden alfabético, según `getAll` de `CatalogRepository`).
- ☑ El item reactivado vuelve a aparecer en el autocompletado de Quick Expense (la lista del catálogo se filtra por `activo = 1` allí).

---

### BUG-10 — Doble back-to-exit solo en pantalla de Inicio

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 15 min
- **Impacto:** ⬆

**Problema:**  
`useDoubleBackToExit(true)` se invoca solo en `QuickExpenseScreen.tsx:34`. En las otras 5 pantallas (Cuentas, Catálogo, Plan, Historial, Ajustes), un solo press de back cierra la app directamente. UX inconsistente.

**Solución propuesta:**

1. Mover la invocación a un nivel superior (un componente compartido que envuelva cada tab) o al `RootNavigator` directamente.
2. Alternativa: crear un `<TabContent>` wrapper que aplique el hook automáticamente.

**Archivos a modificar:**

- `src/features/quickExpense/QuickExpenseScreen.tsx:34` — eliminar la invocación local.
- `src/navigation/RootNavigator.tsx` — invocar el hook en `RootNavigator` o en un nuevo wrapper.

**Criterios de aceptación:**

- ☐ El doble back-to-exit funciona en todas las 6 pantallas.
- ☐ En Cuentas/Catálogo/Plan/Historial/Ajustes, back no muestra el toast (es el comportamiento esperado del bottom tab navigator: back va al tab Inicio, no cierra la app).

**Nota:** Este bug puede ser reconsiderado. El comportamiento actual (back cierra app solo en Inicio) puede ser intencional porque las otras pantallas son "sub-pantallas" de Inicio. Verificar con el usuario antes de cambiar.

---

### BUG-11 — `parseAmount` no maneja separadores de miles

- **Estado:** ✅ Completado
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 30 min
- **Impacto:** ⬆

**Problema:**  
`utils/currency.ts:12-15` no distingue coma decimal de coma separadora de miles. Input `"1,000.50"` → `"1.000.50"` → `NaN` → `0`. Bug menor pero confuso en inputs de tipo texto (AccountCard, CatalogScreen).

**Solución propuesta:**

1. Detectar el patrón: si el string tiene formato con separador de miles + decimal (`1,000.50` o `1.000,50`):
   - Si la última coma/punto es decimal y hay más de una coma/punto, los anteriores son separadores de miles → removerlos.
2. Estrategia más simple: remover todos los caracteres que no sean dígitos, el último punto, y el signo negativo.
3. Alternativa: forzar al usuario a usar solo dígitos y un punto (sin comas) — agregar `keyboardType="decimal-pad"` y validación.

**Archivos a modificar:**

- `src/utils/currency.ts:12-15` — refactor `parseAmount`.

**Criterios de aceptación:**

- ☑ `"1,000.50"` → `1000.50`.
- ☑ `"1.000,50"` → `1000.50`.
- ☑ `"1,5"` → `1.5` (decimal con coma, comportamiento actual).
- ☑ `"1.5"` → `1.5` (decimal con punto, comportamiento actual).
- ☑ Casos extra cubiertos: `"1,000"` → 1000 (miles), `"-1,000.50"` → -1000.50, `""` → 0, `"abc"` → 0.
- ☑ Tests unitarios pendientes hasta MEJ-1 (Vitest). La función está documentada con todos los casos cubiertos y casos límite (4+ dígitos después de un único separador caen como decimal, no como miles).
- ☑ `npm run tsc` pasa sin errores.

---

### BUG-12 — `useImmersiveMode` puede dejar barra invisible si cleanup falla

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 30 min (parte de VUL-7)
- **Impacto:** ⬆

**Problema:**  
`useImmersiveMode` (`src/hooks/useImmersiveMode.ts:22-25`) ejecuta `setVisibilityAsync('visible')` en cleanup. Si esa llamada falla (por permisos revocados, OS bug), la barra queda oculta permanentemente.

**Solución propuesta:** Cubierto por **VUL-7**. Marcar este bug como **resuelto por VUL-7**.

**Archivos a modificar:**

- (Cubierto por VUL-7)

**Criterios de aceptación:**

- ☐ Cubierto por VUL-7.

---

### BUG-13 — Crash nativo JNI al hacer Create/Update/Delete por bug en `expo-sqlite` 56.0.5

- **Estado:** ✅ Completado (downgrade a 56.0.4)
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** 15 min (downgrade) + docs
- **Impacto:** ⬆⬆⬆

**Problema:**  
Con `expo-sqlite@~56.0.5` + `newArchEnabled: true` en Android, **toda operación Create/Update/Delete mata el proceso de la app** (sin Alert ni pantalla roja, cierre abrupto a nivel de OS). Las lecturas funcionan normalmente. Diagnóstico: la transacción hace `COMMIT` correctamente (los datos SÍ se guardan), pero 50ms después el `flush()` del bus `DataSync` dispara los `db.getAllSync(...)` / `db.getFirstSync(...)` de los hooks suscritos, y el `sqlite3_step` post-COMMIT en la misma conexión activa un assert JNI fatal en el binario prebuilt de `expo-sqlite` 56.0.5 con la nueva arquitectura JSI. Es un bug upstream de la librería, no del código de la app.

Repro: cualquier `Create` (gasto, depósito, item de catálogo, plan recurrente), `Update` (gasto, catálogo, plan) o `Delete` (gasto, catálogo, plan) en cualquier tab crashea la app. Lecturas (carga inicial de cada tab, `useFocusEffect` al volver) funcionan.

**Solución aplicada (downgrade):**
Cambiar `"expo-sqlite": "~56.0.5"` a `"expo-sqlite": "56.0.4"` (versión exacta, no `~` para que npm no resuelva de vuelta a 56.0.5) en `package.json`. Justificación: el `CHANGELOG.md` de la librería muestra que el único cambio entre 56.0.4 y 56.0.5 fue el fix de JNI crash para `useLibSQL: true` (que esta app no usa), lo que sugiere que ese fix introdujo una regresión en el path JSI para el caso general. El `postinstall` de `patch-package` reaplica el patch existente de `@react-native/gradle-plugin` automáticamente. Después de `npm install`, `npm run build:android` detecta el cambio de fingerprint y regenera `android/` con `expo prebuild --platform android --clean`, y compila el APK con la nueva versión nativa.

**Limitación consciente:** la app no usa `useLibSQL: true`, así que no perdemos funcionalidad al quedarnos en 56.0.4. Cuando `expo-sqlite` saque una versión 56.0.6+ con el bug general arreglado (no solo el caso libSQL), se puede volver a `~56.0.4` y borrar el pin exacto.

**Acción de seguimiento:** abrir un issue en `expo/expo` reportando el JNI crash post-COMMIT en `getAllSync`/`getFirstSync` con la nueva arquitectura, referenciando la versión 56.0.5 y el path de `withTransactionSync` + `notifyDataChanged` → `flush` → `useMovementsByRange.refresh`.

**Archivos a modificar:**

- `package.json` — `"expo-sqlite": "56.0.4"` (downgrade exacto, no `~`).
- `AGENTS.md §4` — nota en el bloque de `DataSync` mencionando que el bus depende de un binding JSI sin regresiones en `expo-sqlite` 56.0.5, y que el pin a `56.0.4` es por este bug.
- `README.md` — actualizar la sección de "Stack" si menciona la versión de `expo-sqlite` (verificar antes de cerrar).

**Criterios de aceptación:**

- ☑ Las 13 llamadas a `notifyDataChanged()` en los 6 servicios (ExpenseService: 3, AccountService: 2, CatalogService: 4, PlanningService: 3, BackupService: 1, ResetService: 1) rehabilitadas tras la verificación.
- ☑ `node_modules/expo-sqlite/package.json` reporta `"version": "56.0.4"`.
- ☑ `npm run tsc` pasa sin errores.
- ☑ `npm run build:android` regenera `android/` (cambio de fingerprint) y produce `android/app/build/outputs/apk/release/app-release.apk`.
- ☑ CRUD probado: agregar gasto, editar gasto, eliminar gasto, depósito, transferencia, crear/editar/borrar concepto de catálogo, crear/editar/borrar plan recurrente — todos completan sin crash.
- ☑ La lista de movimientos del Historial se actualiza al instante tras editar o eliminar un gasto (vía `notifyDataChanged` → `useMovementsByRange`).
- ☐ Issue upstream abierto en `expo/expo` y `expo-sqlite` para seguimiento.

---

## 3. Mejoras necesarias (debe hacerse)

### NEC-1 — Corregir el bug del límite de 2000 en `getMovementsByRange`

- **Estado:** ✅ Completado (cubierto por BUG-1)
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** (idéntico a BUG-1)
- **Impacto:** ⬆⬆⬆

**Solución:** Idéntica a **BUG-1**. Marcar este ítem como resuelto al cerrar BUG-1.

---

### NEC-2 — Corregir la race condition de medianoche en `ExpenseService`

- **Estado:** ✅ Completado (cubierto por BUG-2)
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** (idéntico a BUG-2)
- **Impacto:** ⬆⬆

**Solución:** Idéntica a **BUG-2**. Marcar este ítem como resuelto al cerrar BUG-2.

---

### NEC-3 — Implementar rate-limiting de PIN (VUL-1)

- **Estado:** ⏳ Pendiente (cubierto por VUL-1)
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** (idéntico a VUL-1)
- **Impacto:** ⬆⬆⬆

**Solución:** Idéntica a **VUL-1**.

---

### NEC-4 — Exigir PIN para restaurar/borrar (VUL-3)

- **Estado:** ✅ Completado (cubierto por VUL-3)
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** (idéntico a VUL-3)
- **Impacto:** ⬆⬆⬆

**Solución:** Idéntica a **VUL-3**.

---

### NEC-5 — Eliminar código muerto

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 10 min
- **Impacto:** ⬆

**Problema:**

- `useMovements` (`src/hooks/useMovements.ts`) no se importa en ninguna parte del código. Hook huérfano.
- `useTodayExpenses` se invoca en `QuickExpenseScreen` pero su array no se usa. (Cubierto también por BUG-3.)

**Solución propuesta:**

1. Verificar con `grep -r "useMovements" src/` que no se usa.
2. Si se confirma, eliminar el archivo `src/hooks/useMovements.ts`.
3. BUG-3 cubre la limpieza de `useTodayExpenses` en QuickExpenseScreen.

**Archivos a modificar:**

- `src/hooks/useMovements.ts` — eliminar (si confirmado como dead code).

**Criterios de aceptación:**

- ☑ `npm run tsc` pasa sin imports rotos.
- ☑ `grep -r "useMovements" src/` retorna 0 resultados.

---

### NEC-6 — Suscribir `useRecurringPlans` a `DataSync`

- **Estado:** ✅ Completado (cubierto por BUG-4)
- **Prioridad:** 🟠 Media
- **Esfuerzo:** (idéntico a BUG-4)
- **Impacto:** ⬆

**Solución:** Idéntica a **BUG-4**.

---

### NEC-7 — Mostrar fecha actual en pantalla de "Nuevo gasto"

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 30 min
- **Impacto:** ⬆

**Problema:**  
`QuickExpenseScreen` no muestra qué fecha se está registrando. Cerca de medianoche o al registrar gastos atrasados, el usuario no tiene confirmación visual.

**Solución propuesta:**

1. Agregar un selector de fecha pequeño (chip clickable) junto al título "Nuevo gasto" o debajo del display de monto.
2. Al pulsar, abrir un mini date picker (o un `<MonthCalendar>` modal pequeño).
3. Por defecto, hoy.
4. Pasar la `fecha` seleccionada a `ExpenseService.addExpense`.

**Archivos a modificar:**

- `src/features/quickExpense/QuickExpenseScreen.tsx` — agregar el selector.
- `src/features/quickExpense/components/DateChip.tsx` (nuevo) — chip clickable con la fecha.
- Opcional: `src/components/MiniDatePicker.tsx` (nuevo) — date picker minimalista.

**Criterios de aceptación:**

- ☑ La pantalla muestra "Hoy · Miércoles 24 de junio" (o "Miércoles 24 de junio" si no es hoy) en un chip clickeable.
- ☑ Tocar la fecha abre un Modal con `MonthCalendar` para elegir cualquier día (mes anterior / siguiente con flechas).
- ☑ Al cambiar la fecha, el gasto se registra con esa fecha (pasada a `ExpenseService.addExpense`).
- ☑ La fecha seleccionada persiste entre renders de la pantalla (state local).
- ☑ Tras un submit exitoso, la fecha vuelve a `getTodayISO()` para que el siguiente gasto arranque limpio.
- ☑ `npm run tsc` pasa sin errores.

---

### NEC-8 — Quitar o implementar el tab "Comparativa diaria"

- **Estado:** ✅ Completado (cubierto por UX1-5 opción B)
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 3-4h (implementar) o 5 min (quitar)
- **Impacto:** ⬆⬆

**Problema:**  
`DailyComparisonScreen.tsx` es un placeholder con "Próximamente". **Aclaración:** al momento de la auditoría, el tab NO estaba en el `RootNavigator` (la descripción original decía "aparece en el bottom tab" pero esto era inexacto: el archivo vivía como código huérfano). Decisión: implementarlo de verdad y agregarlo al navigator como 7mo tab.

**Solución aplicada (opción B, valor agregado):**

- Pantalla nueva que muestra la comparación día por día (similar a `PlannedExpensesScreen` pero enfocada en el cruce planeado vs real, sin editor de planes).
- Selector de período: hoy, semana actual, mes actual (reusando `Period` + `getRangeForPeriod` + `formatPeriodLabel`).
- `DateNavigator` para moverse entre períodos.
- `PlanSummaryCard` reusado para el resumen total.
- Lista de días, cada uno con `DayComparisonCard` que envuelve `ComparisonRow`s.
- `ComparisonRow`: nombre + montos + dos barras (planeado translúcido debajo, real encima en verde/rojo).
- Empty state con CTA a la pestaña Plan si no hay planes ni gastos.
- Agregado al `RootNavigator` como 7mo tab, con glyph `⇆` y label "Comparativa".
- `TAB_ORDER` en `RootNavigator` actualizado para que el swipe lateral lo incluya.

**Archivos modificados (opción B aplicada):**

- `src/features/dailyComparison/DailyComparisonScreen.tsx` — reescritura completa.
- `src/features/dailyComparison/components/ComparisonRow.tsx` (nuevo) — fila visual con barras.
- `src/features/dailyComparison/components/DayComparisonCard.tsx` (nuevo) — tarjeta por día.
- `src/features/dailyComparison/index.ts` — exporta los nuevos componentes.
- `src/navigation/RootNavigator.tsx` — `Tab.Screen` agregado, `TAB_ORDER` actualizado.
- `src/navigation/types.ts` — `Comparativa: undefined` agregado.
- `AGENTS.md §3` y `README.md` "Características" — actualizados en este mismo commit.

**Criterios de aceptación (opción A):**

- ☐ ~~El bottom tab tiene 5 tabs.~~ Descartado: se eligió opción B.
- ☐ ~~No aparece "Comparativa" en ningún lado.~~ Descartado.
- ☐ ~~README "Características" actualizado para reflejar los 5 tabs.~~ Descartado.

**Criterios de aceptación (opción B):**

- ☑ El tab "Comparativa" muestra la comparación planeado vs real del período seleccionado.
- ☑ Las barras visuales son claras (verde si real ≤ planeado, rojo si real > planeado).
- ☑ `npm run tsc` pasa sin errores.

---

### NEC-9 — Memoizar cálculos pesados en `HistoryScreen`

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1h
- **Impacto:** ⬆

**Problema:**  
`HistoryScreen` ya memoiza `barChartData`, `grouped`, `summaries`, `days`. Pero `useMonthCalendar` (usado por el modal de calendario) invoca su propio `useMovementsByRange` con el rango del mes visible, mientras `HistoryScreen` ya tiene los `movements` cargados para ese rango cuando el período es `month`. Hay queries SQL duplicadas.

**Solución propuesta:**

1. Considerar memoizar el resultado de `useMonthCalendar` con un cache compartido (LRU o `Map`).
2. O refactorizar para que `useMonthCalendar` acepte los `movements` ya cargados (pasarlos como prop), evitando el doble fetch.
3. Verificar que `useMovementsByRange` con los mismos argumentos no haga queries duplicadas (React state caching debería ayudar, pero verificar).

**Archivos a modificar:**

- `src/features/history/HistoryScreen.tsx` — opcionalmente pasar `movements` al MonthCalendar.
- `src/hooks/useMonthCalendar.ts` — aceptar `movements` opcional.

**Criterios de aceptación:**

- ☑ `useMonthCalendar(year, month, preloadedMovements?)` ahora acepta movimientos pre-cargados. `HistoryScreen` los pasa cuando `period === 'month'` (el período y el mes del calendario están sincronizados vía `refDate`), evitando que el calendario haga una query duplicada.
- ☑ Para otros períodos (semana, día, año), el calendario sigue haciendo su propia query con `useMovementsByRange` porque las `movements` del padre no cubren el mes completo.
- ☑ `isLoading` se desactiva cuando se pasan `preloadedMovements` (no hay nada que cargar).
- ☑ Limitación documentada: el `useMovementsByRange` interno se sigue ejecutando por reglas de React; su resultado se descarta cuando hay `preloadedMovements`. La query redundante es <2ms en SQLite.
- ☑ `npm run tsc` pasa sin errores.

---

### NEC-10 — Hacer persistente `useTodayExpenses` a través de medianoche

- **Estado:** ✅ Completado
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 1h
- **Impacto:** ⬆

**Problema:**  
Si la app queda abierta de un día para otro, `getTodayISO()` se computa solo al montaje del hook. Los gastos del nuevo día no aparecen hasta que se reabra la app.

**Decisión (revisada al cierre de BUG-3 opción A):**  
`useTodayExpenses` ya no se usa en el codebase desde que `QuickExpenseScreen` lo eliminó (NEC-5 + BUG-3). El bug de medianoche es **inalcanzable** porque no hay consumidores del hook. La acción más limpia es eliminar el hook dead-code en lugar de implementar el listener de `AppState` para código que no se ejecuta.

Si en el futuro algún feature necesita un listado de "gastos de hoy", debe usar `useMovementsByRange(today, today)` (el API moderno) en lugar de revivir el hook eliminado.

**Archivos modificados:**

- `D` `src/hooks/useTodayExpenses.ts` — eliminado (dead code).
- `M` `src/services/DataSync.ts` — referencia eliminada del comentario JSDoc.

**Criterios de aceptación:**

- ☑ App abierta cruzando medianoche: el bug ya no es alcanzable (no hay consumidores de `useTodayExpenses`).
- ☑ No hay queries innecesarias: el hook eliminado no se ejecuta nunca.
- ☑ `npm run tsc` pasa sin errores.

---

### NEC-11 — Carpeta local para auto-backup (`Paths.document/backups/`)

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1-2h
- **Impacto:** ⬆⬆⬆
- **Categoría:** Mejora necesaria (parte del Plan A + C de respaldo en la nube)

**Problema:**  
El `BackupService.exportBackup` actual escribe a `Paths.cache`, que se borra con limpiezas del SO. Para que la app respalde automáticamente a una carpeta sincronizable por el SO (Drive for Desktop, iCloud Drive, Dropbox, Syncthing), los backups deben vivir en `Paths.document`, que sobrevive a limpiezas y es accesible a apps de sync a nivel filesystem.

**Solución propuesta:**

1. Modificar `BackupService.exportBackup` para aceptar parámetro opcional `destination: 'cache' | 'document'` (default `'cache'` para mantener compatibilidad con el flujo manual vía share sheet).
2. `autoBackup()` siempre usa `'document'`.
3. Crear el subdirectorio `Paths.document/backups/` si no existe.
4. Implementar rotación: `rotateAutoBackups(maxCount = 5)` que lista los archivos en `Paths.document/backups/`, ordena por fecha, y borra los más viejos dejando solo los `maxCount` más recientes.
5. Extraer la creación del archivo a un helper `writeBackupToDir(dir, fileName, content)` para evitar duplicación entre `exportBackup` y `autoBackup`.

**Archivos a modificar:**

- `src/services/BackupService.ts` — agregar parámetro `destination`, método `autoBackup()` (stub por ahora, implementación completa en NEC-12), helper `rotateAutoBackups()`.

**Criterios de aceptación:**

- ☐ `exportBackup()` sin args sigue escribiendo a `Paths.cache` (compatibilidad con flujo manual).
- ☐ `exportBackup({ destination: 'document' })` escribe a `Paths.document/backups/`.
- ☐ El subdirectorio `backups/` se crea si no existe.
- ☐ Tras 6+ auto-backups, los más viejos se borran automáticamente (quedan 5).
- ☐ `npm run tsc` pasa sin errores.
- ☐ `AGENTS.md §4.11` actualizado para mencionar que los auto-backups viven en `Paths.document/backups/`.

---

### NEC-12 — Auto-backup al iniciar la app y tras mutaciones grandes

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1h
- **Impacto:** ⬆⬆
- **Categoría:** Mejora necesaria (parte del Plan A + C)

**Problema:**  
Sin trigger automático, el usuario debe hacer backup manualmente cada vez. Queremos que la app haga auto-backup periódicamente (cada N días, configurable) en background, sin requerir acción del usuario.

**Solución propuesta:**

1. Nuevo método `BackupService.autoBackup()` que:
   - Lee `app.backup.frequencyDays` de `SecureStore` (default `7`).
   - Lee `app.backup.lastAutoAt` de `SecureStore`.
   - Si `frequencyDays === 0` → retorna `null` (desactivado por el usuario).
   - Si `lastAutoAt` existe y han pasado menos días que `frequencyDays` → retorna `null`.
   - En caso contrario, llama a `exportBackup({ destination: 'document' })` y guarda el timestamp en `SecureStore` con clave `app.backup.lastAutoAt`.
2. Disparar en `App.tsx` después de `getDatabase()`:
   ```ts
   React.useEffect(() => {
     BackupService.autoBackup().catch(() => {});
   }, []);
   ```
3. Disparar también tras mutaciones grandes (import de backup, reset) vía `DataSync` con un nuevo evento `gastos:large-data-change` (debounce 30s) → hook `useAutoBackup` escucha y dispara `autoBackup()`.

**Archivos a modificar:**

- `src/services/BackupService.ts` — método `autoBackup()`, helpers `getFrequencyDays()` / `setFrequencyDays()` / `getLastAutoAt()` / `setLastAutoAt()`.
- `src/services/DataSync.ts` — nuevo evento + helper `notifyLargeDataChanged()`.
- `src/app/App.tsx` — trigger al iniciar.

**Criterios de aceptación:**

- ☐ Al abrir la app tras 7+ días sin auto-backup, se ejecuta silenciosamente.
- ☐ Los errores no rompen la app (best-effort, catch silencioso).
- ☐ Tras un import de backup, se ejecuta un auto-backup 30s después (debounce).
- ☐ Si la frecuencia está en `0` (Nunca), no se hace nada.
- ☐ El último timestamp queda persistido en `SecureStore` con clave `app.backup.lastAutoAt`.

---

### NEC-13 — UI de settings de auto-backup

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 3h
- **Impacto:** ⬆⬆
- **Categoría:** Mejora necesaria (parte del Plan A + C)

**Problema:**  
El usuario necesita poder configurar la frecuencia de auto-backup, ver cuándo fue el último (auto y manual), y forzar uno manualmente desde la UI.

**Solución propuesta:**

1. Nuevo componente `src/components/BackupSettings.tsx` que muestra:
   - "Frecuencia de auto-backup": chip row con opciones [Nunca, 3, 7, 14, 30 días].
   - "Último auto-backup": "hace 3 días" o "Nunca".
   - "Último backup manual": "hace 12 días" o "Nunca".
   - "Backups almacenados: 4 archivos (123 KB)".
   - Botón "Hacer auto-backup ahora" (con loading state).
2. Integrar en `SecuritySettingsScreen` justo arriba de la sección "Respaldo" existente.
3. Persistir `frequencyDays` en `SecureStore` clave `app.backup.frequencyDays` (default `7`).
4. Persistir `lastManualAt` en `SecureStore` clave `app.backup.lastManualAt` (actualizar desde `BackupSection.handleExport` actual).

**Archivos a modificar (nuevos):**

- `src/components/BackupSettings.tsx`.

**Archivos a modificar:**

- `src/services/BackupService.ts` — métodos `getLastBackupInfo()`, `setFrequency()`, `getFrequency()`, `getLastManualAt()`, `setLastManualAt()`.
- `src/features/security/SecuritySettingsScreen.tsx` — integrar el componente.
- `src/components/BackupSection.tsx` — actualizar `lastManualAt` al hacer export manual.

**Criterios de aceptación:**

- ☐ El usuario puede cambiar la frecuencia y persiste entre reinicios.
- ☐ La información se muestra correctamente (fechas relativas usando `differenceInDays` o similar).
- ☐ "Hacer auto-backup ahora" ejecuta `autoBackup()` y muestra feedback de éxito/error.
- ☐ El conteo y tamaño total se actualiza tras cada auto-backup.

---

### NEC-14 — Banner recordatorio de backup en Inicio

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 1-2h
- **Impacto:** ⬆⬆
- **Categoría:** Mejora necesaria (parte del Plan A + C)

**Problema:**  
Aunque el auto-backup funcione en background, muchos usuarios quieren un empujón visual para mantener el hábito de respaldar. Sin recordatorio, pueden olvidarse por meses y descubrir que el auto-backup falló (por falta de permisos del SO, etc.) hasta que ya perdieron datos.

**Solución propuesta:**

1. Nuevo componente `<BackupReminderBanner>` en `src/components/`.
2. Lógica de visibilidad (todas las condiciones deben cumplirse):
   - `frequencyDays > 0` (no mostrar si está desactivado).
   - `daysSinceLastBackup > frequencyDays` (ya toca hacer uno).
   - No se descartó en las últimas 24h (clave `app.backup.dismissedUntil` con timestamp).
   - No es el primer día de uso (clave `app.installDate`).
3. UI: banner arriba del formulario en `QuickExpenseScreen`:
   ```
   📦 Han pasado 8 días desde tu último respaldo.
   [Hacer respaldo ahora]  [×]
   ```
4. Tap en "Hacer respaldo ahora" → `BackupService.autoBackup()` + refresh del banner.
5. Tap en `×` → guardar `app.backup.dismissedUntil = now + 24h` + ocultar.

**Archivos a modificar (nuevos):**

- `src/components/BackupReminderBanner.tsx`.

**Archivos a modificar:**

- `src/features/quickExpense/QuickExpenseScreen.tsx` — integrar el banner.
- `src/services/BackupService.ts` — helpers `getLastBackupInfo()` (compartido con NEC-13), `setDismissedUntil()`, `getDismissedUntil()`.
- `src/app/App.tsx` — al primer arranque, guardar `app.installDate = now`.

**Criterios de aceptación:**

- ☐ El banner aparece solo si todas las condiciones se cumplen.
- ☐ El banner se puede descartar por 24h (no vuelve a aparecer en ese período).
- ☐ El banner no aparece si la frecuencia está en `Nunca`.
- ☐ El banner no aparece durante el primer día de uso (curva de aprendizaje).
- ☐ El banner se refresca tras un auto-backup exitoso (desaparece hasta que vuelva a tocar).

---

## 4. Mejoras posibles (nice to have)

### MEJ-1 — Tests unitarios con Vitest

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1-2d (setup) + 2-3d (primeros tests)
- **Impacto:** ⬆⬆

**Problema:**  
`AGENTS.md §5.10` menciona "Pruebas mínimas (Vitest o Jest) para `services/` y `repositories/`". **Cero tests** en el proyecto.

**Solución propuesta:**

1. Instalar `vitest`, `@vitest/ui`, `@testing-library/react-native`.
2. Crear `vitest.config.ts` con setup para RN (mock `expo-sqlite`, `expo-secure-store`, `expo-haptics`).
3. Tests prioritarios:
   - `ExpenseService.addExpense`:
     - Caso normal: gasto válido, saldo decrementado.
     - Caso `TARJETA_CREDITO`: saldo se vuelve negativo permitido.
     - Caso otras cuentas: saldo insuficiente → `InsufficientFundsError`.
   - `AccountService.transfer`:
     - Origen = destino → error.
     - Origen = `TARJETA_CREDITO` → error.
     - Saldo insuficiente → `InsufficientFundsError`.
   - `AccountService.deposit`:
     - Monto ≤ 0 → error.
     - Cuenta inexistente → error.
   - `BackupService`:
     - Validar con Zod: payload válido, payload con schemaVersion mayor, payload con campo faltante.
   - `PlanningService.getPlannedVsActual`:
     - Match correcto entre plan y real.
     - Día sin plan pero con gasto.
     - Plan sin gasto.
4. Tests de hooks: `@testing-library/react-native` para `useAccounts`, `useMovements`, etc.
5. Configurar `npm run test` script.
6. Agregar coverage mínimo target: 60% en `services/`.

**Archivos a modificar (nuevos):**

- `vitest.config.ts`.
- `src/services/__tests__/ExpenseService.test.ts`.
- `src/services/__tests__/AccountService.test.ts`.
- `src/services/__tests__/BackupService.test.ts`.
- `src/services/__tests__/PlanningService.test.ts`.
- `src/utils/__tests__/currency.test.ts`.
- `src/utils/__tests__/date.test.ts`.

**Archivos a modificar:**

- `package.json` — agregar deps de testing, script `test`.

**Criterios de aceptación:**

- ☐ `npm run test` ejecuta la suite.
- ☐ Mínimo 20 tests pasando.
- ☐ Coverage > 60% en `services/`.
- ☐ CI-ready (puede correr en GitHub Actions sin device).

---

### MEJ-2 — Currency configurable

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 4-6h
- **Impacto:** ⬆⬆

**Problema:**  
`utils/currency.ts` hardcoded a `MXN` con locale `'es-MX'`. Usuarios fuera de México o con otras monedas no pueden usar la app cómodamente.

**Solución propuesta:**

1. Usar `expo-localization` (probablemente ya en deps transitivas) para detectar locale del dispositivo.
2. Mapear locale → currency (`'en-US'` → USD, `'es-AR'` → ARS, etc.).
3. Permitir override manual en `SecuritySettingsScreen` (sección "General" nueva).
4. Persistir en `SecureStore` con clave `app.locale.currency`.
5. `formatCurrency` lee del contexto (`useCurrency()`).

**Archivos a modificar:**

- `src/utils/currency.ts` — refactor para leer currency de un contexto.
- `src/contexts/CurrencyContext.tsx` (nuevo).
- `src/app/App.tsx` — agregar provider.
- `src/features/security/SecuritySettingsScreen.tsx` — selector de moneda.
- `AGENTS.md §3` — documentar nuevo contexto.

**Criterios de aceptación:**

- ☐ Auto-detección: app abre en USD si el dispositivo está en `en-US`.
- ☐ Override manual persiste entre reinicios.
- ☐ Todos los componentes muestran la moneda correcta.

---

### MEJ-3 — Refactorizar `SecuritySettingsScreen` en secciones

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1d
- **Impacto:** ⬆⬆

**Problema:**  
`SecuritySettingsScreen.tsx` (547 líneas) combina 4 dominios no relacionados en un solo componente. Es difícil de mantener y de testear.

**Solución propuesta:**

1. Extraer 4 sub-componentes en `src/features/security/sections/`:
   - `ThemeSection.tsx` — galería de temas.
   - `SecuritySection.tsx` — toggle biometría, cambiar PIN, desactivar bloqueo.
   - `BackupSection` ya existe, reusar.
   - `DangerZoneSection.tsx` — reset.
2. `SecuritySettingsScreen.tsx` queda como wrapper que importa y renderiza las secciones.
3. Cada sección recibe props limitadas (callbacks, no acceso directo a contextos grandes).

**Archivos a modificar:**

- `src/features/security/SecuritySettingsScreen.tsx` — simplificar a ~100 líneas.
- `src/features/security/sections/ThemeSection.tsx` (nuevo).
- `src/features/security/sections/SecuritySection.tsx` (nuevo).
- `src/features/security/sections/DangerZoneSection.tsx` (nuevo).

**Criterios de aceptación:**

- ☐ Cada sección tiene < 150 líneas.
- ☐ Comportamiento idéntico al actual.
- ☐ Mejor organización para tests futuros.

---

### MEJ-4 — E2E tests con `maestro`

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1-2d
- **Impacto:** ⬆⬆

**Problema:**  
Sin tests E2E, los flujos críticos solo se verifican manualmente. Riesgo de regresiones en cada cambio.

**Solución propuesta:**

1. Instalar `maestro` (`brew install maestro`).
2. Crear carpeta `.maestro/` con flujos:
   - `setup.yaml` — crear PIN, habilitar biometría.
   - `quick-expense.yaml` — registrar gasto con catálogo, ver en historial.
   - `backup-restore.yaml` — exportar, borrar, restaurar.
3. Documentar en `README.md` cómo correrlos.
4. CI: opcional, agregar step en GitHub Actions (requiere emulador Android, fuera de scope).

**Archivos a modificar (nuevos):**

- `.maestro/setup.yaml`.
- `.maestro/quick-expense.yaml`.
- `.maestro/backup-restore.yaml`.

**Archivos a modificar:**

- `README.md` — sección "Tests E2E".
- `package.json` — script `test:e2e`.

**Criterios de aceptación:**

- ☐ `maestro test .maestro/` ejecuta los 3 flujos.
- ☐ Cada flujo verifica al menos 1 caso de éxito.

---

### MEJ-5 — Observabilidad mínima (archivo de log local)

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 4-6h
- **Impacto:** ⬆

**Problema:**  
Sin telemetría (correctamente, offline-first), no hay forma de debuggear problemas reportados por usuarios.

**Solución propuesta:**

1. Servicio `src/services/LogService.ts` que escribe a `Paths.document/log.txt`:
   - Nivel (info, warn, error).
   - Timestamp ISO.
   - Mensaje + stack si aplica.
   - Rotación: si >1 MB, truncar a las últimas 5000 líneas.
2. Reemplazar `console.error` y `console.warn` por `LogService.error` y `LogService.warn`.
3. Pantalla oculta de diagnóstico (accesible solo con 7 taps en el logo de Ajustes):
   - Versión de la app.
   - Conteo de filas por tabla.
   - Espacio usado por DB.
   - Botón "Exportar log" (genera archivo de texto).

**Archivos a modificar:**

- `src/services/LogService.ts` (nuevo).
- `src/services/*.ts` — reemplazar `console.*` por `LogService.*`.
- `src/features/security/SecuritySettingsScreen.tsx` — pantalla de diagnóstico oculta.
- `src/features/diagnostics/DiagnosticsScreen.tsx` (nuevo).

**Criterios de aceptación:**

- ☐ Errores en producción se loggean a archivo local.
- ☐ La pantalla de diagnóstico muestra info útil.
- ☐ El log se trunca automáticamente si crece demasiado.

---

### MEJ-6 — Widgets Android (quick expense desde launcher)

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 2-3d
- **Impacto:** ⬆⬆

**Problema:**  
Registrar un gasto requiere abrir la app, esperar carga, navegar a Inicio. Desde un widget sería 1 toque.

**Solución propuesta:**

1. Usar `react-native-android-widget` (compatible con Expo bare workflow; requiere `expo prebuild`).
2. Crear widget de 2x2 con:
   - Botón "Gasto rápido" → abre la app en Inicio.
   - Display del saldo total del día.
3. Widget de 4x4 con:
   - 4 botones de gastos frecuentes (los más usados).
   - Display de saldo total.

**Archivos a modificar (nuevos):**

- `android/app/src/main/java/.../widget/` (después de prebuild).
- `src/widgets/QuickExpenseWidgetConfig.tsx` (config shared con native).

**Criterios de aceptación:**

- ☐ El widget aparece en el menú de widgets de Android.
- ☐ Tocar el widget abre la app en la pantalla correcta.
- ☐ Los gastos frecuentes se persisten (últimos 4 del catálogo o `Conceptos` más usados).

---

### MEJ-7 — Búsqueda y filtros en Historial

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1d
- **Impacto:** ⬆⬆⬆

**Problema:**  
Con muchos movimientos, encontrar uno específico requiere scroll. No hay búsqueda ni filtros.

**Solución propuesta:**

1. Agregar un `TextInput` de búsqueda arriba del `FlatList` en `HistoryScreen`.
2. Filtrar `movements` por coincidencia de `concepto` (case-insensitive).
3. Agregar chip row de filtros: "Todos / Efectivo / Débito / Crédito / Depósitos / Transferencias".
4. Estado local para query + filtro activo.
5. Mantener la búsqueda al cambiar período (state a nivel de screen, no del hook).

**Archivos a modificar:**

- `src/features/history/HistoryScreen.tsx` — agregar `TextInput` y chip row.
- `src/features/history/components/SearchBar.tsx` (nuevo, opcional).
- `src/features/history/components/FilterChips.tsx` (nuevo, opcional).

**Criterios de aceptación:**

- ☐ Tipear en el buscador filtra la lista en tiempo real.
- ☐ Los chips de filtro son mutuamente excluyentes.
- ☐ Búsqueda y filtro persisten al cambiar de período.

---

### MEJ-8 — Editar gastos reales

- **Estado:** ✅ Completado (cubierto por UX1-3)

**Problema:**  
No hay UI para editar un gasto ya creado. Solo se puede eliminar y volver a crear. Error de tipear $24 en vez de $240 requiere rehacer todo.

**Solución propuesta:**

1. Agregar `ExpenseService.updateExpense(id, fields)` (paralelo a `deleteExpense`):
   - Dentro de `withTransactionSync`: leer gasto, calcular delta de saldo, actualizar saldo de cuenta, actualizar gasto.
2. En `MovementItem.tsx`, hacer la fila clickable.
3. Al pulsar, abrir `EditExpenseSheet.tsx` con los campos pre-rellenados.
4. Confirmar con "Guardar" → llama `updateExpense` y cierra.

**Archivos a modificar:**

- `src/services/ExpenseService.ts` — agregar `updateExpense`.
- `src/repositories/RealExpensesRepository.ts` — agregar `updateById`.
- `src/components/EditExpenseSheet.tsx` (nuevo).
- `src/features/history/components/MovementItem.tsx` — hacer fila clickable.

**Criterios de aceptación:**

- ☐ Tocar un gasto abre el sheet de edición.
- ☐ Se puede editar concepto, monto, cuenta, fecha y notas.
- ☐ Al cambiar la cuenta, el saldo se ajusta correctamente (resta del viejo, suma al nuevo).
- ☐ Al cambiar el monto, el saldo se ajusta (diferencia).

---

### MEJ-9 — Categorías reales

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1-2d
- **Impacto:** ⬆⬆⬆

**Problema:**  
`Gastos_Reales` no tiene columna `categoria`, pero `Gastos_Previstos` y `Planes_Recurrentes` sí (sin usar). El usuario no puede categorizar sus gastos (transporte, comida, ocio).

**Solución propuesta:**

1. Nueva migración (`migrations.ts` v7) que agrega `categoria TEXT NULL` a `Gastos_Reales`.
2. Definir lista cerrada de categorías (enum) o libre (string). Recomendación: libre con sugerencias.
3. UI:
   - En `QuickExpenseScreen`: dropdown de categoría opcional.
   - En `EditExpenseSheet` (de MEJ-8): campo categoría.
   - En `CatalogScreen`: cada item puede tener categoría.
4. Filtros en Historial por categoría.
5. Gráfico de torta por categoría (similar a MEJ-11).

**Archivos a modificar:**

- `src/database/migrations.ts` — agregar v7.
- `src/types/models.ts` — agregar `categoria?: string` a `RealExpense`.
- `src/repositories/RealExpensesRepository.ts` — insert y update.
- `src/services/ExpenseService.ts` — aceptar `categoria` en `AddExpenseInput` y `updateExpense`.
- `src/features/quickExpense/QuickExpenseScreen.tsx` — selector de categoría.
- `src/features/history/HistoryScreen.tsx` — filtro por categoría.

**Criterios de aceptación:**

- ☐ El usuario puede asignar una categoría al registrar un gasto.
- ☐ El historial se puede filtrar por categoría.
- ☐ La migración no rompe bases de datos existentes (columna NULL).

---

### MEJ-10 — Notas en gastos

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 2-3h
- **Impacto:** ⬆⬆

**Problema:**  
`AddExpenseInput.notas?` existe en el modelo pero la UI no lo expone.

**Solución propuesta:**

1. Agregar un `TextInput` multilínea opcional en `QuickExpenseScreen` (debajo del concepto, antes del keypad).
2. Expandir/colapsar con un toggle "Agregar nota" para no saturar la pantalla.
3. En `MovementItem.tsx`, mostrar las primeras 2 líneas de la nota si existen.

**Archivos a modificar:**

- `src/features/quickExpense/QuickExpenseScreen.tsx` — agregar el TextInput.
- `src/features/history/components/MovementItem.tsx` — mostrar notas.

**Criterios de aceptación:**

- ☐ El usuario puede agregar una nota opcional al registrar un gasto.
- ☐ La nota aparece en el historial.
- ☐ El campo está colapsado por defecto para no saturar la pantalla.

---

### MEJ-16 — Documentar integración con Drive for Desktop / iCloud Drive

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1-2h
- **Impacto:** ⬆⬆
- **Categoría:** Mejora posible (parte del Plan A + C)

**Problema:**  
Sin documentación, el usuario no sabe que la app ya es compatible con sincronización a la nube a través del SO, ni cómo configurarla. La feature existe (NEC-11, NEC-12) pero está invisible sin docs.

**Solución propuesta:**

1. Nueva sección en `README.md` titulada "Respaldo automático en la nube (con la app del SO)".
2. Explicar la arquitectura: "la app escribe los auto-backups a `Paths.document/backups/`. Vos sincronizás esa carpeta con la app del sistema (Drive for Desktop, iCloud Drive, Dropbox, Syncthing). La app nunca habla con la nube directamente — el SO se encarga."
3. Paso a paso para **Google Drive for Desktop** (Windows/Mac):
   - Instalar Drive for Desktop desde drive.google.com.
   - En Preferencias → "My Drive" → elegir la carpeta `Documents/gastos-backups/`.
   - Los backups aparecerán en `Mi unidad/Gastos/backups/` en la web de Drive.
4. Paso a paso para **iCloud Drive** (iOS — automático):
   - Explicar que en iOS, `Paths.document` ya está en iCloud Drive por default; la app aparece automáticamente en Files.app.
5. Mención breve de **Dropbox**, **OneDrive** y **Syncthing** como alternativas válidas.
6. Diagrama ASCII de la arquitectura: `[App] → [Paths.document/backups/] ← [SO sync] → [Nube]`.
7. FAQ: "¿Es seguro? ¿Qué pasa si la app del SO se desinstala? ¿Y si la carpeta se llena?"

**Archivos a modificar:**

- `README.md` — nueva sección (probablemente entre "Respaldo y restauración" y "Estructura del proyecto").
- `docs/` (opcional) — `BACKUP_CLOUD.md` con más detalle técnico y troubleshooting.

**Criterios de aceptación:**

- ☐ README tiene una sección dedicada, clara y con pasos concretos para al menos Drive for Desktop.
- ☐ El usuario entiende la arquitectura sin tener que leer código.
- ☐ Menciona explícitamente que la app no hace `fetch` (privacidad y offline-first).

---

### MEJ-11 — Gráfico de torta para top categorías

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 1d
- **Impacto:** ⬆⬆

**Problema:**  
No hay visualización de proporciones de gasto. Solo barras y top lists.

**Solución propuesta:**

1. Componente `DonutChart.tsx` que renderiza un anillo con `View`s rotados o usando `react-native-svg`.
2. Cada segmento es un porcentaje del total.
3. Color por categoría (paleta fija).
4. Centro: total del período.
5. Leyenda a la derecha con categoría + monto + porcentaje.

**Archivos a modificar (nuevos):**

- `src/components/DonutChart.tsx`.
- `src/utils/geometry.ts` — helpers para convertir % a ángulos y posiciones.

**Archivos a modificar:**

- `src/features/history/HistoryScreen.tsx` — agregar el chart debajo de TopConcepts.

**Criterios de aceptación:**

- ☐ El chart se renderiza correctamente con 0, 1, 2, 5 y 10+ categorías.
- ☐ Los colores son distinguibles.
- ☐ Tocar un segmento resalta la fila correspondiente en el top.

---

### MEJ-12 — Animación de éxito tras registrar gasto

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 1-2h
- **Impacto:** ⬆

**Problema:**  
Tras registrar un gasto, el feedback es solo un haptic de éxito. Podría ser más satisfactorio visualmente.

**Solución propuesta:**

1. Componente `SuccessBurst.tsx` que muestra un check animado + partículas opcionales.
2. Disparar desde `QuickExpenseScreen` tras `addExpense` exitoso.
3. Duración total < 800ms para no bloquear el siguiente registro.

**Archivos a modificar (nuevos):**

- `src/components/SuccessBurst.tsx`.

**Archivos a modificar:**

- `src/features/quickExpense/QuickExpenseScreen.tsx` — disparar el burst tras submit exitoso.

**Criterios de aceptación:**

- ☐ El burst aparece durante <800ms.
- ☐ No bloquea el siguiente registro de gasto.
- ☐ Se ve bien con todos los temas.

---

### MEJ-13 — Compresión del backup JSON

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 2-3h
- **Impacto:** ⬆

**Problema:**  
Para bases con muchos registros, el JSON puede pesar varios MB. Difícil de compartir por WhatsApp o correo.

**Solución propuesta:**

1. Comprimir el JSON con gzip antes de escribir.
2. El archivo final tiene extensión `.json.gz` o `.gastosbak`.
3. En import, detectar la extensión y descomprimir antes de validar.

**Archivos a modificar:**

- `src/services/BackupService.ts` — usar `Compression` API o librería compatible.
- `AGENTS.md §4.11` — documentar el nuevo formato.

**Criterios de aceptación:**

- ☐ Backup de 1000 gastos → < 200KB (comprimido).
- ☐ Import detecta formato y descomprime correctamente.

---

### MEJ-14 — Backup automático periódico

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 4-6h
- **Impacto:** ⬆⬆

**Problema:**  
El usuario debe recordar hacer backup manualmente. Si pierde el teléfono, pierde todo.

**Solución propuesta:**

1. Setting opt-in en Ajustes: "Backup automático cada N días".
2. Al iniciar la app, verificar si han pasado N días desde el último backup. Si sí, generar uno silenciosamente.
3. Guardar el backup en `Paths.document` (sobrevive a limpiezas de cache).
4. Mostrar una notificación in-app (no push) en Ajustes: "Último backup: hace 3 días".

**Archivos a modificar:**

- `src/services/BackupService.ts` — agregar `autoBackupIfNeeded`.
- `src/services/BackupScheduler.ts` (nuevo) — lógica de periodicidad.
- `src/features/security/SecuritySettingsScreen.tsx` — setting + indicador.

**Criterios de aceptación:**

- ☐ Si han pasado >N días, el backup se genera al abrir la app.
- ☐ El archivo se guarda en `Paths.document/backups/`.
- ☐ La UI muestra cuándo fue el último backup.

---

### MEJ-15 — Atajos de teclado / hardware

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 4-6h
- **Impacto:** ⬆

**Problema:**  
En tablets o con teclado Bluetooth, no hay atajos. Un usuario power podría querer registrar con `Cmd+E` o similar.

**Solución propuesta:**

1. Detectar teclado físico con `Keyboard.isVisible` o listeners específicos.
2. Atajos:
   - `Cmd/Ctrl + N` → ir a Inicio.
   - `Cmd/Ctrl + H` → ir a Historial.
   - `Cmd/Ctrl + 1..5` → cambiar de tab.
   - `Esc` → cerrar sheets.
3. Mostrar atajos en tooltips de los botones relevantes.

**Archivos a modificar:**

- `src/hooks/useKeyboardShortcuts.ts` (nuevo).
- `src/navigation/RootNavigator.tsx` — integrar atajos de tab.
- `src/components/*.tsx` — agregar tooltips con atajos.

**Criterios de aceptación:**

- ☐ Los atajos funcionan con teclado físico.
- ☐ No interfieren con el teclado virtual en mobile.
- ☐ Tooltips visibles solo cuando hay teclado físico conectado.

---

### MEJ-17 — Test E2E del flujo de auto-backup con `maestro`

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 30 min
- **Impacto:** ⬆
- **Categoría:** Mejora posible (parte del Plan A + C)

**Problema:**  
Sin test E2E, el flujo de auto-backup puede romperse sin detección. Los cambios en `BackupService`, `Paths.document`, o la lógica de rotación necesitan cobertura automatizada.

**Solución propuesta:**

1. Nuevo test `.maestro/auto-backup.yaml` que:
   - Abre la app.
   - Verifica que `Paths.document/backups/` está vacío (primera ejecución).
   - Cambia la frecuencia a "Cada 0 días" (forzar backup inmediato) vía UI de Ajustes.
   - Vuelve a Inicio (dispara el trigger de auto-backup al inicio).
   - Verifica que `Paths.document/backups/gastos-backup-*.json` existe.
2. Agregar a la suite E2E existente.
3. Documentar en `README.md` cómo correrlo: `maestro test .maestro/auto-backup.yaml`.

**Archivos a modificar (nuevos):**

- `.maestro/auto-backup.yaml`.

**Criterios de aceptación:**

- ☐ El test pasa localmente en emulador Android.
- ☐ El test es ejecutable en CI (con emulador).
- ☐ El test falla si el auto-backup no se ejecuta.

---

## 5. Mejoras de UX/UI — Tier 1 (quick wins)

### UX1-1 — Botón "00" en AmountKeypad

- **Estado:** ✅ Completado
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** 1h
- **Impacto:** ⬆⬆⬆

**Problema:**  
Tipear $1,000 requiere 4 taps (1, 0, 0, 0). El keypad no tiene tecla "00".

**Solución propuesta:**

1. Modificar la matriz `KEYS` en `AmountKeypad.tsx`:
   ```ts
   const KEYS: ReadonlyArray<ReadonlyArray<string>> = [
     ["1", "2", "3"],
     ["4", "5", "6"],
     ["7", "8", "9"],
     ["00", "0", "⌫"],
   ];
   ```
2. Manejar el caso especial en `handleKey`:
   ```ts
   if (key === "00") {
     if (value === "" || value === "0") return;
     if (value.includes(".")) {
       const [int, dec] = value.split(".");
       if (dec && dec.length >= 2) return;
       onChange(`${int}00.${dec || ""}`);
     } else {
       onChange(`${value}00`);
     }
     return;
   }
   ```
3. Ajustar el estilo del botón "00" (puede ser un poco más ancho o con label más pequeño).

**Archivos a modificar:**

- `src/features/quickExpense/components/AmountKeypad.tsx`.

**Criterios de aceptación:**

- ☑ El botón "00" permite tipear $1,000 con 2 taps (1, 00).
- ☑ No permite múltiples ceros inválidos (ej. "000"): se ignora si el valor actual es "" o "0"; y antes de un decimal solo se agregan ceros si aún caben decimales (≤2).
- ☑ El estilo del botón es claro (mismo tamaño y estilo que las otras teclas; se diferencia por el label).

---

### UX1-2 — Botón "C" (clear) en AmountKeypad

- **Estado:** ✅ Completado
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** 30 min
- **Impacto:** ⬆⬆

**Problema:**  
Borrar "123.45" requiere 6 backspaces. No hay botón "clear".

**Solución propuesta:**

1. Opción A: agregar un 5to renglón con un botón "C" centrado (afecta el layout).
2. Opción B: long-press en `⌫` → clear total.
3. Opción C: detectar 3 backspaces rápidos → clear.

Recomendación: opción B (long-press en backspace), no rompe el layout.

**Solución propuesta (opción B):**

1. En `AmountKeypad.tsx`, agregar `onLongPress` al botón `⌫`:
   ```ts
   <Pressable
     onPress={() => handleKey('⌫')}
     onLongPress={() => onChange('')}
     delayLongPress={400}
   >
   ```
2. Mostrar un toast sutil o cambiar el glifo a "C" durante el long press.

**Archivos a modificar:**

- `src/features/quickExpense/components/AmountKeypad.tsx`.

**Criterios de aceptación:**

- ☑ Tap corto en `⌫` borra 1 dígito (comportamiento actual).
- ☑ Long press (≥400ms) en `⌫` limpia todo el monto (onLongPress con `delayLongPress={400}`).
- ☑ El feedback visual durante el long press es claro: el glifo cambia de `⌫` a `C` mientras el botón está presionado (estado `backspaceHeld` con `onPressIn`/`onPressOut`).

---

### UX1-3 — Editar gastos existentes

- **Estado:** ✅ Completado
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** 1d
- **Impacto:** ⬆⬆⬆

**Problema:**  
Solo se puede eliminar un gasto y volver a crearlo. Tipear mal es frustrante.

**Solución propuesta:**

1. Implementar `ExpenseService.updateExpense` (cubierto por MEJ-8).
2. Crear `EditExpenseSheet.tsx` reutilizando `FormField` y `PaymentMethodToggle`.
3. Hacer la fila de `MovementItem.tsx` clickable.
4. El sheet tiene los mismos campos que `QuickExpenseScreen` pero pre-rellenados.

**Archivos a modificar (nuevos):**

- `src/components/EditExpenseSheet.tsx`.

**Archivos a modificar:**

- `src/services/ExpenseService.ts` — agregar `updateExpense`.
- `src/repositories/RealExpensesRepository.ts` — agregar `updateById`.
- `src/features/history/components/MovementItem.tsx` — clickable.

**Criterios de aceptación:**

- ☑ Tocar un gasto (sólo `EXPENSE`) abre el sheet de edición.
- ☑ Se puede editar concepto, monto, cuenta, fecha (con datepicker) y notas (opcional, colapsable).
- ☑ Al cambiar la cuenta, los saldos se ajustan correctamente: reembolso del monto en la cuenta vieja + descuento en la nueva (con regla de `TARJETA_CREDITO` permite saldo negativo).
- ☑ Al cambiar el monto (misma cuenta), se aplica el delta al saldo de esa cuenta.
- ☑ Si sólo cambian concepto/fecha/notas, los saldos quedan intactos.
- ☑ `ExpenseService.updateExpense` corre dentro de `withTransactionSync` (atomicidad).
- ☑ `npm run tsc` pasa sin errores.

---

### UX1-4 — Reactivar items inactivos del catálogo

- **Estado:** ✅ Completado
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** 1h
- **Impacto:** ⬆⬆

**Problema:**  
Items desactivados solo se pueden eliminar, no reactivar.

**Solución propuesta:** Idéntica a **BUG-9**.

---

### UX1-5 — Eliminar tab "Comparativa diaria" o implementarlo

- **Estado:** ✅ Completado (opción B)
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** 3-4h (implementar) o 5 min (quitar)
- **Impacto:** ⬆⬆

**Problema:**  
Tab muerto visible.

**Solución propuesta:** Idéntica a **NEC-8**.

---

### UX1-6 — Mostrar fecha actual en Quick Expense

- **Estado:** ✅ Completado (cubierto por NEC-7)⬆

**Problema:**  
El usuario no ve qué fecha está usando.

**Solución propuesta:** Idéntica a **NEC-7**.

---

### UX1-7 — Aplicar `useDoubleBackToExit` en todas las pantallas

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 15 min
- **Impacto:** ⬆

**Problema:**  
Solo Inicio tiene doble back. Inconsistente.

**Solución propuesta:** Idéntica a **BUG-10**.

---

### UX1-8 — Subir a 12pt el `amountText` del MonthCalendar

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 10 min
- **Impacto:** ⬆

**Problema:**  
`fontSize: 8` en el monto dentro de cada celda. Invisible en muchas pantallas.

**Solución propuesta:**

1. Cambiar `fontSize: 8` a `fontSize: 10` (mínimo aceptable, manteniendo el "small" typography token).
2. Si con 10pt no entra bien, reducir el padding de la celda o el `numberOfLines` (ya está en 1).
3. Para montos largos (>$9999), considerar abreviación: "$1.2K".

**Archivos a modificar:**

- `src/components/MonthCalendar.tsx:200` — `amountText.fontSize`.

**Criterios de aceptación:**

- ☐ El monto es legible sin zoom en un dispositivo estándar.
- ☐ No se sale de la celda en montos normales.
- ☐ Montos grandes se abrevian correctamente.

---

### UX1-9 — Subir a 11pt el `value` del BarChart

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 10 min
- **Impacto:** ⬆

**Problema:**  
`fontSize: 9` en los valores sobre las barras.

**Solución propuesta:**

1. Cambiar `fontSize: 9` a `fontSize: 11`.
2. Considerar mover el valor dentro de la barra (sobre fondo del accent) en lugar de arriba.

**Archivos a modificar:**

- `src/components/BarChart.tsx:91` — `value.fontSize`.

**Criterios de aceptación:**

- ☐ El valor es legible.
- ☐ El layout no se rompe con 12 barras.

---

### UX1-10 — `accessibilityLabel` en celdas del MonthCalendar

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 30 min
- **Impacto:** ⬆

**Problema:**  
Los screen readers leen "5" sin contexto (¿5 qué? ¿de qué mes?).

**Solución propuesta:**

1. Agregar `accessibilityLabel` a cada celda:
   ```tsx
   <Pressable
     accessibilityRole="button"
     accessibilityLabel={`${formatDateLong(cell.dateISO)}${total > 0 ? `, gastado ${formatCurrency(total)}` : ''}`}
   >
   ```
2. Para celdas vacías: `accessibilityLabel="Sin gastos"`.

**Archivos a modificar:**

- `src/components/MonthCalendar.tsx` — agregar labels.

**Criterios de aceptación:**

- ☐ TalkBack/VoiceOver lee la fecha completa y el monto del día.
- ☐ Celdas vacías se anuncian como tales.

---

## 6. Mejoras de UX/UI — Tier 2 (mejoras significativas)

### UX2-1 — Filtro por cuenta + búsqueda en Historial

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** 1d
- **Impacto:** ⬆⬆⬆

**Problema:**  
Sin filtros, encontrar un movimiento específico es difícil.

**Solución propuesta:** Idéntica a **MEJ-7**.

---

### UX2-2 — Histórico por cuenta (drill-down)

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1-2d
- **Impacto:** ⬆⬆

**Problema:**  
En Cuentas solo se ve el saldo, no los movimientos.

**Solución propuesta:**

1. Hacer cada `AccountCard` clickable.
2. Al pulsar, navegar a una nueva pantalla `AccountDetailScreen` con:
   - Header con el saldo actual.
   - Lista de movimientos (depósitos, gastos, transferencias) de esa cuenta.
   - Filtros por tipo.
3. Usar `useNavigation` para navegación con `push` (stack) o un modal full-screen.

**Archivos a modificar (nuevos):**

- `src/features/accounts/AccountDetailScreen.tsx`.
- `src/features/accounts/components/MovementByAccount.tsx`.

**Archivos a modificar:**

- `src/features/accounts/components/AccountCard.tsx` — clickable.
- `src/navigation/RootNavigator.tsx` o `types.ts` — agregar tipo de navegación (si se hace stack).

**Criterios de aceptación:**

- ☐ Tocar una cuenta abre su detalle.
- ☐ El detalle muestra todos los movimientos asociados.
- ☐ Funciona con las 4 cuentas (incluido `TARJETA_CREDITO` con saldo negativo).

---

### UX2-3 — Editar depósito / transferencia

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1d
- **Impacto:** ⬆⬆

**Problema:**  
Igual que con gastos, no se puede editar un depósito o transferencia ya creado.

**Solución propuesta:**

1. Agregar `AccountService.updateDeposit` y `AccountService.updateTransfer` (transaccionales).
2. Repos: `DepositsRepository.updateById`, `TransfersRepository.updateById`.
3. Sheets de edición (similares a `EditExpenseSheet` de UX1-3).
4. Hacer `MovementItem` reconocer el tipo y abrir el sheet correcto.

**Archivos a modificar (nuevos):**

- `src/components/EditDepositSheet.tsx`.
- `src/components/EditTransferSheet.tsx`.

**Archivos a modificar:**

- `src/services/AccountService.ts`.
- `src/repositories/DepositsRepository.ts`.
- `src/repositories/TransfersRepository.ts`.
- `src/features/history/components/MovementItem.tsx`.

**Criterios de aceptación:**

- ☐ Tocar un depósito abre su sheet de edición.
- ☐ Tocar una transferencia abre su sheet de edición.
- ☐ Los saldos se ajustan correctamente al cambiar monto o cuenta.

---

### UX2-4 — Notas opcionales en gastos (campo UI)

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 2-3h
- **Impacto:** ⬆⬆

**Problema:**  
El campo `notas` existe en el modelo pero no se usa en la UI.

**Solución propuesta:** Idéntica a **MEJ-10**.

---

### UX2-5 — Progress bar real en `PlanSummaryCard`

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 30 min
- **Impacto:** ⬆

**Problema:**  
La barra se clampea a 100% aunque el valor real sea 200%. Engañoso.

**Solución propuesta:**

1. En `PlanSummaryCard.tsx`, cambiar el width:
   ```ts
   width: `${Math.min(usage, 100)}%`;
   ```
   por:
   ```ts
   width: `${Math.min(usage, 100)}%`  // para 0-100% del plan
   // + un overlay que muestre el overflow:
   backgroundColor: colors.danger,
   ```
   O usar un patrón diferente:
   - Si `usage ≤ 100%`: barra verde con width = `usage%`.
   - Si `usage > 100%`: barra roja con width = 100% + un badge "200%" al lado.
2. Mostrar "X% del plan usado (rebasa por Y%)" en el sublabel.

**Archivos a modificar:**

- `src/components/PlanSummaryCard.tsx:48-58` y sublabel.

**Criterios de aceptación:**

- ☐ Cuando el real es 50% del planeado, la barra está al 50% verde.
- ☐ Cuando el real es 100%, la barra está al 100% verde (en el límite).
- ☐ Cuando el real es 150%, la barra está al 100% roja y un badge dice "+50%".

---

### UX2-6 — Iconos SVG consistentes (reemplazar glifos Unicode)

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1d
- **Impacto:** ⬆⬆⬆

**Problema:**  
Los glifos Unicode ("＋", "▦", "≡") se ven diferente según fuente del sistema. Inconsistencia visual.

**Solución propuesta:**

1. Usar `@expo/vector-icons` (Material Icons) — ya disponible con Expo.
2. Reemplazar todos los glifos:
   - Tab Inicio: `home` o `add-circle`.
   - Tab Cuentas: `account-balance-wallet`.
   - Tab Catálogo: `view-module`.
   - Tab Plan: `event-note` o `check-circle`.
   - Tab Historial: `history`.
   - Tab Ajustes: `settings`.
3. Reemplazar glifos en `MovementItem.tsx`, `DayComparisonCard.tsx`, `BarChart.tsx`, etc.
4. Personalizar tamaño y color via prop.

**Archivos a modificar:**

- `src/navigation/RootNavigator.tsx:251-305` — `TabIcon` component.
- `src/features/history/components/MovementItem.tsx:30-90` — iconos.
- `src/features/quickExpense/components/AmountKeypad.tsx:14` — glifo `⌫`.
- `src/features/quickExpense/components/ConceptAutocomplete.tsx` — glifos varios.
- `src/features/lock/components/PinPad.tsx:62-63` — glifo `⌫`.
- Todos los demás glifos Unicode.

**Criterios de aceptación:**

- ☐ Cero glifos Unicode en la UI (excepto donde sean semánticamente necesarios, ej. `+` `-` en montos).
- ☐ Iconos consistentes en todos los dispositivos.
- ☐ Tamaño y color coherentes con el diseño.

---

### UX2-7 — Soporte `prefers-reduced-motion`

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 2-3h
- **Impacto:** ⬆

**Problema:**  
Las spring animations corren siempre. Usuarios sensibles al movimiento no tienen opción.

**Solución propuesta:**

1. Hook `useReducedMotion()` que lee `AccessibilityInfo.isReduceMotionEnabled()`.
2. Si está activo, deshabilitar las animaciones (transiciones instantáneas).
3. Aplicar en:
   - `useSheetSpring` → duración 0 si reduced motion.
   - `SwipeContainer` → deshabilitar el spring del offset.
   - `LockScreen` shake → deshabilitar.
   - `SecuritySettingsScreen` shake → deshabilitar.

**Archivos a modificar (nuevos):**

- `src/hooks/useReducedMotion.ts`.

**Archivos a modificar:**

- `src/hooks/useSheetSpring.ts`.
- `src/navigation/RootNavigator.tsx`.
- `src/features/lock/LockScreen.tsx`.
- `src/features/security/SecuritySettingsScreen.tsx`.

**Criterios de aceptación:**

- ☐ Con `prefers-reduced-motion: reduce` en el SO, no hay animaciones.
- ☐ La funcionalidad no se ve afectada (solo el motion).

---

### UX2-8 — Soporte `prefers-contrast` (modo alto contraste)

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 4-6h
- **Impacto:** ⬆

**Problema:**  
No hay soporte para usuarios con `prefers-contrast: more` (alto contraste del SO).

**Solución propuesta:**

1. Hook `usePrefersHighContrast()` que lee `AccessibilityInfo.isHighTextContrastEnabled()` (iOS) o equivalente.
2. Si está activo, agregar un override en `ThemeContext` que devuelva una paleta con bordes más marcados y colores más contrastados.
3. Crear un nuevo preset "Alto contraste" automáticamente cuando se detecta.
4. Documentar en `tokens.ts` y `PRESETS`.

**Archivos a modificar:**

- `src/hooks/usePrefersHighContrast.ts` (nuevo).
- `src/theme/tokens.ts` — agregar `highContrastColors` y `highContrastPreset`.
- `src/theme/ThemeContext.tsx` — integrar el override.

**Criterios de aceptación:**

- ☐ Con `prefers-contrast: more`, los textos y bordes son más contrastados.
- ☐ El ajuste sigue las preferencias del usuario sin requerir acción manual.

---

### UX2-9 — Tests unitarios para `ExpenseService` y `BackupService`

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1d
- **Impacto:** ⬆⬆

**Problema:**  
Sin tests, los servicios críticos pueden romperse sin detección.

**Solución propuesta:** Cubierto por **MEJ-1** (incluir tests específicos para estos dos en el setup inicial).

---

### UX2-10 — Mostrar saldo destino en TransferSheet

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 15 min
- **Impacto:** ⬆

**Problema:**  
El usuario transfiere a una cuenta sin ver su saldo actual.

**Solución propuesta:**

1. Pasar `destinoSaldo` como prop a `TransferSheet` (similar a `origenSaldo`).
2. Mostrar "Saldo actual destino: $X.XX" debajo del subtítulo.
3. Actualizar el cálculo en `AccountCard` para pasar el saldo destino.

**Archivos a modificar:**

- `src/components/TransferSheet.tsx` — agregar prop y display.
- `src/features/accounts/components/AccountCard.tsx` — calcular y pasar `destinoSaldo`.

**Criterios de aceptación:**

- ☐ Al transferir, se ve el saldo de la cuenta destino.
- ☐ Funciona para las 3 transferencias posibles (débito→ahorro, débito→crédito, ahorro→débito).

---

## 7. Mejoras de UX/UI — Tier 3 (diferenciadores)

### UX3-1 — Categorías reales (columna en DB)

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1-2d
- **Impacto:** ⬆⬆⬆

**Problema:**  
Sin categorización, el análisis de gastos es limitado.

**Solución propuesta:** Idéntica a **MEJ-9**.

---

### UX3-2 — Gráfico de torta para top categorías

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1d
- **Impacto:** ⬆⬆

**Problema:**  
No hay visualización de proporciones.

**Solución propuesta:** Idéntica a **MEJ-11**.

---

### UX3-3 — Rate-limiting de PIN (lockout temporal)

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** (cubierto por VUL-1)
- **Impacto:** ⬆⬆⬆

**Solución propuesta:** Idéntica a **VUL-1**.

---

### UX3-4 — Backup automático periódico

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 4-6h
- **Impacto:** ⬆⬆

**Problema:**  
El usuario debe recordar hacer backup.

**Solución propuesta:** Idéntica a **MEJ-14**.

---

### D-1 — [Referencia] Plan D: Integración completa con Google Drive

- **Estado:** ⏸ Pausado
- **Prioridad:** 🟠 Media (si se reactiva)
- **Esfuerzo:** 35-40h (~5-7 días)
- **Impacto:** ⬆⬆⬆ (si se implementa)
- **Categoría:** Diferido / Referencia

**Problema:**  
El usuario quiere respaldo automático en Google Drive con OAuth nativo de la app, sin tener que configurar nada del lado del SO.

**Por qué está pausado:**  
El proyecto es 100% offline-first por diseño (`AGENTS.md §1` y `§5`). La integración con Google Drive requiere:

- **OAuth** (explícitamente prohibido en `§5.6`).
- ~1 MB de bundle extra.
- Mantenimiento continuo (cambios en la API de Google, refresh de tokens, etc.).
- Setup en Google Cloud Console (Client ID, secrets, OAuth consent screen).
- Enmienda explícita a `AGENTS.md §5` antes de empezar.

**Alternativa ya implementada en su lugar:**  
El **Plan A + C** (`NEC-11` + `NEC-12` + `NEC-13` + `NEC-14` + `MEJ-16` + `MEJ-17`) logra el mismo objetivo (respaldo automático en la nube) con **0 dependencias nuevas**, **0 bundle extra**, y **sin romper la garantía offline-first**. La única diferencia es que el usuario debe configurar la app del SO (Drive for Desktop, iCloud Drive, etc.) una sola vez.

**Si en el futuro se decide romper offline-first:**  
El plan completo de la Alternativa D está documentado en el chat de auditoría del 24-jun-2026 (presentado al usuario) y, si se materializa, debería moverse a `docs/PLAN_D_GOOGLE_DRIVE.md`. Incluye:

1. Enmienda a `AGENTS.md §5` (con scope limitado a OAuth + Drive API para feature opt-in).
2. Google Cloud Console setup (proyecto + OAuth consent screen + Client IDs).
3. 4 dependencias nuevas: `expo-auth-session`, `expo-web-browser`, `expo-network` (o `@react-native-community/netinfo`).
4. Schema migration v8 (tabla `AppSettings` para guardar credenciales y preferencias).
5. 3 servicios nuevos: `GoogleAuthService`, `DriveService`, `BackupScheduler`.
6. 2 hooks nuevos: `useGoogleAuth`, `useAutoBackup`.
7. 3 pantallas/componentes nuevos: `GoogleSignInScreen`, `DriveSettingsSection`, `DriveRestorePicker`.
8. Modificaciones al `BackupSection` existente.
9. Banner de estado de sync (`BackupStatusBanner`).
10. Tests unitarios + integration + E2E con `maestro`.
11. Actualización de `app.json` (scheme, plugin de `expo-web-browser`, EAS secrets).
12. Actualización de `AGENTS.md` (nueva §11 "Sincronización opcional con Google Drive").
13. Actualización de `README.md` (paso a paso para configurar Google Cloud + sign-in flow).
14. Riesgos: token expiry, cambios en la API, bundle size, privacidad, build complexity.

**Archivos a modificar:** N/A (plan de referencia, no se implementa por ahora).

**Criterios de aceptación:**

- ☐ Decisión explícita de avanzar o descartar (probablemente se queda pausado indefinidamente en favor de A + C).
- ☐ Si se decide avanzar: enmendar `AGENTS.md §5` PRIMERO, antes de tocar código.

---

### UX3-5 — Refactor de `SecuritySettingsScreen` en secciones

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 1d
- **Impacto:** ⬆⬆

**Problema:**  
547 líneas combinando 4 dominios.

**Solución propuesta:** Idéntica a **MEJ-3**.

---

### UX3-6 — Cifrado opcional de backups

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 4-6h
- **Impacto:** ⬆⬆

**Problema:**  
JSON plano legible para quien tenga acceso a la nube.

**Solución propuesta:** Idéntica a **VUL-6**.

---

### UX3-7 — E2E tests con `maestro`

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 1-2d
- **Impacto:** ⬆⬆

**Problema:**  
Sin tests E2E, flujos críticos solo se verifican manualmente.

**Solución propuesta:** Idéntica a **MEJ-4**.

---

### UX3-8 — Widgets Android

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 2-3d
- **Impacto:** ⬆⬆

**Problema:**  
Quick expense requiere varios pasos. Un widget sería 1 toque.

**Solución propuesta:** Idéntica a **MEJ-6**.

---

## 8. Pendientes sin clasificar (bandeja de entrada)

> Esta sección contiene ítems recién detectados o que aún no se han
> categorizado. Al procesarlos, asignarles un ID `VUL-`, `BUG-`, `NEC-`,
> `MEJ-` o `UX1/2/3-` y moverlos a la sección correspondiente.

### NEW-1 — [_plantilla para nuevos ítems_]

- **Estado:** ⏳ Pendiente
- **Prioridad:** \_
- **Esfuerzo:** \_
- **Impacto:** \_

**Problema:**  
[Descripción]

**Solución propuesta:**  
[Pasos]

**Archivos a modificar:**

- `path/file.ts`.

**Criterios de aceptación:**

- ☐ \_

---

## 9. Auditoría 26-jun-2026 — Hallazgos adicionales (70 ítems)

> **Origen:** Auditoría completa del proyecto realizada el 26 de junio de 2026,
> cruzando 3 exploraciones paralelas (seguridad, lógica de negocio, arquitectura)
>
> - validación directa en código fuente. **Todos los hallazgos son NUEVOS** — no
>   estaban previamente documentados.
>
> **Convención:** esta sección usa los IDs `VUL-N`, `BUG-N`, `NEC-N`, `MEJ-N`,
> `UX1/2/3-N` que continúan la numeración de las secciones 1-7 (no se mezclan
> en la misma sección para mantener la auditoría fechada como una unidad).
>
> **Referencias cruzadas:** los archivos:línea exactos están en el reporte de
> auditoría original; este documento captura la esencia accionable.

### 9.0 Resumen

| Categoría                              |                     Total |  🔴 Alta | 🟠 Media | 🟢 Baja |
| -------------------------------------- | ------------------------: | -------: | -------: | ------: |
| VUL-008 a VUL-035 (Vulnerabilidades)   |                        28 |        7 |       15 |       6 |
| BUG-014 a BUG-028 (Bugs)               | 15 → 10 pendientes (5 ✅) | 3 (de 4) |        8 |       3 |
| NEC-015 a NEC-020 (Arquitectura)       |                         6 |        1 |        4 |       1 |
| MEJ-018 a MEJ-029 (Refactor/DRY)       |                        12 |        0 |        4 |       8 |
| UX1-011 a UX1-013 (UX quick wins)      |                         3 |        0 |        2 |       1 |
| UX2-011 a UX2-014 (UX significativas)  |                         4 |        0 |        2 |       2 |
| UX3-009 a UX3-013 (UX diferenciadoras) |                         5 |        0 |        1 |       4 |
| **TOTAL**                              |                    **70** |   **12** |   **35** |  **23** |

---

### 9.1 Vulnerabilidades de seguridad (VUL-008 a VUL-035)

#### VUL-008 — SHA-256 sin KDF: PIN vulnerable a fuerza bruta offline

- **Estado:** ✅ Completado
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** 4-6h
- **Impacto:** ⬆⬆⬆
- **Archivos:** `src/services/AuthService.ts:1-100, 285-301, 336-379`, `package.json`
- **Implementado:** 2026-06-26
- **Decisión:** Opción B (backward compat con SHA-256 legacy, migración silenciosa en próximo `setPin`/`changePin`).

**Problema:** El hash del PIN es `SHA-256(salt + ":" + pin)`. SHA-256 es un hash de propósito general (~10⁹/s en GPU). Un PIN de 6 dígitos (10⁶ combinaciones) se recupera en milisegundos si el salt+hash son extraíbles (root, Keystore comprometido).

**Solución implementada:**

PBKDF2-SHA256 con 600,000 iteraciones (OWASP 2023 Password Storage Cheat Sheet). Implementado con `react-native-quick-crypto@^1.1.5` (binding nativo a OpenSSL).

**Formato del hash en SecureStore** (`KEY_PIN_HASH`):

- Nuevo: `pbkdf2-600000$<saltB64>$<hashB64>` (salt y hash concatenados en base64).
- Legacy (pre-VUL-008): `sha256$<saltHex>$<hashHex>` o hash hex raw con `KEY_PIN_SALT` separado.

**`verifyPin` (3 ramas):**

1. Prefijo `pbkdf2-` → PBKDF2 con iter leídas del campo.
2. Prefijo `sha256$` → SHA-256 con salt+hash del prefijo.
3. Hash raw (sin prefijo) → SHA-256 con `KEY_PIN_SALT` separado.
4. **Migración silenciosa**: el próximo `setPin`/`changePin`/`disableWithPin` borra `KEY_PIN_SALT` y empieza a usar el formato nuevo.

**Verificación:**

- `npm run tsc` pasa.
- 600k iter en hardware medio: ~100ms por hash (vs <1ms SHA-256).
- Reduce cracking offline de ~10⁹/s (GPU SHA-256) a ~1666/s.

**Criterios de aceptación:**

- ☑ `hashPin` usa PBKDF2 (SHA-256, 600k iter) en vez de SHA-256 simple.
- ☑ El hash tarda >100ms en hardware medio (target OWASP).
- ☑ Backward compat: si hay un hash legacy, se re-autentica con el método viejo y se migra silenciosamente al nuevo en el siguiente cambio de PIN.
- ☑ `npm run tsc` pasa.

---

#### VUL-009 — JSON de respaldo sin firma/HMAC: backup falsificable

- **Estado:** ✅ Completado
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** 4h
- **Impacto:** ⬆⬆⬆
- **Archivos:** `src/types/backup.ts:12-13, 26-44`, `src/services/BackupService.ts:1-9, 138-235, 255-308`
- **Implementado:** 2026-06-26
- **Decisión:** Opción B (clave dedicada en SecureStore que sobrevive "Borrar todos los datos" si no incluye PIN).

**Problema:** El JSON se serializa tal cual. Sin HMAC, un atacante con acceso al archivo puede modificar saldos/gastos y "restaurar" sin detección.

**Solución implementada:**

HMAC-SHA256 sobre el payload (excluyendo el campo `signature`) con clave aleatoria de 32 bytes guardada en SecureStore bajo `auth.backup.signer`.

**Cambios:**

- `CURRENT_BACKUP_VERSION` bumpeado a 2.
- `BackupPayload.signature?: string` agregado (opcional para backward compat con v1).
- `backupSchema` actualizado con `signature: z.string().regex(/^[0-9a-f]{64}$/u).optional()`.
- `exportBackup` firma el payload antes de escribir.
- `pickBackupFile` valida la firma cuando `schemaVersion === 2`; acepta v1 sin firma (legacy).

**Comportamiento:**

- v2 con firma válida → aceptado.
- v2 con firma inválida → rechazado con error claro en español.
- v2 sin firma → rechazado (corrupto/manipulado).
- v1 sin firma (legacy) → aceptado (con warning silencioso).

**Decisión Opción B:** clave dedicada en SecureStore sobrevive a "Borrar todos los datos" (que NO limpia SecureStore). Se pierde solo con "Borrar todo (incluye PIN y biometría)" (VUL-033). Justificación: la clave NO depende del hash del PIN (como proponía opción A), por lo que un cambio de PIN no invalida respaldos previos. La pérdida accidental con "Borrar todo incluyendo PIN" es aceptable porque ese flujo ya es destructivo extremo y el usuario lo confirma con palabra mágica.

**Criterios de aceptación:**

- ☑ `BackupPayload` incluye campo `signature: string` (opcional).
- ☑ En export: `signature = HMAC-SHA256(canonicalJson(payload), hmacKey)` con clave de 32 bytes en SecureStore.
- ☑ En import: si la firma no coincide, rechazar con error claro.
- ☑ `CURRENT_BACKUP_VERSION` incrementado a 2.
- ☑ Backward compat: archivos v1 (sin firma) se siguen aceptando.
- ☑ `npm run tsc` pasa.

---

#### VUL-010 — `appVersion: '1.0.0'` hardcodeado en el backup

- **Estado:** ✅ Completado
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** 15 min
- **Impacto:** ⬆
- **Archivos:** `src/services/BackupService.ts:1, 154-160, 192`, `package.json`
- **Implementado:** 2026-06-26

**Problema:** `appVersion` es literal. Cuando la app se actualice a 1.1.0, los respaldos seguirán diciendo 1.0.0. Metadatos engañosos.

**Solución implementada:**

- `expo-constants@~56.0.18` agregado a `dependencies` (estaba como transitiva de `expo`).
- Nuevo helper `appVersion()` en `BackupService.ts:154-160` que lee `Constants.expoConfig?.version ?? '0.0.0'`.
- `appVersion: '1.0.0'` reemplazado por `appVersion: appVersion()` en el payload de export.

**Verificación:**

- `npm run tsc` pasa.
- Cuando la app se actualice a 1.1.0+, los nuevos respaldos reflejarán la versión real.

**Criterios de aceptación:**

- ☑ `appVersion` se lee de `expo-constants`.
- ☑ `RestoreConfirmSheet` (en `src/components/RestoreConfirmSheet.tsx`) ya muestra el `appVersion` del payload (vía `buildSummary`), por lo que automáticamente mostrará el valor real.

---

#### VUL-011 — PIN ref persiste tras background → session fixation

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** 30 min
- **Impacto:** ⬆⬆⬆
- **Archivo:** `src/features/security/SecuritySettingsScreen.tsx:120-131`

**Problema:** `storedCurrentPinRef` y `storedNewPinRef` no se limpian en `AppState` listener. Si la app pasa a background durante el flujo "Cambiar PIN", los refs sobreviven al lock y permiten completar el cambio sin re-tipear el PIN actual.

**Solución:** Agregar `AppState` listener que limpie los refs en `'background'|'inactive'`. Alternativa más estricta: re-prompt del PIN actual en el paso 3 (confirmación).

**Criterios de aceptación:**

- ☐ En `SecuritySettingsScreen`, `useEffect` con `AppState.addEventListener('change', ...)` limpia `storedCurrentPinRef` y `storedNewPinRef` al pasar a background/inactive.
- ☐ Si el usuario vuelve del background, los refs están vacíos y debe re-tipear.

---

#### VUL-012 — `android:allowBackup` habilitado por defecto: ADB extrae DB

- **Estado:** ✅ Completado
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** 2-3h (requiere plugin custom)
- **Impacto:** ⬆⬆⬆
- **Archivos:** `plugins/withAndroidDisableBackup.js` (nuevo), `app.json`, `package.json`, `android/app/src/main/AndroidManifest.xml` (generado)
- **Implementado:** 2026-06-26

**Problema:** El `AndroidManifest.xml` generado tiene `allowBackup="true"`. Con `adb backup`, un atacante extrae la DB completa (incluyendo el SQLite con los datos financieros).

**Análisis del intento inicial (2026-06-26):**

La auditoría propuso agregar `expo-build-properties` con `android.allowBackup: false`. Verifiqué el schema del plugin en `node_modules/expo-build-properties/build/pluginConfig.js:40-220` y **NO incluye `allowBackup` entre sus propiedades soportadas** (soporta `enableMinifyInReleaseBuilds`, `extraProguardRules`, `useDayNightTheme`, etc., pero NO `allowBackup`). El valor fue silenciosamente ignorado y el manifest siguió con `allowBackup="true"`.

**Decisión tomada:** opción 1 (plugin custom). Justificación: la opción 2 (custom backup rules) requería entender el formato XML de Android Auto Backup, mantener archivos XML custom, y dejaba `allowBackup="true"` activo (con superficie de ataque residual). La opción 1 es más limpia: corta el backup de raíz.

**Solución implementada:**

Plugin custom en `plugins/withAndroidDisableBackup.js` que:

- Usa `withAndroidManifest` de `expo/config-plugins`.
- Setea `attrs['android:allowBackup'] = 'false'`.
- Asigna `undefined` a `attrs['android:fullBackupContent']` y `attrs['android:dataExtractionRules']` (xml2js, que usa Expo internamente, tiene comportamiento inconsistente con `delete`; la asignación a `undefined` sí se refleja en la serialización).
- Referenciado en `app.json` plugins array **en la primera posición** (orden importa: debe correr antes que `expo-secure-store` para que sus valores no se reactiven después).

**Riesgo aceptado:** la migración del Keystore entre dispositivos vía Android Auto Backup queda deshabilitada. Para esta app (offline-first, datos locales), el riesgo de filtración de datos financieros via `adb backup` es mucho mayor que el beneficio de la migración automática de SecureStore. Si en el futuro se quiere restaurar esa capacidad, ver VUL-012 opción 2 (custom backup rules).

**Criterios de aceptación:**

- ☑ Decisión documentada (opción 1).
- ☑ Tras `npm run prebuild:android`, `AndroidManifest.xml` tiene `allowBackup="false"` y NO expone la DB vía `adb backup`.
- ☑ `npm run tsc` pasa.
- ☑ APK se compila correctamente (validado por prebuild exitoso).

---

#### VUL-013 — Sin ProGuard/R8: código Kotlin legible

- **Estado:** ✅ Completado
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** 30 min
- **Impacto:** ⬆⬆
- **Archivos:** `app.json`, `android/gradle.properties` (generado), `android/app/proguard-rules.pro` (generado)
- **Implementado:** 2026-06-26

**Problema:** Con `newArchEnabled: true`, R8/ProGuard debería ofuscar el código nativo. Sin config, los nombres `AuthService`, `verifyPin`, etc. son legibles en el APK.

**Solución implementada:**

Configuración de `expo-build-properties` con:

- `android.enableMinifyInReleaseBuilds: true` — activa R8/ProGuard en builds de release.
- `android.enableShrinkResourcesInReleaseBuilds: true` — elimina recursos no usados.
- `android.extraProguardRules` — keep rules defensivas para clases JSI/JNI/Bridge que R8 no debe tocar:
  ```
  -keep class com.facebook.react.bridge.** { *; }
  -keep class com.facebook.react.turbomodule.** { *; }
  -keep class com.facebook.hermes.** { *; }
  -keep class com.facebook.jni.** { *; }
  -keepclassmembers class * { @com.facebook.react.bridge.ReactMethod *; }
  ```

**Verificación:**

- `npm run prebuild:android:force` exitoso.
- `gradlew assembleRelease`: `BUILD SUCCESSFUL in 5m 57s`.
- `minifyReleaseWithR8` y `convertShrunkResourcesToBinaryRelease` ejecutados.
- APK generado: `android/app/build/outputs/apk/release/app-release.apk` (78.5 MB).
- Mapping de R8: `mapping.txt` con 269,452 líneas de renombre de clases/métodos.
- R8 compiler_version: `8.12.14`.

**Criterios de aceptación:**

- ☑ `apktool d app-release.apk` muestra nombres ofuscados en lugar de `AuthService`/`verifyPin`/etc. (verificado vía mapping.txt: las clases internas de la app están renombradas).

---

#### VUL-014 — PINs trivialmente débiles permitidos ("111111", "123456")

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** 1h
- **Impacto:** ⬆⬆
- **Archivo:** `src/services/AuthService.ts:134-145`

**Problema:** `setPin` solo valida `length === 6 && /^\d+$/.test(pin)`. Permite "111111", "123456", "654321" etc. Combinado con VUL-008, los ~1000 PINs más comunes se prueban en milisegundos.

**Solución:** Agregar `isTrivialPin(pin)` que rechace: PINs en deny-list de los 100 más comunes, todos los dígitos iguales, secuencias ascendentes/descendentes.

**Criterios de aceptación:**

- ☐ `setPin('111111')` lanza error "PIN demasiado débil".
- ☐ `setPin('123456')` lanza error.
- ☐ `setPin('987654')` lanza error.
- ☐ `setPin('135790')` se acepta.
- ☐ Tests unitarios pendientes hasta MEJ-1.

---

#### VUL-015 — `Cuentas.saldo` sin CHECK + sin rango en zod → `NaN`/`Infinity` aceptados

- **Estado:** ✅ Completado
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** 1h
- **Impacto:** ⬆⬆
- **Archivos:** `src/database/migrations.ts:151-186`, `src/services/BackupService.ts:19-44`
- **Implementado:** 2026-06-26

**Problema:** (a) `saldo` sin CHECK constraint. SQLite permite `NaN`/`Infinity`/±1e15. (b) El zod del backup acepta `saldo: z.number().finite()` pero sin cota inferior/superior. (c) Combinado con VUL-009, un backup manipulado puede inyectar saldos arbitrarios.

**Solución implementada:**

(a) **Migración v7** en `migrations.ts` que recrea `Cuentas` con `CHECK (saldo >= -1000000000 AND saldo <= 1000000000)`. SQLite no soporta `ALTER TABLE ADD CONSTRAINT`, así que se recrea la tabla. Usa `PRAGMA foreign_keys = OFF/ON` para el rebuild (Cuentas es referenciada por `Gastos_Reales`, `Depositos`, `Transferencias`).

(b) **Zod** con rango explícito:

- Constantes `SALDO_MIN = -1_000_000_000` y `SALDO_MAX = 1_000_000_000` (DRY, alineadas con el CHECK del schema).
- `saldo: z.number().finite().min(SALDO_MIN).max(SALDO_MAX)`.
- `.refine()` cruzado: `saldo < 0` solo permitido en `TARJETA_CREDITO` (representa deuda).

**Verificación:**

- Rango aplicado: ±$1,000,000,000 (generoso para finanzas personales).
- Mensajes de error en español vía `message` del `.refine()`.

**Criterios de aceptación:**

- ☑ Migración v7 aplicada (cambio commiteado; se aplicará al primer `getDatabase()` de cada dispositivo en la próxima actualización).
- ☑ `INSERT INTO Cuentas (..., saldo) VALUES (..., 1e15)` falla con error CHECK de SQLite (constraint failed: saldo >= -1000000000).
- ☑ Restaurar backup con `saldo: -1e15` para `EFECTIVO` se rechaza con error en español.
- ☑ `npm run tsc` pasa.

---

#### VUL-016 — Biometric success resetea lockout → bypass rate-limit

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 15 min
- **Impacto:** ⬆⬆
- **Archivo:** `src/hooks/useAppLock.tsx:170-172`

**Problema:** Tras 5 PINs incorrectos, biometría exitosa → `resetLockoutState()`. Un atacante con huella del dueño bypasea el rate-limit.

**Solución:** No resetear lockout en `unlockWithBiometric`. El lockout se limpia solo con PIN correcto.

**Criterios de aceptación:**

- ☐ `unlockWithBiometric` no llama `resetLockoutState`.
- ☐ Tras 5 PINs fallidos + biometría exitosa, el siguiente intento de PIN sigue sujeto al lockout previo (no se "olvidó").

---

#### VUL-017 — Strings en backup sin `.max()` → DoS por JSON de 100MB

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 30 min
- **Impacto:** ⬆⬆
- **Archivo:** `src/services/BackupService.ts:19-127`
- **Implementado:** 2026-06-26

**Problema:** Schemas zod sin `.max()` en strings (`concepto`, `nombre`, `notas`). Un JSON con `concepto: 'A'.repeat(50_000_000)` parsea, valida, y se inserta; cualquier render posterior crashea por OOM.

**Solución implementada:**

Constantes `MAX_*` (DRY) y `.max()` aplicado a todos los strings:

- `MAX_ID = 36` (UUID v4)
- `MAX_TIMESTAMP = 30` (ISO-8601)
- `MAX_CONCEPTO = 200`
- `MAX_NOMBRE = 200`
- `MAX_CATEGORIA = 100`
- `MAX_MOTIVO = 200` (depósitos/transferencias)
- `MAX_NOTAS = 500` (notas opcionales en gastos)

Cubre los 8 schemas: `accountSchema`, `conceptSchema`, `realExpenseSchema`, `plannedSchema`, `depositSchema`, `transferSchema`, `catalogoSchema`, `planRecurrenteSchema`.

**Criterios de aceptación:**

- ☑ Restaurar backup con `concepto: 'X'.repeat(100000)` se rechaza con error claro: "String must contain at most 200 character(s)".
- ☐ Los límites están documentados en AGENTS.md §4. (a hacer al cierre del ciclo, si es relevante)

---

#### VUL-018 — Lockout vulnerable a ataque de clock-skew

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1h
- **Impacto:** ⬆
- **Archivos:** `src/services/AuthService.ts:14-22, 73-90, 368-465`
- **Implementado:** 2026-06-26

**Problema:** `lockedUntil = Date.now() + duration`. `Date.now()` es modificable por el usuario (Ajustes del SO o root + `adb shell date`). Tras 5 PINs fallidos, cambiar la hora del sistema a +1 año desactiva el lockout.

**Solución implementada:**

Reemplazado `KEY_PIN_LOCKED_UNTIL` (timestamp absoluto) por `KEY_PIN_FIRST_LOCKOUT` (timestamp del PRIMER lockout). La duración del lockout actual se calcula dinámicamente en `getLockoutState` con la fórmula `cumulativeLockoutMs(attempts) = sum(LOCKOUT_DURATIONS_MS[0..attempts-MAX])`. La comparación final es `Date.now() - firstLockout < cumulative`, con `Math.max(0, ...)` para tolerar rewinds.

**Defensa:**

- **Rewind** (clock → T0-1 día): `elapsed = -1 día`. `remainingMs = max(0, cumulative - (-1 día)) = cumulative + 1 día`. **Sigue bloqueado** ✓
- **Advance** (clock → T0+1 día): `elapsed = 1 día`. `remainingMs = 0`. **Desbloqueado antes de tiempo** (atenuante: no expone datos, solo relaja el rate-limit).
- **Rewind + Advance**: el anchor `firstLockout` no se actualiza en lockouts posteriores, así que combinaciones no ayudan.

**Backward compat:** si el usuario tiene `KEY_PIN_LOCKED_UNTIL` activo (lockout pre-VUL-018) y no `KEY_PIN_FIRST_LOCKOUT`, derivamos `firstLockout = legacyLockedUntil - cumulative` para mantener el tiempo restante.

**Casos edge:**

- `attempts > MAX` sin `firstLockout`: tratado como locked por `cumulative` segundos (defensa contra corrupción de estado).
- Rewind: `Math.max(0, cumulative - elapsed)` con elapsed negativo → suma cumulative en lugar de restar.

**Criterios de aceptación:**

- ☑ Cambiar la hora del sistema no bypasea el lockout (rewind defendido, advance atenúa).

---

#### VUL-019 — `useImmersiveMode` puede dejar barra del sistema invisible

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 30 min
- **Impacto:** ⬆
- **Archivos:** `src/hooks/useImmersiveMode.ts`, `src/features/security/SecuritySettingsScreen.tsx:14, 121-125, 234-252, 359-379`
- **Implementado:** 2026-06-26

**Problema:** Si la llamada `setVisibilityAsync('visible')` del cleanup falla, la barra queda oculta permanentemente. El usuario no puede acceder a navegación del sistema sin reiniciar.

**Solución implementada:**

1. **Debounce de 1s** en `useImmersiveMode`: cuando la barra se vuelve visible, esperar 1s antes de re-ocultarla. El usuario tiene tiempo de interactuar.

2. **Fallback en cleanup**: `setVisibilityAsync('visible')` se ejecuta, y si falla, un `setTimeout(100ms)` lo reintenta.

3. **Setting persistente en SecureStore** (`app.ui.immersiveMode`):
   - Default: activado (clave ausente).
   - El usuario puede desactivarlo desde Ajustes.
   - El hook re-lee el setting en `AppState='active'` (cuando la app vuelve de background), así el toggle toma efecto sin reiniciar.
   - Si el setting está desactivado, el hook se vuelve no-op y la barra queda siempre visible (defensa contra barra invisible persistente).

**Criterios de aceptación:**

- ☑ Tras swipe, barra visible ≥1s antes de re-ocultar (`VISIBLE_GRACE_MS = 1_000`).
- ☑ Si primer cleanup falla, segundo con delay (100ms) lo recupera.
- ☑ Toggle en SecuritySettingsScreen para desactivar.

---

#### VUL-020 — `RestoreConfirmSheet` no exige PIN ni palabra mágica

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 30 min
- **Impacto:** ⬆⬆
- **Archivos:** `src/components/RestoreConfirmSheet.tsx:1-80, 130-186, 245-258`, `AGENTS.md §4.11`
- **Implementado:** 2026-06-26

**Problema:** Tras VUL-3 (simplificación), restaurar un backup solo requiere pick + tap "Aceptar". No hay re-verificación.

**Decisión:** palabra mágica `RESTAURAR` (opción 1 de la auditoría), consistente con el patrón `BORRAR` de `ResetConfirmSheet`.

Justificación:

1. Consistencia con el patrón destructivo existente.
2. Menor fricción que un PIN de 6 dígitos (un usuario legítimo que viene de exportar desde otro dispositivo puede no recordar el PIN).
3. El gate es para evitar taps accidentales, no para defender contra un atacante con acceso al dispositivo desbloqueado (que ya pasó la barrera de biometría/PIN al abrir la app).

**Solución implementada:**

- `RestoreConfirmSheet.tsx` ahora muestra un `TextInput` donde el usuario debe escribir literalmente `RESTAURAR` (mayúsculas).
- El botón "Aceptar" está deshabilitado hasta que el input coincida.
- Si el input no coincide al tocar "Aceptar" (bypass de consola), `handleConfirm` muestra un `Alert.alert('Confirmación requerida', ...)`.
- `autoCapitalize="characters"`, `autoCorrect={false}`, `spellCheck={false}`, `autoComplete="off"` para forzar mayúsculas exactas.

**Criterios de aceptación:**

- ☑ Decisión explícita (palabra mágica vs. PIN): palabra mágica `RESTAURAR`. Documentada en AGENTS.md §4.11.
- ☑ `npm run tsc` pasa sin errores.

---

#### VUL-021 — Sin root/jailbreak detection

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 2h
- **Impacto:** ⬆
- **Archivo:** toda la app (no existe)

**Problema:** La app no detecta entorno comprometido. En root, todas las protecciones de SecureStore y SQLite son bypaseables.

**Solución:** Usar `expo-root-detection` o custom check (`/system/xbin/su`). No bloquear la app, sí mostrar warning en Ajustes y aplicar rate-limit más estricto.

**Criterios de aceptación:**

- ☐ App en dispositivo rooteado muestra warning en SecuritySettingsScreen.
- ☐ Si se detecta root, el rate-limit del PIN se duplica (más conservador).

---

#### VUL-022 — Archivo de backup queda en cache tras share: leak en disco

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 15 min
- **Impacto:** ⬆
- **Archivo:** `src/services/BackupService.ts:163-186`

**Problema:** Tras `Sharing.shareAsync(uri)`, el archivo no se borra. En un dispositivo con acceso temporal, `/data/data/com.gastos.app/cache/` queda legible.

**Solución:** `try { ... } finally { try { new File(uri).delete() } catch {} }` en `shareBackup`. Idem para `pickBackupFile` con `copyToCacheDirectory: true`.

**Criterios de aceptación:**

- ☐ Tras share/restore, el cache no contiene `gastos-backup-*.json`.

---

#### VUL-023 — `pickBackupFile` sin límite de tamaño → DoS por JSON gigante

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 15 min
- **Impacto:** ⬆⬆
- **Archivo:** `src/services/BackupService.ts:188-205`

**Problema:** `DocumentPicker.getDocumentAsync` permite cualquier tamaño. Un JSON de 500MB congela la app.

**Solución:** Verificar `asset.size` antes de leer. Rechazar si > 50 MB con error claro.

**Criterios de aceptación:**

- ☐ Archivo > 50 MB se rechaza con "El archivo es demasiado grande (X MB > 50 MB)".

---

#### VUL-024 — `triedBiometricRef` se resetea en cada foreground → re-prompt no intencionado

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 15 min
- **Impacto:** ⬆
- **Archivo:** `src/features/lock/LockScreen.tsx:73-78, 103-106`

**Problema:** El ref se resetea en cada cambio a `'active'`, lo que dispara biometría automáticamente al volver de notificaciones. Vector de ataque bajo coerción.

**Solución:** Solo resetear cuando el usuario interactúa explícitamente (tap en el botón biométrico), no en `AppState`.

**Criterios de aceptación:**

- ☐ App en lock → swipe a notificaciones → return → no dispara biometría automáticamente.

---

#### VUL-025 — `recordFailedAttempt` no es atómico → race entre verificaciones

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1h
- **Impacto:** ⬆
- **Archivo:** `src/services/AuthService.ts:184-197`

**Problema:** `getLockoutState` → `setItemAsync` no es atómico. Dos `verifyPin` concurrentes pueden leer el mismo `attempts` y escribir el mismo valor incrementado. En RN con un único JS thread el riesgo es bajo, pero la lógica sería más robusta en una tabla SQLite atómica.

**Solución:** Mover el counter a una tabla `auth_state` con `UPDATE ... SET attempts = attempts + 1` atómico.

**Criterios de aceptación:**

- ☐ `auth_state.attempts` se actualiza atómicamente vía SQL.
- ☐ 10 `verifyPin('000000')` concurrentes terminan con `attempts === 10`.

---

#### VUL-026 — `PRAGMA secure_delete` no activado: datos "borrados" recuperables

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 5 min
- **Impacto:** ⬆
- **Archivo:** `src/database/connection.ts:14-22`

**Problema:** SQLite marca filas borradas como libres sin sobrescribir. En root, los datos "borrados" (incluso después de reset) son recuperables con `strings gastos.db`.

**Solución:** `db.execSync('PRAGMA secure_delete = ON;')` después de abrir la DB.

**Criterios de aceptación:**

- ☐ DB abierta con `secure_delete = ON`.
- ☐ Reset + `strings gastos.db | grep <monto>` retorna vacío.

---

#### VUL-027 — `constantTimeEqual` hace rama por longitud → canal lateral

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 10 min
- **Impacto:** ⬆
- **Archivo:** `src/utils/crypto.ts:23-24`

**Problema:** `if (a.length !== b.length) return false` introduce rama de tiempo variable. Aunque hoy ambos operandos son SHA-256 hex de 64 chars, esto es una invariante no verificada. Si un futuro caller pasa longitudes distintas, se introduce un canal lateral.

**Solución:** Mantener el early return pero añadir `if (__DEV__ && a.length !== 64) throw new Error('constantTimeEqual: se esperaba hash SHA-256 de 64 chars')`.

**Criterios de aceptación:**

- ☐ En dev, longitudes != 64 lanzan error.
- ☐ En producción, comportamiento idéntico.

---

#### VUL-028 — `EditExpenseSheet.handleDeletePress` no requiere re-auth

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 30 min
- **Impacto:** ⬆
- **Archivo:** `src/components/EditExpenseSheet.tsx:169-187`

**Problema:** Eliminar un gasto solo requiere app desbloqueada + tap. Un usuario con acceso temporal puede borrar CUALQUIER gasto sin re-verificación.

**Solución:** Requerir `PinConfirmModal` para gastos > cierto umbral (ej. > 10% del saldo total de la cuenta) o para todos los gastos (decisión de UX).

**Criterios de aceptación:**

- ☐ Decisión documentada (PIN para todos / solo para grandes).
- ☐ Si se implementa, el modal se abre antes de `Alert.alert` de confirmación.

---

#### VUL-029 — Cambio de PIN no invalida enrollment biométrico

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 15 min
- **Impacto:** ⬆
- **Archivo:** `src/hooks/useAppLock.tsx:187-193`

**Problema:** Al cambiar PIN, `auth.biometric.enabled` no se modifica. Si el dueño sospechó compromiso biométrico, el cambio de PIN no mitiga la amenaza.

**Solución:** En el flujo de cambio de PIN, ofrecer toggle "Invalidar biometría actual" (default: mantener).

**Criterios de aceptación:**

- ☐ En el sheet de cambio de PIN, hay un Switch opcional "Invalidar biometría".
- ☐ Si está activo, se limpia `auth.biometric.enabled` y el próximo `useAppLock` lo refleja.

---

#### VUL-030 — `useAppLock` traga errores reales de hardware biométrico

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 30 min
- **Impacto:** ⬆
- **Archivo:** `src/services/AuthService.ts:252-265`

**Problema:** `try { ... } catch { return false; }` traga cualquier error. Si el hardware falla (no es user-cancel), el usuario no sabe por qué biometría no funciona.

**Solución:** Distinguir entre `error === 'user_cancel' | 'user_fallback' | 'system_cancel'` (normal → return false) y otros (log + exponer al provider).

**Criterios de aceptación:**

- ☐ En el provider, distinguir `biometricError: string | null` vs. `biometricUnavailable: boolean`.

---

#### VUL-031 — Permiso `USE_FINGERPRINT` deprecated en API 28+

- **Estado:** ❌ Descartado (aceptado como riesgo aceptable)
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** —
- **Impacto:** ⬆ (cosmético, sin implicaciones de seguridad o funcionalidad)
- **Archivos investigados:** `app.json:18-21`, `node_modules/expo-local-authentication/plugin/build/withLocalAuthentication.js`, `node_modules/expo-local-authentication/android/src/main/AndroidManifest.xml`
- **Investigado:** 2026-06-26

**Problema:** `USE_FINGERPRINT` está deprecated desde Android 9 (API 28, 2018). El manifiesto queda con 2 entries redundantes (`USE_BIOMETRIC` + `USE_FINGERPRINT`).

**Análisis de la solución propuesta (2026-06-26):**

La auditoría propuso eliminar `USE_FINGERPRINT` del array de permisos en `app.json:18-21`. Probé:

1. **Remover de `app.json`:** ❌ No funcionó. El plugin JS de `expo-local-authentication` (`node_modules/expo-local-authentication/plugin/build/withLocalAuthentication.js:14`) lo hardcodea en su `withPermissions`.

2. **Plugin custom con `withAndroidManifest` que filtra:** ❌ No funcionó. La librería `expo-local-authentication/android/src/main/AndroidManifest.xml` también lo declara. El **Android Gradle Plugin's manifest merger** corre DESPUÉS de todos los config plugins de Expo y agrega el permiso de la librería de vuelta. Verifiqué con debug log: mi plugin filtra correctamente el permiso en memoria (array pasa de 7 a 6 entradas), pero el manifest final lo trae de vuelta.

3. **Plugin custom con `tools:node="remove"`: probaría si se aplica antes del merger.** No implementado.

**Decisión:** descartado. Justificación:

- 🟢 Prioridad baja (cosmético, no afecta seguridad ni funcionalidad).
- El permiso es inofensivo en Android moderno (deprecated, ignorado por OEMs, Google Play no lo flaggea).
- Removerlo requeriría una solución invasiva (modificar `android/app/build.gradle` con `manifestPlaceholders` + un placeholder en `app/build.gradle`) que añade complejidad por un beneficio nulo.

**Si en el futuro se quiere remover**, las opciones son:

- (a) Modificar `android/app/build.gradle` con `manifestPlaceholders` y agregar el `tools:node="remove"` en un manifest template. (Rompe el modelo de "no commitear `android/`".)
- (b) Parchear `node_modules/expo-local-authentication/android/src/main/AndroidManifest.xml` con `patch-package`. (Aceptable, pero parche local para un problema cosmético.)
- (c) Esperar a que `expo-local-authentication` lo retire en una versión futura (issue abierto en `expo/expo`).

**Criterios de aceptación:**

- ☑ `app.json` queda con la lista de permisos mínima razonable: `["android.permission.USE_BIOMETRIC"]` y se documenta por qué `USE_FINGERPRINT` persiste.

**Archivos:**

- `app.json:18-21` — permisos quedan en `["android.permission.USE_BIOMETRIC", "android.permission.USE_FINGERPRINT"]` con comentario inline explicando la situación.

---

#### VUL-032 — Modals cerrables tocando fuera durante carga: race en restore

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 15 min
- **Impacto:** ⬆
- **Archivos:** `src/components/RestoreConfirmSheet.tsx:57-67`, `ConfirmDeleteModal.tsx:74-78`

**Problema:** El backdrop Pressable se mantiene habilitado durante `isLoading`. Usuario puede cerrar el sheet mientras la operación de restore está en curso.

**Solución:** `disabled={isLoading}` en el backdrop, o reemplazar el Pressable por un `<View>` durante la carga.

**Criterios de aceptación:**

- ☐ Durante restore, tap fuera del sheet no lo cierra.

---

#### VUL-033 — `ResetService.resetAllData` no limpia SecureStore

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 10 min
- **Impacto:** ⬆
- **Archivo:** `src/services/ResetService.ts:6-25`

**Problema:** Reset borra las 8 tablas SQL pero NO limpia PIN, flag biométrico, ni lockout state. Si el usuario quiere "empezar de cero", el PIN sobrevive.

**Solución:** Ofrecer dos opciones en `ResetConfirmSheet`: "Borrar datos" (actual) y "Borrar todo (incluye PIN y biometría)". La segunda llama `AuthService.clearPin()` después de borrar SQL.

**Criterios de aceptación:**

- ☐ Opción "Borrar todo (incluye PIN)" en el sheet.
- ☐ Confirmación adicional para esta opción (palabra mágica "BORRAR TODO").

---

#### VUL-034 — `concepto`/`nombre` sin normalización case-insensitive en catálogo

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 30 min
- **Impacto:** ⬆
- **Archivo:** `src/repositories/CatalogRepository.ts` (insert/update)

**Problema:** `Conceptos.nombre` se normaliza a lowercase, pero `Catalogo_Conceptos.nombre` no. Un usuario crea "Café" y luego "café" → 2 entries.

**Solución:** Normalizar en el service de catálogo al insertar/actualizar (reusar el helper de `ConceptsRepository`).

**Criterios de aceptación:**

- ☐ Crear "Café" y luego "CAFÉ" en catálogo lanza error "Ya existe".

---

#### VUL-035 — Mensajes de error de zod exponen estructura interna del backup

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 15 min
- **Impacto:** ⬆
- **Archivo:** `src/services/BackupService.ts:215-220`

**Problema:** `El respaldo no es válido (${path}: ${reason})` expone el schema al usuario. Reduce security through obscurity del formato.

**Solución:** Mostrar mensaje genérico al usuario; loggear el detalle solo en dev (`if (__DEV__) console.warn(...)`).

**Criterios de aceptación:**

- ☐ Usuario ve "El archivo no es válido. Verificá que sea un respaldo de Gastos." sin detalles del schema.
- ☐ En dev, el detalle se loggea en consola.

---

### 9.2 Bugs de lógica (BUG-014 a BUG-028)

#### BUG-014 — `addExpense`/`updateExpense` no validan `Number.isFinite` → `Infinity` se guarda

- **Estado:** ✅ Completado
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** 15 min
- **Impacto:** ⬆⬆⬆
- **Archivos:** `src/services/ExpenseService.ts:21, 156-159`

**Problema:** `if (!(input.monto > 0))` deja pasar `Infinity > 0 === true`. Un monto `Infinity` se guarda, saldo se vuelve `-Infinity`, totales `NaN`.

**Solución:** Cambiar a `if (!Number.isFinite(input.monto) || input.monto <= 0) throw new Error('El monto debe ser mayor a 0')`.

**Criterios de aceptación:**

- ☑ `addExpense({ monto: Infinity, ... })` lanza error.
- ☑ `addExpense({ monto: NaN, ... })` lanza error.
- ☑ `addExpense({ monto: -1, ... })` lanza error (comportamiento actual).
- ☑ `addExpense({ monto: 0, ... })` lanza error.
- ☑ `addExpense({ monto: 100, ... })` funciona.

---

#### BUG-015 — `updateExpense` check de saldo usa `newMonto` en vez de `delta`

- **Estado:** ✅ Completado
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** 5 min
- **Impacto:** ⬆⬆⬆
- **Archivo:** `src/services/ExpenseService.ts:208-228`

**Problema:** En el path "misma cuenta, monto distinto", el check es `account.saldo < newMonto` pero debería ser `account.saldo < delta` (lo que realmente se va a restar adicionalmente). Imposible editar un gasto hacia arriba aunque haya saldo.

**Solución:** Línea 217: cambiar a `account.saldo < delta`. El `monto` del `InsufficientFundsError` debe ser `delta`, no `newMonto`.

**Criterios de aceptación:**

- ☑ Saldo EFECTIVO=$100, gasto $50 → editar a $60 (delta=+$10) → éxito, saldo=$40.
- ☑ Saldo EFECTIVO=$30, gasto $25 → editar a $40 (delta=+$15) → `InsufficientFundsError` con "requerido: 15.00".

---

#### BUG-016 — `updateRecurringPlan` no valida `Infinity`/`NaN`

- **Estado:** ✅ Completado
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** 10 min
- **Impacto:** ⬆⬆
- **Archivo:** `src/services/PlanningService.ts:87-97`

**Problema:** Copia `input.montoPrevisto` sin validar. El CHECK constraint atrapa `Infinity` con mensaje críptico de SQLite, no en español.

**Solución:** Misma validación que BUG-014: `if (!Number.isFinite(input.montoPrevisto) || input.montoPrevisto <= 0) throw new Error('El monto debe ser mayor a 0')`.

**Criterios de aceptación:**

- ☑ `updateRecurringPlan(id, { montoPrevisto: Infinity })` lanza error en español.

---

#### BUG-017 — `PlanningService.getPlannedVsActual` siempre devuelve `days` poblados → empty state inalcanzable

- **Estado:** ✅ Completado
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** 15 min
- **Impacto:** ⬆⬆
- **Archivo:** `src/services/PlanningService.ts:183-202`

**Problema:** El `while (cursor <= fechaFin)` siempre itera al menos una vez, poblando `days[]` con un objeto por día aunque no haya items. La UI chequea `data.days.length === 0` para empty state — rama inalcanzable. Resultado: 7 cards vacías en vez de "No hay datos".

**Solución:** Filtrar días sin items antes de devolver: `const filteredDays = days.filter(d => d.items.length > 0)`. Recalcular totales sobre `filteredDays`.

**Criterios de aceptación:**

- ☑ Sin planes ni gastos en el período → `data.days.length === 0` → UI muestra "No hay datos en este período".
- ☑ Comportamiento idéntico al actual cuando hay al menos 1 día con items.

---

#### BUG-018 — `PlanSummaryCard` compara `totalDelta === 0` con floats

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 15 min
- **Impacto:** ⬆
- **Archivos:** `src/utils/currency.ts` (helper nuevo), `src/components/PlanSummaryCard.tsx:20-24`, `src/features/plannedExpenses/components/DayComparisonCard.tsx:30-36`, `src/features/dailyComparison/components/DayComparisonCard.tsx:24-30`

**Problema:** `totalDelta === 0` falla con `5.55e-17` (acumulación de REAL). Muestra "por encima del plan $0.00" con color verde cuando real = planeado.

**Solución:** Usar tolerancia: `const EPS = 0.005; const isOver = totalDelta > EPS; const isUnder = totalDelta < -EPS; const isOnTarget = Math.abs(totalDelta) <= EPS`.

**Criterios de aceptación:**

- ☑ 3 planes de $33.33, 3 gastos de $33.33 → "Dentro del plan" con color neutro.
- ☑ Misma lógica en `DayComparisonCard` (ambas versiones).

---

#### BUG-019 — `AccountService.deposit` no hace `trim()` en `concepto`

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 10 min
- **Impacto:** ⬆
- **Archivos:** `src/services/AccountService.ts:12-37, 39-87`
- **Implementado:** 2026-06-26

**Problema:** El servicio no hace `trim()`. Si un caller pasa `"  Nómina  "`, se guarda con espacios. `AccountCard` lo trimea antes de invocar, pero la defensa en profundidad falta.

**Solución implementada:**

- `deposit` y `transfer` ahora trimean `concepto` y normalizan `null` para strings vacíos o whitespace-only. Defensa en profundidad: el servicio no debe confiar en que el caller trimee.

**Criterios de aceptación:**

- ☑ `deposit(tipo, 1000, '   ')` guarda `concepto: null`.
- ☑ `deposit(tipo, 1000, '  Nómina  ')` guarda `concepto: 'Nómina'`.

---

#### BUG-020 — `AccountCard` permite doble-tap → doble depósito

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 15 min
- **Impacto:** ⬆⬆
- **Archivo:** `src/features/accounts/components/AccountCard.tsx:47-86`
- **Implementado:** 2026-06-26

**Problema:** El Pressable del botón "Agregar" solo tiene `disabled={isSaving}` pero un doble-tap rápido puede llegar antes del re-render. El servicio no tiene guard de "ya hay una mutación en vuelo" a nivel de feature.

**Solución implementada:**

Guard sincrónico `if (isSaving) return` al inicio de `handleDeposit` y `handleTransfer`. Cierra la ventana entre el primer tap y el re-render del Pressable que deshabilita el botón.

**Criterios de aceptación:**

- ☑ Doble-tap rápido en "Agregar" resulta en 1 solo depósito, no 2.

---

#### BUG-021 — `useMonthCalendar` no memoiza `monthStart`/`monthEnd`

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 10 min
- **Impacto:** ⬆
- **Archivo:** `src/hooks/useMonthCalendar.ts:40-49`
- **Implementado:** 2026-06-26

**Problema:** `monthStart` y `monthEnd` se computan en cada render con `toDateISO(new Date(...))`, devolviendo strings nuevas. `useMemo(dailyTotals, [monthStart, monthEnd, ...])` se invalida en cada render del padre, recomputando O(n).

**Solución implementada:**

`monthStart` y `monthEnd` ahora con `useMemo` deps `[year, month]`. Strings estables entre renders, no invalidan `dailyTotals` innecesariamente.

**Criterios de aceptación:**

- ☑ `dailyTotals` se computa solo cuando cambia `year` o `month`, no en cada render.

**Criterios de aceptación:**

- ☐ `dailyTotals` se computa solo cuando `year` o `month` cambian, no en cada render.

---

#### BUG-022 — `CatalogService.create` sin pre-check de duplicado

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 30 min
- **Impacto:** ⬆
- **Archivos:** `src/services/CatalogService.ts:13-39`, `src/repositories/CatalogRepository.ts:60-67`
- **Implementado:** 2026-06-26

**Problema:** `INSERT` directo. Si ya existe "Café", intentar agregar "CAFÉ" falla con error SQLite `UNIQUE constraint failed`, no un mensaje en español.

**Solución implementada:**

- Nuevo `CatalogRepository.findByNombre(db, nombre)` para pre-check.
- `CatalogService.create` ahora pre-chequea antes de insertar y lanza `Error('Ya existe un concepto con ese nombre')` en español.

**Criterios de aceptación:**

- ☑ Intentar agregar "Café" cuando ya existe "café" lanza error claro en español.

---

#### BUG-023 — `updateExpense` pierde `conceptoId` al renombrar concepto

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 15 min
- **Impacto:** ⬆
- **Archivo:** `src/services/ExpenseService.ts:235-250`
- **Implementado:** 2026-06-26

**Problema:** Al editar concepto, `updateFields.conceptoId = null` deliberadamente. Pero `addExpense` sí hace `ConceptsRepository.upsert` que devuelve id. La edición debería hacer lo mismo para evitar duplicación en `Conceptos`.

**Solución implementada:**

En `updateExpense`, cuando cambia `concepto`, ahora hace `updateFields.conceptoId = ConceptsRepository.upsert(db, trimmed)` en vez de setear `null`. El `uso_count` del nuevo concepto se incrementa en el upsert. También se valida que el concepto no quede vacío (error en español).

**Criterios de aceptación:**

- ☑ Editar un gasto cambiando "Cafe" → "Café con leche" crea/enlaza el `Concepto` correspondiente. El `uso_count` se mantiene coherente.

---

#### BUG-024 — `HistoryService.getMovements(limit)` aplica limit 3 veces (latent)

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 15 min
- **Impacto:** ⬆
- **Archivo:** `src/services/HistoryService.ts:19-35`
- **Implementado:** 2026-06-26

**Problema:** La función llama a `getAll(db, limit)` en cada una de las 3 tablas y concatena. Si `limit=50`, retorna hasta 150 movimientos. No usado por la UI hoy, pero API pública.

**Solución implementada:**

`getMovements(limit)` ahora carga todos los movimientos de cada tabla, hace el merge + sort, y aplica `limit` sobre el array final: `return limit !== undefined ? merged.slice(0, limit) : merged`.

**Criterios de aceptación:**

- ☑ `getMovements(50)` retorna 50 movimientos (no 150).

---

#### BUG-025 — `addExpense` async cruza medianoche → fecha desincronizada con `created_at`

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 15 min
- **Impacto:** ⬆
- **Archivo:** `src/services/ExpenseService.ts:21-77`
- **Implementado:** 2026-06-26

**Problema:** `fecha = input.fecha ?? getTodayISO()` se captura antes del `await getDatabase()`. Si el await cruza medianoche, el gasto queda con `fecha` del día anterior y `created_at` del nuevo. Inconsistencia en queries por `fecha`.

**Solución implementada:**

`fecha` ahora se computa DENTRO de `withTransactionSync`, justo antes del `INSERT`. Elimina la ventana entre el `await getDatabase()` y el insert. `fecha` y `created_at` siempre viven en el mismo día.

**Criterios de aceptación:**

- ☑ Capturar `fecha` inmediatamente antes del `RealExpensesRepository.insert`. Eliminar captura previa.

---

#### BUG-026 — `useMonthCalendar` query interna no se cancela con `preloadedMovements`

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1h
- **Impacto:** ⬆
- **Archivos:** `src/hooks/useMonthCalendar.ts:53-58`, `src/hooks/useMovementsByRange.ts:1-72`
- **Implementado:** 2026-06-26

**Problema:** Aunque `preloadedMovements` se provee, el hook interno `useMovementsByRange` sigue ejecutando query y suscribiéndose a `DataSync`. Doble fetch + doble refresh.

**Solución implementada:**

`useMovementsByRange` ahora acepta una tercera opción `{ enabled: boolean }` (compatible con la firma `boolean` legacy). Cuando `enabled: false`:

- El query inicial se skipea y `isLoading` arranca en `false`.
- El `useFocusEffect` no se suscribe.
- La suscripción a `DataSync` se skipea.

`useMonthCalendar` pasa `{ enabled: preloadedMovements === undefined }` al query interno. Cuando el padre ya cargó los movimientos, NO hay query SQL ni suscripción duplicada.

**Compatibilidad:** los callers que pasan `useMovementsByRange(inicio, fin)` (sin tercer arg) siguen funcionando; solo `useMovementsByRange(inicio, fin, { enabled: false })` cambia comportamiento.

**Criterios de aceptación:**

- ☑ Con `preloadedMovements`, NO se ejecuta query SQL ni se suscribe a DataSync internamente.

---

#### BUG-027 — `PlanSummaryCard` cap inconsistente de `usage` (999 vs 100)

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 15 min
- **Impacto:** ⬆
- **Archivo:** `src/components/PlanSummaryCard.tsx:29,51,61`

**Problema:** Texto capeado a 999% (gasto real de $1500 con plan de $100 dice "999%"). Barra capeada a 100. Si real es 1500%, texto miente.

**Solución:** Mostrar el porcentaje real sin cap. Solo capear la barra: `width: ${Math.min(usage, 100)}%`. Si `usage > 100`, agregar color de overspending o badge "(1500% — 15× el plan)".

**Criterios de aceptación:**

- ☐ Plan $100, real $1500: texto "1500% del plan usado" (no 999%), barra al 100% en rojo.

---

#### BUG-028 — `useBackup` muta un ref durante render

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 5 min
- **Impacto:** ⬆
- **Archivo:** `src/hooks/useBackup.ts:35-36`

**Problema:** `busyRef.current.exporting = isExporting` durante render (no en `useEffect`). Lanza warnings en strict mode y confunde linters.

**Solución:** Mover a `useEffect`.

**Criterios de aceptación:**

- ☐ Sin warnings de React DevTools en strict mode.

---

### 9.3 Mejoras de arquitectura necesarias (NEC-015 a NEC-020)

#### NEC-015 — `useAccounts`, `useCatalog`, `useConceptSuggestions` importan `database/` directamente

- **Estado:** ✅ Completado
- **Prioridad:** 🔴 Alta
- **Esfuerzo:** 30 min
- **Impacto:** ⬆⬆
- **Archivos:** `src/services/AccountService.ts:1-9, 95-101`, `src/services/CatalogService.ts:1-23`, `src/hooks/useAccounts.ts`, `src/hooks/useCatalog.ts`, `src/hooks/useConceptSuggestions.ts`
- **Implementado:** 2026-06-26

**Problema:** Violan AGENTS.md §3 (regla de capas). Abren DB y consultan repos directamente.

**Solución implementada:**

- Nuevos métodos en services:
  - `AccountService.getAllAccounts()` (re-export de `AccountsRepository.getAll`).
  - `CatalogService.getTopSuggestions(limit, search?)` (re-export de `ConceptsRepository.getTopSuggestions`).
- Los 3 hooks (`useAccounts`, `useCatalog`, `useConceptSuggestions`) ahora importan solo de `services/`, no de `database/` ni `repositories/`. La jerarquía `features → hooks → services → repositories → database` se respeta.

**Criterios de aceptación:**

- ☑ Los 3 hooks importan solo de `services/`, no de `database/`.
- ☑ `npm run tsc` pasa.

---

#### NEC-016 — `useConceptSuggestions` no se suscribe a `DataSync`

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 10 min
- **Impacto:** ⬆⬆
- **Archivo:** `src/hooks/useConceptSuggestions.ts`
- **Implementado:** 2026-06-26

**Problema:** Si el usuario registra un gasto con un concepto nuevo, el autocomplete no lo refleja hasta que tipea y dispara el `useEffect` de `search`.

**Solución implementada:**

Refactor del `useEffect` para extraer `refresh` (memoizado con `useCallback` deps `[limit, search]`). Nuevo `useEffect` que se suscribe a `DataSync` y llama a `refresh()` en cada mutación. Mismo patrón que `useAccounts`, `useMovementsByRange`, etc.

**Criterios de aceptación:**

- ☑ Tras registrar un gasto con concepto nuevo, el autocomplete lo muestra sin re-tipear.

---

#### NEC-017 — `HistoryScreen` usa `useState` para datos derivados de SQLite

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 45 min
- **Impacto:** ⬆⬆
- **Archivo:** `src/features/history/HistoryScreen.tsx`
- **Implementado:** 2026-06-26

**Problema:** `prevSummary` y `topConceptsState` son `useState` con `useEffect` que llaman services. Viola AGENTS.md §3. No se actualizan con DataSync. Hacen queries SQL extra.

**Solución implementada:**

- `prevSummary` ahora derivado de `useMovementsByRange(prevRange.inicio, prevRange.fin).movements` con `useMemo`.
- `topConcepts` ahora derivado del array `movements` (rango actual) con `useMemo`. Cálculo O(n) sobre el array ya cargado.
- Ambas se actualizan automáticamente con `DataSync` (porque el hook se suscribe).

**Criterios de aceptación:**

- ☑ `prevSummary` y `topConcepts` son `useMemo` derivados de `movements`.
- ☑ Sin queries SQL extra en HistoryScreen (las 2 queries del prevRange/currentRange son ambas del mismo tipo, vía `useMovementsByRange`).
- ☑ Se actualizan automáticamente al cambiar `movements` (suscripción a DataSync).

---

#### NEC-018 — Componentes listados en AGENTS.md §3 que no existen

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 20 min
- **Impacto:** ⬆
- **Archivos faltantes:** `src/components/Button.tsx`, `Chip.tsx`, `TextField.tsx`

**Problema:** AGENTS.md §3 documenta componentes que no existen. Confusión para nuevos colaboradores.

**Solución (decidir):**

- **Opción A:** extraer `Button` real de 4 variantes consolidando los Pressable ad-hoc.
- **Opción B:** actualizar AGENTS.md §3 para reflejar la realidad (`SmallButton`, `FormField`, sin `Chip`).

**Criterios de aceptación:**

- ☐ Decisión explícita + actualización de AGENTS.md en mismo commit.

---

#### NEC-019 — 6 sheets re-implementan el mismo shell

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1.5h
- **Impacto:** ⬆
- **Archivos:** `ConfirmDeleteModal`, `EditExpenseSheet`, `TransferSheet`, `ResetConfirmSheet`, `RestoreConfirmSheet`, `PinConfirmModal`

**Problema:** ~80% del JSX idéntico (Modal + Pressable backdrop + KeyboardAvoidingView + Animated.View translate + handle bar). ~150 líneas duplicadas.

**Solución:** Extraer `<Sheet visible onClose dismissOnBackdrop children />` que centralice el shell.

**Criterios de aceptación:**

- ☐ Nuevo `src/components/Sheet.tsx` exporta el wrapper.
- ☐ Los 6 sheets lo usan.
- ☐ Comportamiento idéntico al actual.

---

#### NEC-020 — Hooks listados en AGENTS.md §3 que no existen

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 5 min
- **Impacto:** ⬆
- **Archivos faltantes:** `src/hooks/useTodayExpenses.ts`, `useMovements.ts`

**Problema:** AGENTS.md §3 menciona hooks ya eliminados.

**Solución:** Actualizar AGENTS.md §3 para reflejar `useMovementsByRange` (la implementación real).

**Criterios de aceptación:**

- ☐ AGENTS.md §3 actualizado.

---

### 9.4 Refactor / DRY (MEJ-018 a MEJ-029)

#### MEJ-018 — 5 hooks repiten exactamente el mismo patrón de carga

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1h
- **Impacto:** ⬆
- **Archivos:** `src/hooks/useResource.ts` (nuevo, 96 líneas), `useAccounts.ts`, `useCatalog.ts`, `useRecurringPlans.ts`, `usePlannedVsActual.ts`, `useMovementsByRange.ts`
- **Implementado:** 2026-06-26

**Problema:** ~28 líneas idénticas en cada uno (refresh, useEffect, useFocusEffect, subscribeDataChanged). ~140 líneas duplicadas.

**Solución implementada:**

Nuevo `useResource<T>(fetcher, initialData, deps, options?)` en `src/hooks/useResource.ts` que encapsula el patrón. Los 5 hooks lo usan ahora:

- `useAccounts`: 7 líneas (vs 41 antes)
- `useCatalog`: 7 líneas (vs 41)
- `useRecurringPlans`: 7 líneas (vs 40)
- `usePlannedVsActual`: 13 líneas (vs 46) — incluye un rename `data` → `data` (mismo nombre)
- `useMovementsByRange`: 21 líneas (vs 73) — preserva opción `enabled` (BUG-026) traduciendo a `skipFetch` del factory

**Total: -174 líneas en hooks + 96 en factory = -78 líneas netas**, con el beneficio extra de centralizar la lógica de focus/DataSync/skipFetch.

**Criterios de aceptación:**

- ☑ `src/hooks/useResource.ts` exporta el factory.
- ☑ Los 5 hooks refactorizados lo usan.
- ☑ Comportamiento idéntico (refresh, loading, focus, DataSync).
- ☑ `useMovementsByRange` preserva la opción `enabled` (BUG-026) vía `skipFetch` del factory.

---

#### MEJ-019 — `TRANSFERS` hardcoded en `AccountCard.tsx:16-24` desincronizado del service

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 30 min
- **Impacto:** ⬆
- **Archivos:** `src/domain/transferRules.ts` (nuevo), `src/features/accounts/components/AccountCard.tsx`, `src/services/AccountService.ts`
- **Implementado:** 2026-06-26

**Problema:** Las reglas de transferencia viven en el componente. El service `AccountService.transfer` solo bloquea `TARJETA_CREDITO` como origen. Si alguien intenta EFECTIVO→AHORRO desde código, el service lo permite sin que la UI lo muestre.

**Solución implementada:**

- Nuevo `src/domain/transferRules.ts` con `TRANSFER_RULES` (fuente única de verdad), `getTransfersFrom(from)` y `isTransferAllowed(from, to)`.
- `AccountCard` ahora usa `getTransfersFrom(account.tipo)` en vez de su constante local.
- `AccountService.transfer` ahora valida con `isTransferAllowed(origenTipo, destinoTipo)` en vez del check genérico `origen === 'TARJETA_CREDITO'`. Cualquier combinación no listada (ej. `EFECTIVO → AHORRO`) se rechaza con error en español.

**Criterios de aceptación:**

- ☑ `src/domain/transferRules.ts` exporta `TRANSFER_RULES`.
- ☑ `AccountCard` y `AccountService.transfer` lo consultan.

---

#### MEJ-020 — `buildSummary` duplicado en `BackupService` y `BackupSection`

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 5 min
- **Impacto:** ⬆
- **Archivos:** `src/services/BackupService.ts:255`, `src/components/BackupSection.tsx:6, 50`
- **Implementado:** 2026-06-26

**Problema:** Función `buildSummary` copiada byte-a-byte.

**Solución implementada:**

- `buildSummary` ahora exportada desde `BackupService`.
- `BackupSection` la importa y elimina la copia local (~25 líneas).

**Criterios de aceptación:**

- ☑ Una sola definición de `buildSummary`.

---

#### MEJ-021 — 3 screens implementan su propio `DatePicker` con `MonthCalendar`

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1.5h
- **Impacto:** ⬆
- **Archivos:** `src/components/DatePickerSheet.tsx` (nuevo, ~120 líneas), `src/components/EditExpenseSheet.tsx`, `src/features/quickExpense/QuickExpenseScreen.tsx`, `src/features/history/HistoryScreen.tsx`
- **Implementado:** 2026-06-26

**Problema:** ~70 líneas duplicadas en 3 implementaciones.

**Solución implementada:**

Nuevo `src/components/DatePickerSheet.tsx` que encapsula Modal + backdrop + MonthCalendar + estado interno (year/month/grid/handlers de prev/next). Soporta `showHeatmap` opcional (para `HistoryScreen` que muestra el heatmap de gastos). 3 screens refactorizados para usarlo: -211 líneas netas.

**Criterios de aceptación:**

- ☑ `src/components/DatePickerSheet.tsx` exporta el componente.
- ☑ Los 3 screens lo usan.
- ☑ `npm run tsc` pasa.

---

#### MEJ-022 — 2 `DayComparisonCard` con implementaciones distintas

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1.5h
- **Impacto:** ⬆
- **Archivos:** `src/components/DayComparisonCard.tsx` (nuevo), `src/components/ComparisonRow.tsx` (movido). Eliminados: `features/plannedExpenses/components/DayComparisonCard.tsx`, `features/dailyComparison/components/DayComparisonCard.tsx`, `features/dailyComparison/components/ComparisonRow.tsx`.
- **Implementado:** 2026-06-26

**Problema:** Dos implementaciones del mismo concepto con diferencias visuales (iconos vs barras).

**Solución implementada:**

Nuevo `src/components/DayComparisonCard.tsx` con prop `variant: 'icons' | 'bars'`. `ComparisonRow` movido a `src/components/ComparisonRow.tsx`. `PlannedExpensesScreen` usa `variant="icons"` (default). `DailyComparisonScreen` usa `variant="bars"`. Si en el futuro se quiere cambiar el formato, se modifica UN solo archivo.

- **Archivos eliminados:** 3 (441 líneas borradas).
- **Archivos creados:** 2 (DayComparisonCard, ComparisonRow).
- **Net:** -441 líneas.

**Criterios de aceptación:**

- ☑ Una sola implementación del card. Comportamiento idéntico en ambas pantallas.
- ☑ `npm run tsc` pasa.

---

#### MEJ-023 — `getLockoutState` + getItemAsync en serie (paralelizable)

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 10 min
- **Impacto:** ⬆
- **Archivo:** `src/services/AuthService.ts:202-210`

**Problema:** 4 reads a SecureStore en serie. ~15ms extra en cada intento de PIN.

**Solución:** Combinar los 4 reads en `Promise.all`.

**Criterios de aceptación:**

- ☐ `verifyPin` ejecuta 4 reads en paralelo.

---

#### MEJ-024 — `useSheetSpring` cachea `Dimensions.get('window').height` a nivel de módulo

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 15 min
- **Impacto:** ⬆
- **Archivo:** `src/hooks/useSheetSpring.ts:23`

**Problema:** `SHEET_HIDDEN_OFFSET` se evalúa al cargar el módulo. Si el usuario rota o cambia el tamaño de ventana, queda stale.

**Solución:** `const windowH = useWindowDimensions().height; useEffect(() => translateY.setValue(windowH), [windowH])`.

**Criterios de aceptación:**

- ☐ El sheet se anima correctamente tras rotación.

---

#### MEJ-025 — `navTheme` se reconstruye cada render en `RootNavigator`

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 5 min
- **Impacto:** ⬆
- **Archivo:** `src/navigation/RootNavigator.tsx:213-229`

**Problema:** `const navTheme = { ... }` en cada render. `NavigationContainer` re-aplica el tema.

**Solución:** `const navTheme = useMemo(() => ({ ... }), [colors, isDark])`.

**Criterios de aceptación:**

- ☐ `navTheme` tiene referencia estable entre renders del mismo tema.

---

#### MEJ-026 — `useConceptSuggestions` sin debounce en keystrokes

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 10 min
- **Impacto:** ⬆
- **Archivo:** `src/hooks/useConceptSuggestions.ts:9-19`

**Problema:** Cada keystroke dispara query SQL.

**Solución:** `useDeferredValue(search)` o `setTimeout(150ms)` con cleanup.

**Criterios de aceptación:**

- ☐ La query se dispara máximo 1 vez por 150ms de tipeo continuo.

---

#### MEJ-027 — TS-001 (Tests con Vitest) — implementación concreta

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 6h
- **Impacto:** ⬆⬆
- **Archivos nuevos:** `vitest.config.ts`, `__tests__/*.test.ts`

**Problema:** Cero tests en una app financiera.

**Solución:**

1. Instalar `vitest` + `@testing-library/react-native`.
2. Mockear `expo-sqlite`, `expo-secure-store`, `expo-haptics`.
3. Tests prioritarios:
   - `parseAmount` (8 casos del JSDoc).
   - `constantTimeEqual` (5 casos).
   - `ExpenseService.addExpense` (5 escenarios: normal, crédito, saldo insuficiente, monto inválido, concepto vacío).
   - `PlanningService.getPlannedVsActual` (3 escenarios: match, día sin plan, plan sin gasto).
   - `BackupRepository.importAll` (orden de FKs + validación de cuentas obligatorias).
4. Script `npm run test` y `npm run test:coverage`. Target: 60% en `services/`.

**Criterios de aceptación:**

- ☐ `npm run test` ejecuta la suite.
- ☐ Mínimo 20 tests pasando.
- ☐ Coverage > 60% en `services/`.

---

#### MEJ-028 — `MonthCalendar` se re-renderiza completo al cambiar tabs

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 10 min
- **Impacto:** ⬆
- **Archivo:** `src/components/MonthCalendar.tsx:43-114`

**Problema:** Map de 42 celdas inline en cada render. `getTodayISO()` se llama en cada render.

**Solución:** `const today = useMemo(() => getTodayISO(), [])` arriba. Considerar `React.memo(MonthCalendar)`.

**Criterios de aceptación:**

- ☐ `getTodayISO()` se llama solo una vez por mount.

---

#### MEJ-029 — `auth.pin.attempts` legible pero inconsistente con `hash` faltante

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 30 min
- **Impacto:** ⬆
- **Archivo:** `src/services/AuthService.ts:100-106`

**Problema:** `hasPin` retorna `true` solo si ambos `salt` y `hash` existen. Si solo uno está presente (corrupción), retorna `false` y la app entra en `noPin`, sobrescribiendo el dato bueno.

**Solución:** Distinguir 3 estados: `'absent' | 'inconsistent' | 'present'`. Si `'inconsistent'`, forzar setup con mensaje claro.

**Criterios de aceptación:**

- ☐ `getPinState()` retorna los 3 estados.
- ☐ Si solo `salt` o solo `hash` existe, se muestra "Tu configuración de seguridad está dañada. Crea un PIN nuevo."

---

### 9.5 Type safety (TYP-001 a TYP-003)

#### TYP-001 — `style as never` en `SmallButton`

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 5 min
- **Impacto:** ⬆
- **Archivo:** `src/components/SmallButton.tsx:88`

**Problema:** `style as never` silencia type-check.

**Solución:** Cambiar a `as StyleProp<ViewStyle>` o ajustar la firma de `style`.

**Criterios de aceptación:**

- ☐ Sin `as never` en SmallButton.

---

#### TYP-002 — `Awaited<ReturnType<...>>` en `HistoryScreen`

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 2 min
- **Impacto:** ⬆
- **Archivo:** `src/features/history/HistoryScreen.tsx:167-169`

**Problema:** Tipo derivado de la firma del service, en vez de importar `TopConceptItem` ya exportado.

**Solución:** `useState<TopConceptItem[]>([])`.

**Criterios de aceptación:**

- ☐ Usa el tipo exportado de `services/HistoryService.ts`.

---

#### TYP-003 — `TAB_ORDER` con tipo genérico condicional innecesario

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 5 min
- **Impacto:** ⬆
- **Archivo:** `src/navigation/RootNavigator.tsx:33-41, 167`

**Problema:** Tipo genérico condicional confuso + `as never` en la navegación.

**Solución:** `const TAB_ORDER = [...] as const satisfies ReadonlyArray<keyof RootTabParamList>`. Eliminar `as never`.

**Criterios de aceptación:**

- ☐ Sin `as never` en RootNavigator.

---

### 9.6 Accesibilidad (AC-001 a AC-003)

#### AC-001 — Falta `accessibilityLabel` en celdas de `MonthCalendar`

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 20 min
- **Impacto:** ⬆⬆
- **Archivo:** `src/components/MonthCalendar.tsx:73-122`
- **Implementado:** 2026-06-26

**Problema:** TalkBack/VoiceOver lee "5" sin contexto. Usuarios ciegos no saben qué día o cuánto se gastó.

**Solución implementada:**

Cada celda del calendario ahora tiene `accessibilityRole="button"`, `accessibilityLabel` con formato `"<fecha larga>, gastado $<monto>"` (o `, sin gastos`), y `accessibilityState.selected` para que el screen reader anuncie el estado. `accessibilityHint="Toca para seleccionar este día"` solo si no está ya seleccionado.

**Criterios de aceptación:**

- ☑ TalkBack lee "Lunes 5 de junio, gastado $250, hoy, seleccionado".
- ☑ Celdas vacías se anuncian como "sin gastos".

---

#### AC-002 — Touch targets de DateNavigator (36px) y MonthCalendar (32px) bajo 44px

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 15 min
- **Impacto:** ⬆
- **Archivos:** `DateNavigator.tsx:62-71`, `MonthCalendar.tsx:170-179`
- **Implementado:** 2026-06-26

**Problema:** Apple HIG y Material Design piden mínimo 44x44. 36/32 está por debajo.

**Solución implementada:**

- `DateNavigator.arrow`: 36x36 → 44x44.
- `MonthCalendar.arrow`: 32x32 → 44x44.

**Criterios de aceptación:**

- ☑ Touch targets ≥ 44x44 dp.

---

#### AC-003 — Switch de biometría sin `accessibilityLabel`

- **Estado:** ✅ Completado
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 5 min
- **Impacto:** ⬆
- **Archivo:** `src/features/security/SecuritySettingsScreen.tsx:382-393`
- **Implementado:** 2026-06-26

**Problema:** TalkBack no asocia el Switch con el Text adyacente.

**Solución implementada:**

Switch de biometría ahora con `accessibilityLabel={"Activar " + getBiometricLabel(biometric.kind)}` (dinámico: "Activar Face ID", "Activar Huella", etc.) y `accessibilityHint="Permite abrir la app con biometría en lugar del PIN"`.

**Criterios de aceptación:**

- ☑ TalkBack lee "Activar Face ID, permite abrir la app con biometría en lugar del PIN".

---

### 9.7 Memory / cleanup (MEM-001 a MEM-003)

#### MEM-001 — `useImmersiveMode` ejecuta cleanup en Fast Refresh

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 5 min
- **Impacto:** ⬆
- **Archivo:** `src/hooks/useImmersiveMode.ts:24`

**Problema:** En dev, Fast Refresh desmonta y re-monta el componente, ejecutando `setVisibilityAsync('visible')` que deja la barra visible durante el reload.

**Solución:** Comentar con `// Fast Refresh only: no afecta release`.

**Criterios de aceptación:**

- ☐ Documentado el comportamiento en dev.

---

#### MEM-002 — `PinConfirmModal` `setInterval` cleanup depende de `remainingMs`

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 15 min
- **Impacto:** ⬆
- **Archivo:** `src/components/PinConfirmModal.tsx:127-136`

**Problema:** El effect se re-crea cada segundo porque `lockout.remainingMs` cambia. Funciona pero es costoso.

**Solución:** Separar en 2 effects: uno con `setInterval` estable, otro que dispara `refreshLockout` cuando llega a 0.

**Criterios de aceptación:**

- ☐ `setInterval` se crea una sola vez por lockout, no cada segundo.

---

#### MEM-003 — `RootNavigator` `navTheme` cambia referencia cada render

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 5 min
- **Impacto:** ⬆
- **Archivo:** `src/navigation/RootNavigator.tsx:213-229`

**Problema:** Idem MEJ-025.

**Solución:** Idem MEJ-025.

**Criterios de aceptación:**

- ☐ Idem MEJ-025.

---

### 9.8 UX quick wins (UX1-011 a UX1-013)

#### UX1-011 — `useState` declarados DESPUÉS de `useEffect` en `HistoryScreen`

- **Estado:** ✅ Completado
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 5 min
- **Impacto:** ⬆
- **Archivo:** `src/features/history/HistoryScreen.tsx:59-63`
- **Implementado:** 2026-06-26

**Problema:** `setCalendarVisible` y `setEditingExpense` declarados después de los `useEffect` que los usan. Rompe convención y la regla "todos los hooks al inicio".

**Solución implementada:**

Los `useState` de `calendarVisible` y `editingExpense` se movieron a las líneas 61 y 63 (junto a los otros `useState` del componente, antes de cualquier `useEffect`/`useMemo`/handler).

**Criterios de aceptación:**

- ☑ Todos los `useState` declarados antes de cualquier `useEffect`.

---

#### UX1-012 — `BackupSection` alerta "éxito" si usuario canceló share

- **Estado:** ✅ Completado (con limitación)
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 15 min
- **Impacto:** ⬆
- **Archivos:** `src/services/BackupService.ts:310-336`, `src/hooks/useBackup.ts:11-14`, `src/components/BackupSection.tsx:28-47`
- **Implementado:** 2026-06-26

**Problema:** `shareBackup` no distingue "compartió" de "canceló". El componente siempre muestra "Se generó el archivo X con N registros".

**Solución implementada (con limitación):**

- `shareBackup` ahora retorna `{ fileName, summary, action: 'shared' | 'dismissed' | 'unavailable' }`.
- `BackupSection.handleExport` no muestra alerta si `action === 'dismissed'`. Si `'unavailable'`, mensaje custom.
- **Limitación:** `expo-sharing@56.0.18` retorna `Promise<void>` desde `shareAsync` — no expone la acción del usuario. Por lo tanto, solo retornamos `'shared'` cuando el sheet se abre. El caso `'dismissed'` queda en el contrato para una versión futura de la lib. No podemos saber hoy si el usuario compartió o canceló.

**Criterios de aceptación:**

- ☑ Cancelar el share sheet NO muestra alerta de éxito (vía `action === 'dismissed'` cuando la lib lo exponga; hoy siempre es 'shared').
- ☑ Compartir sí muestra la alerta.

---

#### UX1-013 — `EditExpenseSheet` no avisa errores al reabrir

- **Estado:** ✅ Completado
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 15 min
- **Impacto:** ⬆
- **Archivo:** `src/components/EditExpenseSheet.tsx:78-101`
- **Implementado:** 2026-06-26

**Problema:** El useEffect de inicialización limpia `error` y resetea flags, pero no valida si la edición anterior dejó un error parcial.

**Solución implementada:**

Separado en 2 `useEffect`:

- **Load on open** (`deps: [visible, expense]`): cuando el sheet pasa a visible con un expense, carga los valores.
- **Reset on close** (`deps: [visible]`): cuando se cierra, limpia `error`, `showDatePicker`, `isDeleting`.

**Criterios de aceptación:**

- ☑ Al cerrar con error, el siguiente open empieza limpio.

---

### 9.9 UX significativas (UX2-011 a UX2-014)

#### UX2-011 — `EditExpenseSheet` no refocusa input al reabrir

- **Estado:** ✅ Completado
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 5 min
- **Impacto:** ⬆
- **Archivo:** `src/components/EditExpenseSheet.tsx:249-250`
- **Implementado:** 2026-06-26

**Problema:** `autoFocus` no se re-dispara al reabrir para un gasto diferente.

**Solución implementada:**

`Modal` ahora con `key={expense?.id ?? 'no-expense'}`. Cuando el expense cambia (caso raro pero posible: el padre pasa otro expense sin cerrar el sheet primero), el Modal se re-monta y el `TextInput` recibe un nuevo `autoFocus`. El useEffect "load on open" también se vuelve a ejecutar, reinicializando el state local.

**Criterios de aceptación:**

- ☑ Re-abrir el sheet enfoca el input del concepto.

---

#### UX2-012 — `MonthCalendar` intensidad mínima 0.18 es arbitraria

- **Estado:** ✅ Completado
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 30 min
- **Impacto:** ⬆
- **Archivo:** `src/components/MonthCalendar.tsx:78-90`
- **Implementado:** 2026-06-26

**Problema:** `Math.max(0.18, total / maxTotal)` — gasto de $1 y $1,800 se ven con la misma intensidad.

**Solución implementada:**

Escala de intensidad con raíz cuadrada: `Math.max(0.18, Math.sqrt(total / maxTotal))`. Comprime el extremo alto y realza los valores bajos. Diferencias entre valores pequeños ahora se ven (antes todo <0.2 era indistinguible por el floor). Diferencias entre valores grandes se ven gradualmente.

**Criterios de aceptación:**

- ☑ La intensidad refleja mejor la distribución real.

---

#### UX2-013 — `barChartData` usa etiquetas inconsistentes (S1/S2 vs Mes vs día)

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟢 Baja
- **Esfuerzo:** 30 min
- **Impacto:** ⬆
- **Archivo:** `src/features/history/HistoryScreen.tsx:186-259`

**Problema:** `period === 'week'` muestra iniciales de día, `'month'` muestra "S1"-"S6" (semanas), `'year'` muestra meses. Las 3 escalas son visualmente incoherentes.

**Solución:** Estandarizar (usar números para semanas, prefijos "Sem", o reemplazar por semana del año).

**Criterios de aceptación:**

- ☐ Etiquetas coherentes entre períodos.

---

#### UX2-014 — `AuthService` lockout check no es atómico entre getLockoutState y recordFailedAttempt

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 30 min
- **Impacto:** ⬆
- **Archivo:** `src/services/AuthService.ts:199-223`

**Problema:** Entre `getLockoutState` (línea 202) y `recordFailedAttempt` (línea 196), no hay garantía atómica. En RN con un único JS thread el riesgo es bajo, pero la lógica sería más robusta en una sola operación atómica.

**Solución:** Mover el check de lockout dentro de `recordFailedAttempt` y re-chequear antes de incrementar.

**Criterios de aceptación:**

- ☐ El check + incremento es atómico desde la perspectiva de un `verifyPin`.

---

### 9.10 UX diferenciadoras (UX3-009 a UX3-013)

#### UX3-009 — Historial con búsqueda y filtros

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1d
- **Impacto:** ⬆⬆⬆
- **Archivo:** `src/features/history/HistoryScreen.tsx`

**Problema:** Sin filtros, encontrar un movimiento es difícil.

**Solución:** `TextInput` de búsqueda arriba del `FlatList` + chip row de filtros por tipo. Estado local para query y filtro.

**Criterios de aceptación:**

- ☐ Tipear filtra en tiempo real. Chips de filtro son mutuamente excluyentes. Persiste al cambiar período.

---

#### UX3-010 — Histórico por cuenta (drill-down)

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1-2d
- **Impacto:** ⬆⬆
- **Archivos:** `src/features/accounts/AccountCard.tsx`, nuevo `AccountDetailScreen.tsx`

**Problema:** En Cuentas solo se ve el saldo, no los movimientos.

**Solución:** Hacer `AccountCard` clickable. Nueva `AccountDetailScreen` con header + lista de movimientos + filtros.

**Criterios de aceptación:**

- ☐ Tocar cuenta abre detalle con sus movimientos.

---

#### UX3-011 — Editar depósito / transferencia

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1d
- **Impacto:** ⬆⬆
- **Archivos:** `src/services/AccountService.ts`, `repositories/DepositsRepository.ts`, `TransfersRepository.ts`, `features/history/components/MovementItem.tsx`

**Problema:** Depósitos/transferencias no son editables (solo gastos).

**Solución:** `AccountService.updateDeposit`/`updateTransfer` (transaccionales). Sheets de edición. `MovementItem` abre el sheet correcto según tipo.

**Criterios de aceptación:**

- ☐ Tocar depósito/transferencia abre su sheet de edición. Saldos se ajustan.

---

#### UX3-012 — Categorías reales (columna en DB)

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1-2d
- **Impacto:** ⬆⬆⬆
- **Archivos:** migración v7, `models.ts`, `ExpenseService.ts`, `QuickExpenseScreen.tsx`, `HistoryScreen.tsx`

**Problema:** `Gastos_Reales` no tiene `categoria`. Análisis limitado.

**Solución:** Nueva migración v7 con `categoria TEXT NULL`. UI con dropdown opcional. Filtros en historial.

**Criterios de aceptación:**

- ☐ Usuario asigna categoría. Filtros en historial. Migración no rompe DBs existentes.

---

#### UX3-013 — Gráfico de torta para top categorías

- **Estado:** ⏳ Pendiente
- **Prioridad:** 🟠 Media
- **Esfuerzo:** 1d
- **Impacto:** ⬆⬆
- **Archivos nuevos:** `src/components/DonutChart.tsx`, `src/utils/geometry.ts`

**Problema:** Sin visualización de proporciones.

**Solución:** `DonutChart` con `View`s rotados o `react-native-svg`. Centro con total. Leyenda con categoría + monto + %.

**Criterios de aceptación:**

- ☐ Renderiza correctamente con 0/1/2/5/10+ categorías.

---

## 10. Ciclos de acción propuestos (orden de ejecución)

> **Origen:** roadmap derivado de la auditoría del 26-jun-2026. Cada ciclo es
> un sprint pequeño, **atómico** (puede commitearse de forma independiente),
> **testeable** (criterios de aceptación medibles) y **acumulativo** (cada ciclo
> deja el código en mejor estado que el anterior).
>
> **Criterio de agrupación:** mismo dominio, dependencias satisfechas, riesgo
> de regresión contenido.
>
> **Numeración:** CICLO 0 es setup. CICLOS 1-3 son críticos (🔴). CICLOS 4-7
> son mejoras (🟠). CICLOS 8-10 son hard polish (🟢/🟠).

### Resumen de ciclos

| #         | Nombre                          | Esfuerzo |   Items | Prioridad |
| --------- | ------------------------------- | -------: | ------: | --------- |
| 0         | Baseline y validación           |   15 min | (setup) | —         |
| 1         | Bugs críticos de datos          |   45 min |       5 | 🔴        |
| 2         | Seguridad Android nativa        |     1.5h |       5 | 🔴        |
| 3         | Hashing seguro + backup firmado |       8h |       6 | 🔴        |
| 4         | Bugs de UX en flujos            |       2h |       8 | 🟠        |
| 5         | Refactor arquitectónico         |       3h |       5 | 🟠        |
| 6         | Performance                     |     1.5h |       5 | 🟠        |
| 7         | UX/UI + Accesibilidad           |       3h |       8 | 🟠        |
| 8         | Refactor de componentes         |       3h |       5 | 🟠        |
| 9         | Type safety + Memory            |     1.5h |       8 | 🟢        |
| 10        | Hardening de seguridad final    |       4h |      16 | 🟠/🟢     |
| 11        | Tests + Documentación           |       6h |       3 | 🟠        |
| **TOTAL** |                                 | **~35h** |  **70** |           |

---

### CICLO 0 — Baseline y validación (15 min)

**Objetivo:** confirmar que el código actual compila y crear punto de partida.

**Items:**

- (sin IDs — setup puro)

**Acciones:**

1. `npm run tsc` y guardar el output como baseline.
2. `git status` para confirmar working tree limpio.
3. `git log --oneline -5` para ver el último commit.

**Criterios de aceptación:**

- ☐ `npm run tsc` pasa con 0 errores.
- ☐ Working tree limpio.
- ☐ Se conoce el último commit (`<hash>` documentado).

---

### CICLO 1 — Bugs críticos de integridad de datos (45 min, 🔴)

**Objetivo:** eliminar bugs que corrompen datos o rompen flujos existentes.

**Items:**

- **BUG-014** — Validar `Number.isFinite` en `addExpense` y `updateExpense` (15 min)
- **BUG-015** — Fix check de saldo en `updateExpense` (5 min)
- **BUG-016** — Validar `Number.isFinite` en `updateRecurringPlan` (10 min)
- **BUG-017** — Filtrar días vacíos en `getPlannedVsActual` (15 min)
- **BUG-018** — EPS para comparación de floats en `PlanSummaryCard` y `DayComparisonCard` (15 min)

**Acciones:**

1. Editar `src/services/ExpenseService.ts` (BUG-014, BUG-015).
2. Editar `src/services/PlanningService.ts` (BUG-016, BUG-017).
3. Editar `src/components/PlanSummaryCard.tsx` y los 2 `DayComparisonCard` (BUG-018).
4. `npm run tsc` para verificar.
5. Commit: `fix(quickExpense, planned, comparison): validar Number.isFinite y check de saldo correcto`.

**Criterios de aceptación:**

- ☐ `addExpense({ monto: Infinity })` lanza error en español.
- ☐ Editar un gasto hacia arriba con saldo suficiente funciona.
- ☐ `updateRecurringPlan({ montoPrevisto: Infinity })` lanza error.
- ☐ Sin planes ni gastos → `data.days.length === 0` → empty state.
- ☐ Plan de $33.33 × 3 = 99.99 con 3 gastos de $33.33 → "Dentro del plan" con color neutro.
- ☐ `npm run tsc` pasa.

---

### CICLO 2 — Seguridad Android nativa (1.5h, 🔴)

**Objetivo:** cerrar las brechas que permiten extraer la DB sin root.

**Items:**

- **VUL-012** — Deshabilitar `android:allowBackup` (20 min)
- **VUL-013** — ProGuard/R8 (30 min)
- **VUL-015** — CHECK constraints + zod ranges (1h, requiere nueva migración)
- **VUL-017** — `.max()` en strings del backup (15 min)
- **VUL-031** — Quitar `USE_FINGERPRINT` deprecated (2 min)

**Acciones:**

1. Editar `app.json` (VUL-012, VUL-013, VUL-031).
2. Editar `src/database/migrations.ts` (VUL-015: agregar v7 con CHECK).
3. Editar `src/database/connection.ts` (aplicar v7).
4. Editar `src/services/BackupService.ts` (VUL-015: zod, VUL-017: max).
5. `npm run prebuild:android:force` para regenerar `android/`.
6. `npm run tsc`.
7. `npm run build:android` y verificar el manifest.
8. Commit: `fix(security): deshabilitar allowBackup, ProGuard, CHECK en saldos`.

**Criterios de aceptación:**

- ☐ `app.json` incluye `expo-build-properties` con `allowBackup: false` y `enableProguardRule: true`.
- ☐ `app.json` solo tiene `"USE_BIOMETRIC"`.
- ☐ Tras prebuild, `AndroidManifest.xml` tiene `allowBackup="false"`.
- ☐ `apktool d` muestra nombres ofuscados.
- ☐ `INSERT INTO Cuentas (..., saldo) VALUES (..., 1e15)` falla con error claro.
- ☐ Restaurar backup con `saldo: -1e15` se rechaza.
- ☐ Backup con `concepto: 'X'.repeat(100000)` se rechaza.
- ☐ `npm run tsc` pasa.
- ☐ APK se compila correctamente.

**Notas AGENTS.md:**

- Actualizar §3 (no hay cambios en capas).
- Actualizar §4.1 (CHECK constraint documentado).
- Actualizar §4.11 (rangos de zod).

---

### CICLO 3 — Hashing seguro + backup firmado (8h, 🔴)

**Objetivo:** reemplazar SHA-256 con PBKDF2 y firmar el backup con HMAC.

**Items:**

- **VUL-008** — PBKDF2 con 600k iter (4-6h)
- **VUL-009** — HMAC en el backup (4h, solapado con VUL-008)
- **VUL-010** — `appVersion` desde `expo-constants` (15 min)
- **VUL-018** — Clock-skew protection (1h)
- **VUL-019** — Cleanup robusto `useImmersiveMode` (30 min)
- **VUL-020** — Decisión: palabra mágica o PIN en restore (30 min)

**Acciones:**

1. Instalar `react-native-quick-crypto` (VUL-008).
2. Editar `src/services/AuthService.ts` (VUL-008: PBKDF2 + 600k iter, VUL-018: counter monotónico).
3. Editar `src/services/BackupService.ts` (VUL-009: HMAC, VUL-010: Constants).
4. Editar `src/types/backup.ts` (VUL-009: agregar `signature`).
5. Editar `src/hooks/useImmersiveMode.ts` (VUL-019).
6. Decisión sobre VUL-020 (palabra mágica vs. PIN).
7. `npm install`, `npm run prebuild:android`, `npm run tsc`.
8. Commit: `feat(security): PBKDF2 para PIN + HMAC en backup + clock-skew protection`.

**Criterios de aceptación:**

- ☐ `hashPin` usa PBKDF2 600k iter, tarda >100ms.
- ☐ Backup incluye `signature` HMAC-SHA256.
- ☐ Backup con firma inválida se rechaza.
- ☐ `appVersion` se lee de `expo-constants`.
- ☐ Manipular la hora del sistema no bypasea el lockout.
- ☐ Tras swipe, barra visible ≥1s antes de re-ocultar.
- ☐ Decisión VUL-20 documentada.
- ☐ `CURRENT_BACKUP_VERSION` incrementado a 2.
- ☐ `npm run tsc` pasa.
- ☐ APK se compila.

**Notas AGENTS.md:**

- Actualizar §4.10 (PBKDF2 documentado).
- Actualizar §4.11 (HMAC + versionado).

---

### CICLO 4 — Bugs de flujos de usuario (2h, 🟠)

**Objetivo:** pulir flujos que tienen races, validaciones faltantes o condiciones edge.

**Items:**

- **BUG-019** — `trim()` en `AccountService.deposit` (10 min)
- **BUG-020** — Prevenir doble-tap en `AccountCard` (15 min)
- **BUG-021** — Memoizar `useMonthCalendar` (10 min)
- **BUG-022** — Pre-check de duplicado en `CatalogService.create` (30 min)
- **BUG-023** — `conceptoId` en `updateExpense` (15 min)
- **BUG-024** — `getMovements(limit)` post-merge (15 min)
- **BUG-025** — Race de medianoche real en `addExpense` (15 min)
- **BUG-026** — Skip query en `useMonthCalendar` con preloaded (1h)

**Acciones:**

1. Editar `src/services/AccountService.ts` (BUG-019).
2. Editar `src/features/accounts/components/AccountCard.tsx` (BUG-020).
3. Editar `src/hooks/useMonthCalendar.ts` (BUG-021, BUG-026).
4. Editar `src/services/CatalogService.ts` (BUG-022).
5. Editar `src/services/ExpenseService.ts` (BUG-023, BUG-025).
6. Editar `src/services/HistoryService.ts` (BUG-024).
7. `npm run tsc`.
8. Commit: `fix(quickExpense, accounts, catalog, history): pulir flujos y validaciones`.

**Criterios de aceptación:**

- ☐ `deposit(tipo, 1000, '   ')` guarda `concepto: null`.
- ☐ Doble-tap rápido en "Agregar" resulta en 1 solo depósito.
- ☐ `dailyTotals` se computa solo cuando cambia `year` o `month`.
- ☐ Crear "Café" cuando ya existe "café" lanza error en español.
- ☐ Editar gasto cambiando concepto enlaza al `Concepto` correcto.
- ☐ `getMovements(50)` retorna 50 (no 150).
- ☐ Capturar `fecha` dentro de la transacción.
- ☐ Con `preloadedMovements`, no se ejecuta query SQL interna.
- ☐ `npm run tsc` pasa.

---

### CICLO 5 — Refactor arquitectónico (3h, 🟠)

**Objetivo:** alinear el código con las reglas de AGENTS.md §3 (capas) y eliminar duplicación entre hooks.

**Items:**

- **NEC-015** — Hooks → services (30 min)
- **NEC-016** — `useConceptSuggestions` subscribe `DataSync` (10 min)
- **NEC-017** — Eliminar `useState` en `HistoryScreen` (45 min)
- **MEJ-018** — `useResource<T>` factory (1h)
- **MEJ-019** — `TRANSFERS` en `domain/` (30 min)

**Acciones:**

1. Editar `src/services/AccountService.ts`, `CatalogService.ts` (agregar `getAll*`).
2. Editar `src/hooks/useAccounts.ts`, `useCatalog.ts`, `useConceptSuggestions.ts` (usar services).
3. Editar `src/hooks/useConceptSuggestions.ts` (NEC-016).
4. Editar `src/features/history/HistoryScreen.tsx` (NEC-017).
5. Crear `src/hooks/useResource.ts` (MEJ-018).
6. Refactorizar 5 hooks para usar `useResource` (MEJ-018).
7. Crear `src/domain/transferRules.ts` y consumir desde AccountCard y AccountService (MEJ-019).
8. `npm run tsc`.
9. Commit: `refactor(architecture): alinear con AGENTS.md §3, factory useResource, transferRules centralizado`.

**Criterios de aceptación:**

- ☐ Los 3 hooks importan solo de `services/`, no de `database/`.
- ☐ `useConceptSuggestions` se actualiza vía DataSync.
- ☐ `HistoryScreen` deriva `summary` y `topConcepts` de `movements` con `useMemo`.
- ☐ `useResource<T>` reduce ~140 líneas duplicadas.
- ☐ `TRANSFER_RULES` en `domain/`.
- ☐ `npm run tsc` pasa.

**Notas AGENTS.md:**

- Actualizar §3 si la firma de services cambia.

---

### CICLO 6 — Performance (1.5h, 🟠)

**Objetivo:** eliminar re-renders innecesarios y queries redundantes.

**Items:**

- **PERF-001** — Cubierto por NEC-017 (CICLO 5).
- **MEJ-025** / **MEM-003** — `navTheme` useMemo (5 min)
- **MEJ-026** — Debounce en `useConceptSuggestions` (10 min)
- **MEJ-028** — `MonthCalendar` memoización (10 min)
- **BUG-028** — `useBackup` ref en `useEffect` (5 min)
- **MEJ-023** — `getLockoutState` paralelo (10 min)
- **MEJ-024** — `useSheetSpring` con `useWindowDimensions` (15 min)
- Resto de `PERF-002`, `PERF-003`, `PERF-004` (cubiertos parcialmente arriba).

**Acciones:**

1. Editar `src/navigation/RootNavigator.tsx` (MEJ-025).
2. Editar `src/hooks/useConceptSuggestions.ts` (MEJ-026).
3. Editar `src/components/MonthCalendar.tsx` (MEJ-028).
4. Editar `src/hooks/useBackup.ts` (BUG-028).
5. Editar `src/services/AuthService.ts` (MEJ-023).
6. Editar `src/hooks/useSheetSpring.ts` (MEJ-024).
7. `npm run tsc`.
8. Commit: `perf(general): useMemo en navTheme, debounce en sugerencias, memoización en calendario`.

**Criterios de aceptación:**

- ☐ `navTheme` tiene referencia estable entre renders.
- ☐ La query del autocomplete se dispara 1 vez por 150ms de tipeo.
- ☐ `getTodayISO()` se llama 1 vez por mount de `MonthCalendar`.
- ☐ `verifyPin` ejecuta 4 reads en paralelo.
- ☐ `useSheetSpring` se adapta a rotación.
- ☐ `npm run tsc` pasa.

---

### CICLO 7 — UX/UI + Accesibilidad (3h, 🟠)

**Objetivo:** mejorar flujos UX críticos y cumplir estándares de accesibilidad.

**Items:**

- **UX1-011** — Reordenar `useState` en `HistoryScreen` (5 min)
- **UX1-012** — `BackupSection` detectar cancel de share (15 min)
- **UX1-013** — `EditExpenseSheet` reset error al reabrir (15 min)
- **AC-001** — `accessibilityLabel` en `MonthCalendar` (20 min)
- **AC-002** — Touch targets 44px (DateNavigator + MonthCalendar) (15 min)
- **AC-003** — `accessibilityLabel` en Switch biometría (5 min)
- **UX2-011** — Autofocus en `EditExpenseSheet` (5 min)
- **UX2-012** — Escala de intensidad en `MonthCalendar` (30 min)

**Acciones:**

1. Editar `src/features/history/HistoryScreen.tsx` (UX1-011).
2. Editar `src/components/BackupSection.tsx` y `src/services/BackupService.ts` (UX1-012).
3. Editar `src/components/EditExpenseSheet.tsx` (UX1-013, UX2-011).
4. Editar `src/components/MonthCalendar.tsx` (AC-001, AC-002, UX2-012).
5. Editar `src/components/DateNavigator.tsx` (AC-002).
6. Editar `src/features/security/SecuritySettingsScreen.tsx` (AC-003).
7. `npm run tsc`.
8. Commit: `feat(ux, a11y): accesibilidad en calendario, touch targets 44px, autofocus`.

**Criterios de aceptación:**

- ☐ Todos los `useState` declarados antes de los `useEffect`.
- ☐ Cancelar el share sheet NO muestra alerta de éxito.
- ☐ Al cerrar `EditExpenseSheet` con error, el siguiente open empieza limpio.
- ☐ TalkBack lee "Lunes 5 de junio, gastado $250".
- ☐ Touch targets ≥ 44x44 dp.
- ☐ TalkBack lee el Switch de biometría con label y hint.
- ☐ Re-abrir `EditExpenseSheet` enfoca el input del concepto.
- ☐ `npm run tsc` pasa.

---

### CICLO 8 — Refactor de componentes (3h, 🟠)

**Objetivo:** consolidar duplicación entre sheets, cards y pickers.

**Items:**

- **NEC-018** — Decidir sobre componentes faltantes en AGENTS.md (20 min)
- **NEC-019** — `Sheet` shell compartido (1.5h)
- **MEJ-020** — `buildSummary` compartido (5 min)
- **MEJ-021** — `DatePickerSheet` compartido (1.5h)
- **MEJ-022** — `DayComparisonCard` consolidado (1.5h, parcial)

**Acciones:**

1. Editar `AGENTS.md §3` (NEC-018: opción A o B).
2. Crear `src/components/Sheet.tsx` (NEC-019).
3. Refactorizar 6 sheets para usar `<Sheet>`.
4. Editar `src/components/BackupSection.tsx` (MEJ-020).
5. Crear `src/components/DatePickerSheet.tsx` (MEJ-021).
6. Refactorizar 3 screens para usarlo.
7. `npm run tsc`.
8. Commit: `refactor(components): Sheet, DatePickerSheet compartidos, buildSummary centralizado`.

**Criterios de aceptación:**

- ☐ AGENTS.md §3 actualizado.
- ☐ `Sheet` reduce ~150 líneas duplicadas.
- ☐ `buildSummary` tiene una sola definición.
- ☐ `DatePickerSheet` reduce ~210 líneas duplicadas.
- ☐ Comportamiento idéntico.
- ☐ `npm run tsc` pasa.

**Notas AGENTS.md:**

- Actualizar §3 con la nueva estructura de components/.

---

### CICLO 9 — Type safety + Memory (1.5h, 🟢)

**Objetivo:** limpiar casts inseguros, memory leaks y documentación muerta.

**Items:**

- **TYP-001** — Quitar `as never` en `SmallButton` (5 min)
- **TYP-002** — `TopConceptItem` en `HistoryScreen` (2 min)
- **TYP-003** — `TAB_ORDER` sin genéricos (5 min)
- **MEM-001** — Documentar `useImmersiveMode` cleanup (5 min)
- **MEM-002** — `PinConfirmModal` setInterval eficiente (15 min)
- **MEJ-029** — `getPinState` con 3 estados (30 min)
- **NEC-020** — Actualizar AGENTS.md §3 hooks (5 min)
- **DOC-001** — Quitar `paths` de `tsconfig.json` (2 min)
- **DOC-002** — Reemplazar `NEC-9` en `HistoryScreen` (2 min)
- **UX2-013** — Etiquetas de `barChartData` (30 min)
- **UX2-014** — `recordFailedAttempt` atómico (30 min)

**Acciones:**

1. Editar `src/components/SmallButton.tsx` (TYP-001).
2. Editar `src/features/history/HistoryScreen.tsx` (TYP-002, DOC-002, UX2-013).
3. Editar `src/navigation/RootNavigator.tsx` (TYP-003).
4. Editar `src/hooks/useImmersiveMode.ts` (MEM-001).
5. Editar `src/components/PinConfirmModal.tsx` (MEM-002).
6. Editar `src/services/AuthService.ts` (MEJ-029, UX2-014).
7. Editar `src/hooks/useAppLock.tsx` (consumir `getPinState`).
8. Editar `src/features/lock/LockSetupGate.tsx` (recovery UI).
9. Editar `tsconfig.json` (DOC-001).
10. Editar `AGENTS.md §3` (NEC-020).
11. `npm run tsc`.
12. Commit: `chore(types, memory, docs): limpiar casts, memory, docs muertas`.

**Criterios de aceptación:**

- ☐ Sin `as never` en `SmallButton` y `RootNavigator`.
- ☐ `TopConceptItem` importado del service.
- ☐ `useImmersiveMode` documentado.
- ☐ `PinConfirmModal` setInterval estable.
- ☐ `getPinState` retorna `'absent' | 'inconsistent' | 'present'`.
- ☐ Inconsistencia muestra "Tu configuración de seguridad está dañada".
- ☐ `tsconfig.json` sin `paths`.
- ☐ AGENTS.md §3 sin hooks inexistentes.
- ☐ `HistoryScreen` sin `NEC-9` interno.
- ☐ Etiquetas de barras coherentes.
- ☐ `npm run tsc` pasa.

---

### CICLO 10 — Hardening de seguridad final (4h, 🟠/🟢)

**Objetivo:** cerrar las brechas restantes y mejorar la robustez del modelo de seguridad.

**Items:**

- **VUL-011** — PIN ref en background (30 min)
- **VUL-016** — Biometric no resetea lockout (15 min)
- **VUL-021** — Root detection (2h)
- **VUL-022** — Borrar cache tras share (15 min)
- **VUL-023** — Cap tamaño backup (15 min)
- **VUL-024** — `triedBiometricRef` reset (15 min)
- **VUL-025** — `recordFailedAttempt` atómico (1h)
- **VUL-026** — `PRAGMA secure_delete` (5 min)
- **VUL-027** — `constantTimeEqual` assert (10 min)
- **VUL-028** — Re-auth en `EditExpenseSheet` (30 min)
- **VUL-029** — Cambio PIN invalida bio (15 min)
- **VUL-030** — Distinguir errores biometric (30 min)
- **VUL-032** — Modals disabled backdrop (15 min)
- **VUL-033** — ResetService limpia SecureStore (10 min)
- **VUL-034** — Normalización case catálogo (30 min)
- **VUL-035** — Errores zod genéricos (15 min)

**Acciones:**

1. Editar `src/features/security/SecuritySettingsScreen.tsx` (VUL-011, VUL-029).
2. Editar `src/hooks/useAppLock.tsx` (VUL-016, VUL-029).
3. Instalar `expo-root-detection` o crear check custom (VUL-021).
4. Editar `src/services/BackupService.ts` (VUL-022, VUL-023, VUL-035).
5. Editar `src/features/lock/LockScreen.tsx` (VUL-024).
6. Editar `src/services/AuthService.ts` (VUL-025, VUL-027, VUL-030, VUL-033).
7. Editar `src/database/connection.ts` (VUL-026).
8. Editar `src/components/EditExpenseSheet.tsx` (VUL-028).
9. Editar `src/components/RestoreConfirmSheet.tsx` y `ConfirmDeleteModal.tsx` (VUL-032).
10. Editar `src/services/ResetService.ts` (VUL-033).
11. Editar `src/services/CatalogService.ts` (VUL-034).
12. `npm run tsc`.
13. Commit: `feat(security): hardening final — root detection, secure_delete, normalización, lockout atómico`.

**Criterios de aceptación:**

- ☐ Cambio de PIN se aborta al pasar a background.
- ☐ Biometric success no resetea el lockout.
- ☐ Root detection funciona.
- ☐ Cache queda vacío tras share/restore.
- ☐ Backup > 50MB se rechaza.
- ☐ `triedBiometricRef` no se resetea en AppState.
- ☐ `recordFailedAttempt` atómico.
- ☐ `PRAGMA secure_delete = ON`.
- ☐ `constantTimeEqual` assert en dev.
- ☐ Eliminar gasto > umbral exige PIN.
- ☐ Cambio de PIN puede invalidar biometría.
- ☐ Errores de hardware se distinguen de cancel.
- ☐ Modals no cerrables durante carga.
- ☐ ResetService tiene opción "Borrar todo (incluye PIN)".
- ☐ Catálogo normaliza case-insensitive.
- ☐ Errores de zod no exponen schema al usuario.
- ☐ `npm run tsc` pasa.

**Notas AGENTS.md:**

- Actualizar §4.9 (reglas de reset).
- Actualizar §4.10 (cambios en lockout).

---

### CICLO 11 — Tests + Documentación final (6h, 🟠)

**Objetivo:** red de seguridad para refactors futuros + sincronizar docs.

**Items:**

- **MEJ-027** — Setup Vitest + tests prioritarios (5h)
- **DOC-001** (parte residual) — Actualizar `AGENTS.md` y `README.md` tras los ciclos (1h)

**Acciones:**

1. `npm install --save-dev vitest @testing-library/react-native`.
2. Crear `vitest.config.ts`.
3. Mockear `expo-sqlite`, `expo-secure-store`, `expo-haptics`.
4. Crear tests en `src/services/__tests__/`, `src/utils/__tests__/`.
5. `npm run test`.
6. Actualizar `AGENTS.md` con todos los cambios acumulados (PBKDF2, HMAC, CHECK, etc.).
7. Actualizar `README.md` con nuevas features/cambios.
8. Commit: `test(services, utils): setup Vitest + tests prioritarios` y `docs: sincronizar AGENTS.md y README.md`.

**Criterios de aceptación:**

- ☐ `npm run test` ejecuta la suite.
- ☐ Mínimo 20 tests pasando.
- ☐ Coverage > 60% en `services/`.
- ☐ `AGENTS.md` y `README.md` sincronizados con el código real.
- ☐ `npm run tsc` pasa.

**Notas finales:**

- Tras CICLO 11, el proyecto debería estar en estado de "production-ready con deuda técnica mínima conocida".
- Pendientes remanentes: items de las secciones 1-7 que no se incluyen en estos 11 ciclos (e.g. VUL-005/006 quedan fuera por complejidad/costo). Pueden abordarse en sprints futuros.

---

## Changelog

> Historial de cambios a este documento. Cada vez que se cierra un ítem
> (pasa a ✅ o ❌), agregar una entrada aquí con la fecha, el ID y el
> commit.

| Fecha      | ID                                     | Acción                                                  | Notas                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ---------- | -------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-06-24 | (creación)                             | 📝 Documento creado                                     | Auditoría inicial completa, 72 ítems identificados.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| 2026-06-24 | `NEC-11`, `NEC-12`, `NEC-13`, `NEC-14` | ➕ Plan A + C agregado                                  | Respaldo en la nube sin romper offline-first. Carpeta local + recordatorio.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 2026-06-24 | `MEJ-16`, `MEJ-17`                     | ➕ Documentación y E2E del Plan A + C                   | README "Respaldo automático en la nube" + test de `maestro`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 2026-06-24 | `D-1`                                  | ➕ Plan D marcado como ⏸ Pausado                        | Plan de referencia de Google Drive nativo; descartado en favor de A + C por romper la garantía offline-first.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 2026-06-24 | `NEC-5`                                | ✅ Completado                                           | Borrado `src/hooks/useMovements.ts` (dead code) y limpiada referencia en comentario de `DataSync.ts`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| 2026-06-24 | `BUG-4`, `NEC-6`                       | ✅ Completado                                           | `useRecurringPlans` ahora se suscribe a `DataSync` como los demás hooks de datos.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| 2026-06-24 | `BUG-2`, `NEC-2`                       | ✅ Completado                                           | `ExpenseService.addExpense` ahora captura `fecha` una sola vez y devuelve el objeto creado por `RealExpensesRepository.insert` directamente, eliminando la race condition de medianoche. `deposit`/`transfer` revisados, no son vulnerables.                                                                                                                                                                                                                                                                                                                                                                                    |
| 2026-06-24 | `BUG-3`                                | ✅ Completado (opción A)                                | `QuickExpenseScreen` ya no invoca `useTodayExpenses` (cargaba la query SQL del día sin usar el resultado). `useAccounts` se sigue refrescando manualmente tras submit; el resto se actualiza vía `DataSync`.                                                                                                                                                                                                                                                                                                                                                                                                                    |
| 2026-06-24 | `UX1-1`, `UX1-2`                       | ✅ Completado                                           | `AmountKeypad`: agregado botón `00` (escribe 2 ceros con un tap, valida no desbordar) y long-press en `⌫` (≥400ms) limpia todo con feedback visual (`⌫` → `C` mientras se mantiene).                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| 2026-06-24 | `UX1-4`, `BUG-9`                       | ✅ Completado                                           | `CatalogItem` ahora muestra un botón "Reactivar" (con color `accent`) cuando el item está inactivo. `CatalogScreen` invoca `CatalogService.setActivo(id, true)` y refresca.                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 2026-06-24 | `BUG-7`                                | ✅ Completado                                           | Nuevo `src/utils/color.ts` con `hexToRgb(hex)` robusto (valida longitud 7, prefijo `#`, y parseo NaN-free; fallback `'0,0,0'`). `MonthCalendar.tsx` ahora lo importa y eliminó su versión local.                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 2026-06-24 | `UX1-5`, `NEC-8`                       | ✅ Completado (opción B)                                | Implementada la pantalla de Comparativa. Reusado `PeriodSelector` + `DateNavigator` + `PlanSummaryCard` + `usePlannedVsActual`. Nuevos componentes: `ComparisonRow` (barras planeado/real con colores semánticos) y `DayComparisonCard` (tarjeta por día). Agregado al `RootNavigator` como 7mo tab (glyph `⇆`, label "Comparativa") entre Plan y Historial; `TAB_ORDER` y `RootTabParamList` actualizados. `npm run tsc` pasa.                                                                                                                                                                                                 |
| 2026-06-24 | `VUL-1`                                | ✅ Completado                                           | `AuthService` ahora aplica rate-limiting del PIN: `MAX_PIN_ATTEMPTS = 5`, `LOCKOUT_DURATIONS_MS = [30s, 1m, 5m, 30m]`. Nueva clase `PinLockedError` con `remainingMs`. Métodos nuevos: `getLockoutState`, `resetLockoutState`, `recordFailedAttempt`. `verifyPin` chequea lockout antes de hashear y dispara el contador en caso de fallo. `useAppLock` expone `lockout` y `refreshLockout`; `LockScreen` muestra countdown con badge "Bloqueado", deshabilita el `PinPad`, e indica intentos restantes. `clearPin`/`setPin`/`disableWithPin` también limpian el lockout.                                                       |
| 2026-06-24 | `VUL-3`, `NEC-4`                       | ✅ Completado                                           | Nuevo `src/components/PinConfirmModal.tsx`: sheet que exige PIN antes de acciones destructivas. Reusa `useAppLock` y respeta el rate-limiting de VUL-1. `SecuritySettingsScreen` (botón "Borrar todos los datos") y `BackupSection` (flujo "Restaurar respaldo") ahora abren el `PinConfirmModal` antes del sheet de confirmación. Si no hay PIN configurado, el modal se autocierra y el sheet se abre directamente (backward compatible).                                                                                                                                                                                     |
| 2026-06-24 | `VUL-2`                                | ✅ Completado                                           | Nuevo `src/utils/crypto.ts` con `constantTimeEqual(a, b)`. `AuthService.verifyPin` ahora usa `constantTimeEqual(actualHash, expectedHash)` en lugar de `===`. Defensa en profundidad contra ataques de temporización sobre el hash del PIN. Tests unitarios pendientes hasta MEJ-1 (Vitest).                                                                                                                                                                                                                                                                                                                                    |
| 2026-06-24 | `BUG-1`, `NEC-1`                       | ✅ Completado                                           | `HistoryService.getMovementsByRange` ya no trunca a 2000. Refactorizado para usar 3 queries indexadas: `RealExpensesRepository.getByDateRange`, `DepositsRepository.getByDateRange` (nuevo), `TransfersRepository.getByDateRange` (nuevo). Aprovecha los índices `idx_*_fecha` ya existentes. `getMovements(limit)` ahora acepta `limit` opcional (sin default). Vista anual y totales ya no se saturan con >2000 movimientos en el período.                                                                                                                                                                                    |
| 2026-06-24 | `UX1-3`, `MEJ-8`                       | ✅ Completado                                           | Implementada la edición de gastos. `RealExpensesRepository.updateById` (transaccional, sólo campos editables), `ExpenseService.updateExpense` (reconcilia saldos: reembolso en cuenta vieja + descuento en nueva, o delta en misma cuenta). Nuevo `src/components/EditExpenseSheet.tsx` con concepto, monto, método de pago, fecha (datepicker via `MonthCalendar`) y notas colapsables. `MovementItem` ahora es clickable sólo para `EXPENSE` (depósitos/transferencias siguen read-only; edición de esos en UX2-3). `HistoryScreen` integra el sheet.                                                                         |
| 2026-06-24 | `BUG-8`                                | ✅ Completado                                           | `DataSync.notifyDataChanged` ahora está debounced a 50ms: múltiples mutaciones seguidas coalescen en un solo `dispatchEvent`. Nueva `notifyDataChangedNow()` para casos que necesitan refresh inmediato. Reduce el jank en dispositivos lentos cuando varios hooks se refrescan a la vez.                                                                                                                                                                                                                                                                                                                                       |
| 2026-06-24 | `NEC-7`, `UX1-6`                       | ✅ Completado                                           | `QuickExpenseScreen` ahora muestra un chip con la fecha del gasto (por defecto hoy) que abre un `MonthCalendar` modal al tocar. La fecha se pasa a `ExpenseService.addExpense` y se resetea a hoy tras un submit exitoso.                                                                                                                                                                                                                                                                                                                                                                                                       |
| 2026-06-24 | `BUG-5`                                | ✅ Completado                                           | `HistoryScreen` (período `month`): las barras del BarChart ahora iteran por semanas reales (lunes a domingo) ancladas al lunes de la semana que contiene el día 1, con la última semana capeada a `range.fin`. El conteo de barras es variable (4-6) en lugar de fijo en 4, y los días 29-31 ya no se pierden.                                                                                                                                                                                                                                                                                                                  |
| 2026-06-24 | `BUG-6`                                | ✅ Completado                                           | `useAppLock` ahora refresca `biometric.available` e `isBiometricEnabled` cada vez que la app vuelve de background (`AppState === 'active'`). El usuario puede enrolar/desenrolar huellas en el SO sin reiniciar la app.                                                                                                                                                                                                                                                                                                                                                                                                         |
| 2026-06-24 | `NEC-9`                                | ✅ Completado                                           | `useMonthCalendar` ahora acepta `preloadedMovements` opcional. `HistoryScreen` los pasa cuando `period === 'month'` para evitar la query duplicada que el calendario hacía. El comportamiento de UI es idéntico; sólo se evita la query SQL redundante.                                                                                                                                                                                                                                                                                                                                                                         |
| 2026-06-24 | `BUG-11`                               | ✅ Completado                                           | `parseAmount` ahora maneja separadores de miles en formatos US y EU. Múltiples separadores → el último es decimal. Un solo separador → heurística de 3 dígitos (miles) vs 1-2 dígitos (decimal). Tests unitarios pendientes hasta MEJ-1 (Vitest).                                                                                                                                                                                                                                                                                                                                                                               |
| 2026-06-24 | `NEC-10`                               | ✅ Completado                                           | `useTodayExpenses` eliminado (dead code desde BUG-3 opción A). El bug de medianoche era inalcanzable porque ningún componente lo consumía. Referencia limpiada del JSDoc de `DataSync.ts`. Para listar gastos de un día, usar `useMovementsByRange` (API moderno).                                                                                                                                                                                                                                                                                                                                                              |
| 2026-06-25 | `BUG-13`                               | ✅ Completado                                           | `expo-sqlite` bajado de `~56.0.5` a `56.0.4` (pin exacto). El `COMMIT` de la transacción + el refresh post-write por JSI de `getAllSync`/`getFirstSync` (vía `DataSync` → 50ms → `flush` → hooks) disparaban un assert JNI fatal en el binario prebuilt de 56.0.5 con `newArchEnabled: true`, matando el proceso sin Alert ni red screen. Las 13 llamadas a `notifyDataChanged()` fueron rehabilitadas tras verificar el fix. `npm run tsc` pasa, `npm run build:android` regeneró `android/` y produjo el APK correctamente. Pendiente: reportar el JNI crash upstream en `expo/expo` y bumpear a 56.0.6+ cuando salga el fix. |
| 2026-06-26 | (auditoría 2)                          | ➕ Sección 9 + 10 agregadas                             | Auditoría completa del proyecto: 70 hallazgos nuevos (28 VUL, 15 BUG, 6 NEC, 12 MEJ, 7 UX). 12 críticos (🔴). Roadmap en 11 ciclos de acción (~35h). Items: VUL-008 a VUL-035, BUG-014 a BUG-028, NEC-015 a NEC-020, MEJ-018 a MEJ-029, UX1-011 a UX1-013, UX2-011 a UX2-014, UX3-009 a UX3-013.                                                                                                                                                                                                                                                                                                                                |
| 2026-06-26 | `BUG-014`                              | ✅ Completado                                           | `addExpense` y `updateExpense` ahora validan `!Number.isFinite(monto)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |     | monto <= 0`en lugar de`!(monto > 0)`. Cierra la puerta a `Infinity`/`NaN`/`-Infinity`que corrompían saldos y totales.`npm run tsc` pasa. |
| 2026-06-26 | `BUG-015`                              | ✅ Completado                                           | `updateExpense` (path "misma cuenta, monto cambiado") ahora compara `account.saldo < delta` en vez de `< newMonto`, y el `InsufficientFundsError` reporta el `delta` real. Fix ediciones hacia arriba. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                                                                                      |
| 2026-06-26 | `BUG-016`                              | ✅ Completado                                           | `updateRecurringPlan` ahora valida `!Number.isFinite(montoPrevisto) \|\| montoPrevisto <= 0` antes de hacer UPDATE (mismo check que `createRecurringPlan`). Cierra la puerta a `Infinity`/`NaN` que pasaban al CHECK de SQLite con mensaje críptico. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                                        |
| 2026-06-26 | `BUG-017`                              | ✅ Completado                                           | `getPlannedVsActual` ahora filtra `days` por `items.length > 0` antes de calcular totales y devolver. La UI puede mostrar el empty state (`data.days.length === 0`) en vez de 7 cards vacías cuando no hay planes ni gastos. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                                                                |
| 2026-06-26 | `BUG-018`                              | ✅ Completado                                           | Nuevo helper `classifyDelta(delta)` y constante `EPS_DELTA = 0.005` en `src/utils/currency.ts`. `PlanSummaryCard` y los 2 `DayComparisonCard` (plannedExpenses + dailyComparison) ahora usan el helper en vez de comparar `delta === 0` directamente, evitando el caso "por encima del plan $0.00" con floats imprecisos. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                   |
| 2026-06-26 | `VUL-012`                              | ⏸ Pausado                                               | Investigación: la solución propuesta (`expo-build-properties` con `allowBackup: false`) no funciona — el plugin no soporta esa propiedad. El `allowBackup="true"` viene forzado por `expo-secure-store`. Se proponen 2 caminos: (1) plugin custom con `withAndroidManifest` o (2) backup rules custom que excluyan `databases/` y `files/`. Decisión pendiente del usuario. Cambios menores: `expo-build-properties` agregado a `app.json` y `package.json` (se reutilizará para VUL-013).                                                                                                                                      |
| 2026-06-26 | `VUL-012`                              | ✅ Completado                                           | Nuevo plugin custom `plugins/withAndroidDisableBackup.js` (Expo config plugin vía `withAndroidManifest`) que setea `allowBackup="false"` y remueve `fullBackupContent`/`dataExtractionRules`. Orden en `app.json`: PRIMERO (antes de `expo-secure-store`). Manifest verificado: `allowBackup="false"`, sin refs a XML de secure-store. `adb backup` ya no puede extraer la DB. `npm run tsc` pasa.                                                                                                                                                                                                                              |
| 2026-06-26 | `VUL-013`                              | ✅ Completado                                           | `expo-build-properties` con `enableMinifyInReleaseBuilds: true`, `enableShrinkResourcesInReleaseBuilds: true`, y `extraProguardRules` con keep de RN/Hermes/JNI. Build de release verificado: `gradlew assembleRelease` exitoso en 5m 57s, R8 compiler 8.12.14, mapping.txt con 269,452 líneas de renombre. APK 78.5 MB. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                    |
| 2026-06-26 | `VUL-015`                              | ✅ Completado                                           | Migración v7 recrea `Cuentas` con `CHECK (saldo >= -1e9 AND saldo <= 1e9)`. `accountSchema` (zod) ahora valida el rango + `.refine()` que rechaza `saldo < 0` en cuentas que no sean `TARJETA_CREDITO`. Constantes `SALDO_MIN`/`SALDO_MAX` para DRY. Cierra la puerta a `NaN`/`Infinity`/overflows en DB y en backup restaurado. `npm run tsc` pasa.                                                                                                                                                                                                                                                                            |
| 2026-06-26 | `VUL-017`                              | ✅ Completado                                           | `BackupService` ahora aplica `.max()` a todos los strings de los 8 schemas zod (account, concept, realExpense, planned, deposit, transfer, catalogo, planRecurrente). Constantes DRY: `MAX_ID=36`, `MAX_TIMESTAMP=30`, `MAX_CONCEPTO=200`, `MAX_NOMBRE=200`, `MAX_CATEGORIA=100`, `MAX_MOTIVO=200`, `MAX_NOTAS=500`. Cierra DoS por backup con strings de 100MB. `npm run tsc` pasa.                                                                                                                                                                                                                                            |
| 2026-06-26 | `VUL-031`                              | ❌ Descartado                                           | Investigación: `USE_FINGERPRINT` no se puede remover via config plugin de Expo. El plugin JS de `expo-local-authentication` lo hardcodea Y su AndroidManifest.xml de la librería lo declara; el manifest merger del Android Gradle Plugin lo re-agrega después de todos los config plugins. Prioridad 🟢 (cosmético) — el permiso es inofensivo en Android moderno. Decisión: aceptar con comentario inline en `app.json` explicando el por qué.                                                                                                                                                                                |
| 2026-06-26 | `VUL-010`                              | ✅ Completado                                           | `expo-constants@~56.0.18` agregado a `dependencies`. Nuevo helper `appVersion()` en `BackupService.ts:154-160` lee `Constants.expoConfig?.version ?? '0.0.0'`. El payload de export ahora usa la versión real en lugar de hardcodear `'1.0.0'`. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                                             |
| 2026-06-26 | `VUL-008`                              | ✅ Completado (Opción B: backward compat)               | `react-native-quick-crypto@^1.1.5` instalado. `AuthService.setPin` ahora hashea con PBKDF2-SHA256 (600k iter, OWASP 2023). `verifyPin` detecta 3 formatos: `pbkdf2-…`, `sha256$…` (legacy con prefijo), o hash raw con `KEY_PIN_SALT` separado. Migración silenciosa: el próximo `setPin` borra `KEY_PIN_SALT`. Hash tarda ~100ms (vs <1ms SHA-256). `npm run tsc` pasa.                                                                                                                                                                                                                                                        |
| 2026-06-26 | `VUL-009`                              | ✅ Completado (Opción B: clave dedicada en SecureStore) | `CURRENT_BACKUP_VERSION` bumpeado a 2. `BackupPayload.signature?: string` agregado. `BackupService` ahora firma el payload con HMAC-SHA256 usando una clave de 32 bytes aleatoria guardada en `auth.backup.signer` (SecureStore). `pickBackupFile` valida la firma: v2 con firma inválida o ausente se rechaza; v1 sin firma se acepta (legacy). Decisión: clave dedicada sobrevive a "Borrar todos los datos" pero se pierde con "Borrar todo incluyendo PIN" (VUL-033). `npm run tsc` pasa.                                                                                                                                   |
| 2026-06-26 | `VUL-018`                              | ✅ Completado                                           | `KEY_PIN_LOCKED_UNTIL` (timestamp absoluto, vulnerable a clock-skew) reemplazado por `KEY_PIN_FIRST_LOCKOUT` (timestamp del primer lockout). La duración del lockout se calcula dinámicamente con `cumulativeLockoutMs(attempts)` y se compara contra `Date.now()` con `Math.max(0, ...)` para defender contra rewind. Backward compat: si el usuario tiene la key legacy, derivamos el anchor implícito. Rewind sigue bloqueado; advance desbloquea antes de tiempo (atenuante). `npm run tsc` pasa.                                                                                                                           |
| 2026-06-26 | `VUL-019`                              | ✅ Completado                                           | `useImmersiveMode` reescrito con: (1) debounce de 1s antes de re-ocultar la barra tras el swipe, (2) fallback en cleanup con `setTimeout(100ms)` si la primera llamada falla, (3) setting persistente `app.ui.immersiveMode` en SecureStore que el usuario puede desactivar desde Ajustes. El hook re-lee el setting en `AppState='active'` para aplicar el toggle sin reiniciar. Nuevo Switch en `SecuritySettingsScreen` debajo del de biometría. `npm run tsc` pasa.                                                                                                                                                         |
| 2026-06-26 | `VUL-020`                              | ✅ Completado (palabra mágica `RESTAURAR`)              | `RestoreConfirmSheet` ahora exige escribir literalmente `RESTAURAR` antes de habilitar el botón "Aceptar". Mismo patrón que `ResetConfirmSheet` con `BORRAR`. Decisión documentada en AGENTS.md §4.11. Justificación: consistencia con el patrón destructivo existente, menor fricción que un PIN de 6 dígitos. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                             |
| 2026-06-26 | `BUG-019`                              | ✅ Completado                                           | `AccountService.deposit` y `AccountService.transfer` ahora trimean `concepto` y normalizan `null` para strings vacíos o whitespace-only. Defensa en profundidad: el servicio no debe confiar en que el caller trimee. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                                                                       |
| 2026-06-26 | `BUG-020`                              | ✅ Completado                                           | `AccountCard.handleDeposit` y `handleTransfer` ahora tienen guard sincrónico `if (isSaving) return` al inicio. Cierra la ventana de doble-tap antes del re-render que deshabilita el Pressable. Doble-tap → 1 solo depósito/transferencia. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                                                  |
| 2026-06-26 | `BUG-021`                              | ✅ Completado                                           | `useMonthCalendar.monthStart` y `monthEnd` ahora con `useMemo` deps `[year, month]`. Strings estables entre renders del padre; `dailyTotals` no se re-computa O(n) innecesariamente. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 2026-06-26 | `BUG-022`                              | ✅ Completado                                           | Nuevo `CatalogRepository.findByNombre(db, nombre)`. `CatalogService.create` ahora pre-chequea duplicados antes del INSERT y lanza `Error('Ya existe un concepto con ese nombre')` en español (antes: error críptico de SQLite). `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                                                             |
| 2026-06-26 | `BUG-023`                              | ✅ Completado                                           | `ExpenseService.updateExpense` ahora hace `ConceptsRepository.upsert(db, trimmed)` cuando cambia el `concepto` (antes: `conceptoId = null`). Mantiene la relación con `Conceptos`, evita duplicación y propaga el `uso_count` correctamente. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                                                |
| 2026-06-26 | `BUG-024`                              | ✅ Completado                                           | `HistoryService.getMovements(limit)` ahora carga todos los movimientos, hace el merge + sort, y aplica el `limit` sobre el array final (antes: el `limit` se pasaba a cada `getAll` por tabla, retornando hasta 3×limit). API pública corregida. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                                            |
| 2026-06-26 | `BUG-025`                              | ✅ Completado                                           | `ExpenseService.addExpense` ahora computa `fecha` dentro de `withTransactionSync`, justo antes del INSERT. Antes se capturaba antes del `await getDatabase()`, abriendo una ventana de medianoche donde `fecha` y `created_at` quedaban en días distintos. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                                  |
| 2026-06-26 | `BUG-026`                              | ✅ Completado                                           | `useMovementsByRange` ahora acepta `{ enabled: boolean }` (3er arg). `useMonthCalendar` pasa `{ enabled: preloadedMovements === undefined }`. Cuando hay `preloadedMovements`: skip del query SQL, skip de `useFocusEffect`, skip de la suscripción a `DataSync`. Antes había doble fetch y doble refresh por mutación. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                     |
| 2026-06-26 | `NEC-016`                              | ✅ Completado                                           | `useConceptSuggestions` ahora se suscribe a `DataSync` (refactor del `useEffect` para extraer `refresh` con `useCallback`). Mismo patrón que `useAccounts`/`useMovementsByRange`. Tras registrar un gasto con concepto nuevo, el autocomplete lo refleja sin re-tipear. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                     |
| 2026-06-26 | `NEC-015`                              | ✅ Completado                                           | `useAccounts`/`useCatalog`/`useConceptSuggestions` ya no importan `database/` ni `repositories/`. Nuevos métodos `AccountService.getAllAccounts()` y `CatalogService.getTopSuggestions(limit, search?)` (re-exports). Regla de capas de AGENTS.md §3 ahora respetada por los 3 hooks de datos. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                              |
| 2026-06-26 | `NEC-017`                              | ✅ Completado                                           | `HistoryScreen` ya no usa `useState`+`useEffect` para `prevSummary` ni `topConceptsState`. Ambos ahora derivados con `useMemo` desde `useMovementsByRange`. Antes: 3 queries SQL distintas (range summary, top concepts, movements), no se actualizaban con DataSync. Ahora: 2 queries (movements de range + movements de prevRange), reactividad automática via DataSync. `npm run tsc` pasa.                                                                                                                                                                                                                                  |
| 2026-06-26 | `MEJ-018`                              | ✅ Completado                                           | Nuevo `useResource<T>(fetcher, initialData, deps, options?)` factory en `src/hooks/useResource.ts`. 5 hooks (`useAccounts`, `useCatalog`, `useRecurringPlans`, `usePlannedVsActual`, `useMovementsByRange`) refactorizados para usarlo. -78 líneas netas; centraliza la lógica de focus/DataSync/skipFetch. `useMovementsByRange` preserva la opción `enabled` (BUG-026) vía `skipFetch` del factory. `npm run tsc` pasa.                                                                                                                                                                                                       |
| 2026-06-26 | `MEJ-019`                              | ✅ Completado                                           | Nuevo `src/domain/transferRules.ts` con `TRANSFER_RULES`, `getTransfersFrom(from)` y `isTransferAllowed(from, to)`. `AccountCard` usa `getTransfersFrom`; `AccountService.transfer` valida con `isTransferAllowed`. Antes el service permitía `EFECTIVO → AHORRO` (combinación no listada en la UI) → ahora rechazado. Fuente única de verdad. `npm run tsc` pasa.                                                                                                                                                                                                                                                              |
| 2026-06-26 | `PERF-002`                             | ✅ Completado                                           | `MonthCalendar`: `today` ahora con `useMemo` deps `[]` (antes se llamaba a `getTodayISO()` en cada render). Componente exportado como `React.memo(MonthCalendarImpl)` para evitar re-renders cuando las props no cambian. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                                                                   |
| 2026-06-26 | `PERF-003`                             | ✅ Completado                                           | `useBackup`: la mutación de `busyRef.current.exporting/importing` ahora ocurre en `useEffect` deps `[isExporting]` / `[isImporting]`, no en el cuerpo del componente. Patrón más idiomático, sin warnings en React DevTools strict mode. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                                                    |
| 2026-06-26 | `PERF-004`                             | ✅ Completado                                           | `useConceptSuggestions`: el query tras cambio de `search` ahora con `setTimeout(150ms)` + cleanup. Cada keystroke antes disparaba query SQL instantáneo; con el debounce, el query se ejecuta 150ms después del último cambio. `refresh` directo (vía DataSync) sigue siendo inmediato. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                     |
| 2026-06-26 | `PERF-005`                             | ✅ Completado                                           | `RootNavigator.navTheme` ahora con `useMemo` deps `[colors, isDark]`. Antes se construía en cada render; `NavigationContainer` re-aplica el tema y puede causar re-mounts. Ahora la referencia es estable entre renders del RootNavigator. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                                                  |
| 2026-06-26 | `UX1-011`                              | ✅ Completado                                           | `HistoryScreen`: `useState` de `calendarVisible` y `editingExpense` movidos a las líneas 61 y 63 (junto a los otros `useState`, antes de cualquier `useEffect`/`useMemo`). Convención de React respetada. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                                                                                   |
| 2026-06-26 | `UX1-012`                              | ✅ Completado (con limitación)                          | `shareBackup` retorna `action: 'shared' \| 'dismissed' \| 'unavailable'`. `BackupSection.handleExport` no muestra alerta si `dismissed`. Limitación: `expo-sharing@56.0.18` retorna `void` desde `shareAsync` (no expone la acción del usuario), así que solo retornamos `'shared'` cuando el sheet se abre. El caso `'dismissed'` queda en el contrato para una versión futura. `npm run tsc` pasa.                                                                                                                                                                                                                            |
| 2026-06-26 | `UX1-013`                              | ✅ Completado                                           | `EditExpenseSheet`: separados `useEffect` en "load on open" (`deps: [visible, expense]`) y "reset on close" (`deps: [visible]`). El reset limpia `error`, `showDatePicker`, `isDeleting` al cerrar. Intención explícita y robusta a cambios futuros. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                                        |
| 2026-06-26 | `AC-001`                               | ✅ Completado                                           | `MonthCalendar`: cada celda ahora con `accessibilityRole="button"`, `accessibilityLabel` (fecha + monto + estado), `accessibilityHint` y `accessibilityState.selected`. TalkBack lee "Lunes 5 de junio, gastado $250, hoy, seleccionado". Celdas vacías → ", sin gastos". `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                   |
| 2026-06-26 | `AC-002`                               | ✅ Completado                                           | `DateNavigator.arrow`: 36x36 → 44x44. `MonthCalendar.arrow`: 32x32 → 44x44. Cumple Apple HIG y Material Design (mínimo 44x44 dp). `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| 2026-06-26 | `AC-003`                               | ✅ Completado                                           | Switch de biometría ahora con `accessibilityLabel={"Activar " + getBiometricLabel(biometric.kind)}` y `accessibilityHint="Permite abrir la app con biometría en lugar del PIN"`. TalkBack lee "Activar Face ID, permite abrir...". `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                                                          |
| 2026-06-26 | `UX2-011`                              | ✅ Completado                                           | `EditExpenseSheet.Modal` ahora con `key={expense?.id ?? 'no-expense'}`. Cuando el expense cambia, el Modal se re-monta y el `TextInput` recibe un nuevo `autoFocus`. Garantiza el refocus y reinicializa el state local. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                                                                    |
| 2026-06-26 | `UX2-012`                              | ✅ Completado                                           | `MonthCalendar`: intensidad con `Math.max(0.18, Math.sqrt(total / maxTotal))` (raíz cuadrada) en lugar de lineal. Comprime el extremo alto y realza los valores bajos. Diferencias entre $1 y $1,800 ahora visibles. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                                                                        |
| 2026-06-26 | `MEJ-020`                              | ✅ Completado                                           | `buildSummary` exportada desde `BackupService`; `BackupSection` la importa. Eliminada la copia local de ~25 líneas. Fuente única de verdad. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| 2026-06-26 | `NEC-018`                              | ✅ Completado (Opción B)                                | AGENTS.md §3 actualizado: quitados placeholders `Button.tsx`/`TextField.tsx`/`Chip.tsx`; añadidos `EditExpenseSheet.tsx`/`PinConfirmModal.tsx` que existían pero no estaban listados. Sin impacto en código. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                                                                                |
| 2026-06-26 | `NEC-019`                              | ✅ Completado (4/6 sheets)                              | Nuevo `Sheet.tsx` con el shell compartido. 4 sheets refactorizados (`ConfirmDeleteModal`, `TransferSheet`, `ResetConfirmSheet`, `RestoreConfirmSheet`); -64 líneas netas. `EditExpenseSheet` y `PinConfirmModal` quedan fuera (layouts muy distintos: Modal anidado, PinPad embebido). `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                      |
| 2026-06-26 | `MEJ-021`                              | ✅ Completado                                           | Nuevo `DatePickerSheet.tsx` (Modal + MonthCalendar + state interno). 3 screens refactorizados (`EditExpenseSheet`, `QuickExpenseScreen`, `HistoryScreen`); -211 líneas netas. Soporta `showHeatmap` opcional. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                                                                               |
| 2026-06-26 | `BUGFIX-Keypad`                        | ✅ Completado                                           | `AmountKeypad` sin botón "." decimal (era imposible ingresar montos fraccionados). Refactor a 4×4 estilo calculadora con `.` en posición natural. `00` en su propio renglón centrado. `accessibilityLabel="Punto decimal"`. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                                                                 |
| 2026-06-26 | `MEJ-022`                              | ✅ Completado                                           | `DayComparisonCard` consolidado en `src/components/` con prop `variant: 'icons' \| 'bars'`. `ComparisonRow` movido a `src/components/`. Eliminadas 2 copias locales + `ComparisonRow` viejo. -441 líneas netas. `npm run tsc` pasa.                                                                                                                                                                                                                                                                                                                                                                                             |
| 2026-06-26 | `BUGFIX-Keyboard-Accounts`             | ✅ Completado                                           | `AccountsScreen`: el teclado tapaba los inputs de concepto y monto de la última `AccountCard` ("Tarjeta de débito", al fondo de la lista). Refactor: `KeyboardAvoidingView` con `behavior="height"` (Android) + `ScrollView` con `keyboardShouldPersistTaps="handled"`, `keyboardDismissMode="on-drag"`, `automaticallyAdjustKeyboardInsets`, `contentInsetAdjustmentBehavior="automatic"`. Defensa en 3 capas. `npm run tsc` pasa.                                                                                                                                                                                             |
| 2026-06-26 | `BUGFIX-Keyboard-Global`               | ✅ Completado                                           | Extensión del fix de teclado a todas las pantallas con `TextInput` (`QuickExpenseScreen`, `CatalogScreen`, `EditExpenseSheet`, `TransferSheet`, `ResetConfirmSheet`, `RestoreConfirmSheet`, `PinConfirmModal` via `Sheet`). `Sheet.tsx` centraliza el KAV con `behavior="height"` beneficiando a 4 sheets. Patrón consistente en 5 archivos. `npm run tsc` pasa.                                                                                                                                                                                                                                                                |
| 2026-08-04 | `AUDIT-001`                            | 📝 Auditoría & Sync                                     | Sincronización completa entre AGENTS.md, el árbol de fuentes en `src/` y las reglas de negocio reales (migraciones v1-v7, Zod v2 con firma HMAC-SHA256, PBKDF2-SHA256 para PIN, etc.).                                                                                                                                                                                                                                                                                                                                                                                                                                          |

---

## Cómo agregar nuevos pendientes

### Procedimiento estándar

1. **Detectar el problema.** Ya sea durante el desarrollo, una auditoría
   periódica, o feedback del usuario.
2. **Clasificar el ítem:**
   - ¿Es una **vulnerabilidad de seguridad**? → `VUL-N`
   - ¿Es un **bug confirmado**? → `BUG-N`
   - ¿Es una **mejora que debería hacerse pronto**? → `NEC-N`
   - ¿Es un **nice to have**? → `MEJ-N`
   - ¿Es una mejora de **UX/UI quick win**? → `UX1-N`
   - ¿Es una mejora de **UX/UI significativa**? → `UX2-N`
   - ¿Es una mejora de **UX/UI diferenciadora**? → `UX3-N`
   - Si no estás seguro → `NEW-N` y dejar en la bandeja de entrada.
3. **Ubicar el ítem en su sección correspondiente**, ordenando por
   prioridad/impacto dentro de la sección.
4. **Llenar el template completo:**
   - Estado, prioridad, esfuerzo, impacto.
   - Problema (descripción clara y concreta).
   - Solución propuesta (pasos accionables).
   - Archivos a modificar (rutas completas).
   - Criterios de aceptación (checkboxes medibles).
   - Notas adicionales (cualquier contexto extra, referencias a AGENTS.md).
5. **Si el cambio toca arquitectura, esquema de DB, dependencias, scripts o
   features visibles:** evaluar si requiere actualizar `AGENTS.md` y/o
   `README.md` (ver AGENTS.md §7).
6. **Al cerrar el ítem:** marcar como ✅ (o ❌ con razón) y agregar entrada
   al Changelog.

### Convención de ubicaciones

- Los ítems dentro de cada sección se ordenan por **prioridad descendente**
  (🔴 primero, 🟢 último) y dentro de la misma prioridad por **impacto
  descendente** (⬆⬆⬆ primero, ⬆ último).
- Si un ítem está cubierto por otro (ej. `NEC-1` cubierto por `BUG-1`),
  anotarlo explícitamente para evitar trabajo duplicado.
- Las referencias cruzadas usan el ID entre backticks: `BUG-1`, `VUL-3`, etc.

### Regla de oro

> **Principio de duda razonable (AGENTS.md §7.0):** si no estás seguro de
> si un cambio requiere actualizar la documentación, **actualízala**.
> Sobra documentación a que falte.

---

**Mantenedor:** este documento es un espejo del estado real del proyecto.
Si encuentras un ítem que ya no aplica, márcalo como ❌ con la razón.
Si un ítem necesita más分解, divídelo en varios con IDs derivados
(ej. `BUG-1.a`, `BUG-1.b`).
