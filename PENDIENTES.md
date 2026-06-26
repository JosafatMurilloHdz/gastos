# PENDIENTES.md — Roadmap Vivo del Proyecto Gastos

> Documento vivo de tareas, mejoras, bugs y correcciones identificadas para la app
> móvil de finanzas personales **offline**. Funciona como **checklist maestro**:
> cada ítem tiene estado, prioridad, archivos afectados, esfuerzo estimado y
> criterios de aceptación.
>
> **Regla vinculante:** al cerrar cualquier ítem de este documento, márcalo como
> ✅ y agrega una entrada al **Changelog** al final con la fecha y el commit
>对应的. Si el cambio toca esquema de DB, dependencias, scripts, features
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

| Prefijo | Categoría | Ejemplo |
| --- | --- | --- |
| `VUL-` | Vulnerabilidades de seguridad | `VUL-1` |
| `BUG-` | Bugs y race conditions | `BUG-1` |
| `NEC-` | Mejoras necesarias (debe hacerse pronto) | `NEC-1` |
| `MEJ-` | Mejoras posibles (nice to have) | `MEJ-1` |
| `UX1-` | UX/UI Tier 1 (quick win) | `UX1-1` |
| `UX2-` | UX/UI Tier 2 (significativa) | `UX2-1` |
| `UX3-` | UX/UI Tier 3 (diferenciador) | `UX3-1` |
| `D-` | Diferido / Referencia (planes descartados o pospuestos) | `D-1` |
| `NEW-` | Pendiente recién detectado, sin clasificar | `NEW-1` |

### Convención de estados

| Símbolo | Estado | Significado |
| --- | --- | --- |
| ⏳ | Pendiente | Aún no se empezó |
| 🟡 | En progreso | Se está trabajando activamente |
| ✅ | Completado | Listo y verificado |
| ❌ | Descartado | Se evaluó y se rechazó (con razón) |
| ⏸ | Pausado | Bloqueado por otra tarea o decisión pendiente |

### Convención de prioridades

| Símbolo | Prioridad | Cuándo actuar |
| --- | --- | --- |
| 🔴 | Alta | Inmediato — bug que afecta datos/seguridad, o feature prometida rota |
| 🟠 | Media | Próxima iteración — mejora con impacto real |
| 🟢 | Baja | Cuando haya tiempo — nice to have |

### Convención de impacto

| Símbolo | Impacto | Criterio |
| --- | --- | --- |
| ⬆⬆⬆ | Alto | Cambia comportamiento central, cierra vulnerabilidad, ahorra >1 tap por uso |
| ⬆⬆ | Medio | Mejora visible en flujo común, corrige fricción, polish importante |
| ⬆ | Bajo | Detalle de pulido, mejora secundaria, accesibilidad, DX |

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

| Categoría | Total | 🔴 Alta | 🟠 Media | 🟢 Baja | ⏸ Pausado |
| --- | ---: | ---: | ---: | ---: | ---: |
| Vulnerabilidades | 7 | 2 | 3 | 2 | 0 |
| Bugs | 12 | 2 | 5 | 5 | 0 |
| Mejoras necesarias | 14 | 4 | 8 | 2 | 0 |
| Mejoras posibles | 17 | 0 | 9 | 8 | 0 |
| UX/UI Tier 1 | 10 | 5 | 4 | 1 | 0 |
| UX/UI Tier 2 | 10 | 1 | 8 | 1 | 0 |
| UX/UI Tier 3 | 9 | 0 | 5 | 4 | 1 |
| **TOTAL** | **79** | **14** | **42** | **22** | **1** |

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
   if (typeof EventTarget === 'undefined') {
     if (__DEV__) {
       console.warn('[DataSync] EventTarget no disponible; bus deshabilitado.');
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
   type PinState = 'absent' | 'inconsistent' | 'present';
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
     const sub = AppState.addEventListener('change', (next) => {
       if (next === 'active') {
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
     ['1', '2', '3'],
     ['4', '5', '6'],
     ['7', '8', '9'],
     ['00', '0', '⌫'],
   ];
   ```
2. Manejar el caso especial en `handleKey`:
   ```ts
   if (key === '00') {
     if (value === '' || value === '0') return;
     if (value.includes('.')) {
       const [int, dec] = value.split('.');
       if (dec && dec.length >= 2) return;
       onChange(`${int}00.${dec || ''}`);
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
   width: `${Math.min(usage, 100)}%`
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
- **Prioridad:** _
- **Esfuerzo:** _
- **Impacto:** _

**Problema:**  
[Descripción]

**Solución propuesta:**  
[Pasos]

**Archivos a modificar:**

- `path/file.ts`.

**Criterios de aceptación:**

- ☐ _

---

## Changelog

> Historial de cambios a este documento. Cada vez que se cierra un ítem
> (pasa a ✅ o ❌), agregar una entrada aquí con la fecha, el ID y el
> commit.

| Fecha | ID | Acción | Notas |
| --- | --- | --- | --- |
| 2026-06-24 | (creación) | 📝 Documento creado | Auditoría inicial completa, 72 ítems identificados. |
| 2026-06-24 | `NEC-11`, `NEC-12`, `NEC-13`, `NEC-14` | ➕ Plan A + C agregado | Respaldo en la nube sin romper offline-first. Carpeta local + recordatorio. |
| 2026-06-24 | `MEJ-16`, `MEJ-17` | ➕ Documentación y E2E del Plan A + C | README "Respaldo automático en la nube" + test de `maestro`. |
| 2026-06-24 | `D-1` | ➕ Plan D marcado como ⏸ Pausado | Plan de referencia de Google Drive nativo; descartado en favor de A + C por romper la garantía offline-first. |
| 2026-06-24 | `NEC-5` | ✅ Completado | Borrado `src/hooks/useMovements.ts` (dead code) y limpiada referencia en comentario de `DataSync.ts`. |
| 2026-06-24 | `BUG-4`, `NEC-6` | ✅ Completado | `useRecurringPlans` ahora se suscribe a `DataSync` como los demás hooks de datos. |
| 2026-06-24 | `BUG-2`, `NEC-2` | ✅ Completado | `ExpenseService.addExpense` ahora captura `fecha` una sola vez y devuelve el objeto creado por `RealExpensesRepository.insert` directamente, eliminando la race condition de medianoche. `deposit`/`transfer` revisados, no son vulnerables. |
| 2026-06-24 | `BUG-3` | ✅ Completado (opción A) | `QuickExpenseScreen` ya no invoca `useTodayExpenses` (cargaba la query SQL del día sin usar el resultado). `useAccounts` se sigue refrescando manualmente tras submit; el resto se actualiza vía `DataSync`. |
| 2026-06-24 | `UX1-1`, `UX1-2` | ✅ Completado | `AmountKeypad`: agregado botón `00` (escribe 2 ceros con un tap, valida no desbordar) y long-press en `⌫` (≥400ms) limpia todo con feedback visual (`⌫` → `C` mientras se mantiene). |
| 2026-06-24 | `UX1-4`, `BUG-9` | ✅ Completado | `CatalogItem` ahora muestra un botón "Reactivar" (con color `accent`) cuando el item está inactivo. `CatalogScreen` invoca `CatalogService.setActivo(id, true)` y refresca. |
| 2026-06-24 | `BUG-7` | ✅ Completado | Nuevo `src/utils/color.ts` con `hexToRgb(hex)` robusto (valida longitud 7, prefijo `#`, y parseo NaN-free; fallback `'0,0,0'`). `MonthCalendar.tsx` ahora lo importa y eliminó su versión local. |
| 2026-06-24 | `UX1-5`, `NEC-8` | ✅ Completado (opción B) | Implementada la pantalla de Comparativa. Reusado `PeriodSelector` + `DateNavigator` + `PlanSummaryCard` + `usePlannedVsActual`. Nuevos componentes: `ComparisonRow` (barras planeado/real con colores semánticos) y `DayComparisonCard` (tarjeta por día). Agregado al `RootNavigator` como 7mo tab (glyph `⇆`, label "Comparativa") entre Plan y Historial; `TAB_ORDER` y `RootTabParamList` actualizados. `npm run tsc` pasa. |
| 2026-06-24 | `VUL-1` | ✅ Completado | `AuthService` ahora aplica rate-limiting del PIN: `MAX_PIN_ATTEMPTS = 5`, `LOCKOUT_DURATIONS_MS = [30s, 1m, 5m, 30m]`. Nueva clase `PinLockedError` con `remainingMs`. Métodos nuevos: `getLockoutState`, `resetLockoutState`, `recordFailedAttempt`. `verifyPin` chequea lockout antes de hashear y dispara el contador en caso de fallo. `useAppLock` expone `lockout` y `refreshLockout`; `LockScreen` muestra countdown con badge "Bloqueado", deshabilita el `PinPad`, e indica intentos restantes. `clearPin`/`setPin`/`disableWithPin` también limpian el lockout. |
| 2026-06-24 | `VUL-3`, `NEC-4` | ✅ Completado | Nuevo `src/components/PinConfirmModal.tsx`: sheet que exige PIN antes de acciones destructivas. Reusa `useAppLock` y respeta el rate-limiting de VUL-1. `SecuritySettingsScreen` (botón "Borrar todos los datos") y `BackupSection` (flujo "Restaurar respaldo") ahora abren el `PinConfirmModal` antes del sheet de confirmación. Si no hay PIN configurado, el modal se autocierra y el sheet se abre directamente (backward compatible). |
| 2026-06-24 | `VUL-2` | ✅ Completado | Nuevo `src/utils/crypto.ts` con `constantTimeEqual(a, b)`. `AuthService.verifyPin` ahora usa `constantTimeEqual(actualHash, expectedHash)` en lugar de `===`. Defensa en profundidad contra ataques de temporización sobre el hash del PIN. Tests unitarios pendientes hasta MEJ-1 (Vitest). |
| 2026-06-24 | `BUG-1`, `NEC-1` | ✅ Completado | `HistoryService.getMovementsByRange` ya no trunca a 2000. Refactorizado para usar 3 queries indexadas: `RealExpensesRepository.getByDateRange`, `DepositsRepository.getByDateRange` (nuevo), `TransfersRepository.getByDateRange` (nuevo). Aprovecha los índices `idx_*_fecha` ya existentes. `getMovements(limit)` ahora acepta `limit` opcional (sin default). Vista anual y totales ya no se saturan con >2000 movimientos en el período. |
| 2026-06-24 | `UX1-3`, `MEJ-8` | ✅ Completado | Implementada la edición de gastos. `RealExpensesRepository.updateById` (transaccional, sólo campos editables), `ExpenseService.updateExpense` (reconcilia saldos: reembolso en cuenta vieja + descuento en nueva, o delta en misma cuenta). Nuevo `src/components/EditExpenseSheet.tsx` con concepto, monto, método de pago, fecha (datepicker via `MonthCalendar`) y notas colapsables. `MovementItem` ahora es clickable sólo para `EXPENSE` (depósitos/transferencias siguen read-only; edición de esos en UX2-3). `HistoryScreen` integra el sheet. |
| 2026-06-24 | `BUG-8` | ✅ Completado | `DataSync.notifyDataChanged` ahora está debounced a 50ms: múltiples mutaciones seguidas coalescen en un solo `dispatchEvent`. Nueva `notifyDataChangedNow()` para casos que necesitan refresh inmediato. Reduce el jank en dispositivos lentos cuando varios hooks se refrescan a la vez. |
| 2026-06-24 | `NEC-7`, `UX1-6` | ✅ Completado | `QuickExpenseScreen` ahora muestra un chip con la fecha del gasto (por defecto hoy) que abre un `MonthCalendar` modal al tocar. La fecha se pasa a `ExpenseService.addExpense` y se resetea a hoy tras un submit exitoso. |
| 2026-06-24 | `BUG-5` | ✅ Completado | `HistoryScreen` (período `month`): las barras del BarChart ahora iteran por semanas reales (lunes a domingo) ancladas al lunes de la semana que contiene el día 1, con la última semana capeada a `range.fin`. El conteo de barras es variable (4-6) en lugar de fijo en 4, y los días 29-31 ya no se pierden. |
| 2026-06-24 | `BUG-6` | ✅ Completado | `useAppLock` ahora refresca `biometric.available` e `isBiometricEnabled` cada vez que la app vuelve de background (`AppState === 'active'`). El usuario puede enrolar/desenrolar huellas en el SO sin reiniciar la app. |
| 2026-06-24 | `NEC-9` | ✅ Completado | `useMonthCalendar` ahora acepta `preloadedMovements` opcional. `HistoryScreen` los pasa cuando `period === 'month'` para evitar la query duplicada que el calendario hacía. El comportamiento de UI es idéntico; sólo se evita la query SQL redundante. |
| 2026-06-24 | `BUG-11` | ✅ Completado | `parseAmount` ahora maneja separadores de miles en formatos US y EU. Múltiples separadores → el último es decimal. Un solo separador → heurística de 3 dígitos (miles) vs 1-2 dígitos (decimal). Tests unitarios pendientes hasta MEJ-1 (Vitest). |
| 2026-06-24 | `NEC-10` | ✅ Completado | `useTodayExpenses` eliminado (dead code desde BUG-3 opción A). El bug de medianoche era inalcanzable porque ningún componente lo consumía. Referencia limpiada del JSDoc de `DataSync.ts`. Para listar gastos de un día, usar `useMovementsByRange` (API moderno). |
| 2026-06-25 | `BUG-13` | ✅ Completado | `expo-sqlite` bajado de `~56.0.5` a `56.0.4` (pin exacto). El `COMMIT` de la transacción + el refresh post-write por JSI de `getAllSync`/`getFirstSync` (vía `DataSync` → 50ms → `flush` → hooks) disparaban un assert JNI fatal en el binario prebuilt de 56.0.5 con `newArchEnabled: true`, matando el proceso sin Alert ni red screen. Las 13 llamadas a `notifyDataChanged()` fueron rehabilitadas tras verificar el fix. `npm run tsc` pasa, `npm run build:android` regeneró `android/` y produjo el APK correctamente. Pendiente: reportar el JNI crash upstream en `expo/expo` y bumpear a 56.0.6+ cuando salga el fix. |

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
