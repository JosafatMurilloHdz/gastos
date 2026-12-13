# PLAN.md — Tareas Pendientes y Deuda Técnica

> Única fuente de verdad de pendientes (migrado desde `PENDIENTES.md` tras verificar cada ítem contra el código actual). No hay comentarios `TODO`/`FIXME` en `src/` ni `scripts/`.

## Calidad y pruebas

- [ ] Configurar ESLint + Prettier con scripts en `package.json` (actualmente no configurado).
- [ ] Configurar Vitest y agregar tests unitarios para `ExpenseService`, `AccountService`, `BackupService`, `AuthService` y `constantTimeEqual` (`MEJ-1`, `UX2-9`, `MEJ-027`).
- [ ] Configurar pruebas E2E con Maestro para flujos críticos y auto-backup (`MEJ-4`, `MEJ-17`, `UX3-7`).

## Seguridad y estabilidad

- [ ] Revisar y reemplazar el polyfill silencioso de `EventTarget` en `src/services/DataSync.ts` (`VUL-4`).
- [ ] Evaluar cifrado opcional para los archivos de respaldo JSON (`VUL-6`, `UX3-6`).
- [ ] Corregir el cleanup de `useImmersiveMode` para evitar que la barra del sistema quede oculta (`VUL-7`, `MEM-001`).
- [ ] Hacer atómica la verificación/actualización de lockout en `AuthService` (`VUL-025`, `UX2-014`).
- [ ] Invalidar o reconfirmar el uso biométrico al cambiar el PIN en `AuthService` (`VUL-029`).
- [ ] Exponer errores reales de hardware biométrico en `useAppLock` (`VUL-030`).
- [ ] Normalizar `concepto`/`nombre` de forma case-insensitive en `Catalogo_Conceptos` (`VUL-034`).
- [ ] Evaluar opción de limpiar `SecureStore` en reset total (`VUL-033`), re-auth al borrar gastos (`VUL-028`) y detección de root/jailbreak (`VUL-021`).

## Refactor, tipado y rendimiento

- [ ] Eliminar cast `as never` en `src/components/SmallButton.tsx` (`TYP-001`).
- [ ] Simplificar el tipo genérico condicional de `TAB_ORDER` en `src/navigation/RootNavigator.tsx` (`TYP-003`).
- [ ] Evitar cachear `Dimensions.get('window').height` a nivel de módulo en `src/hooks/useSheetSpring.ts` (`MEJ-024`).
- [ ] Revisar dependencias y cleanup del `setInterval` en `src/components/PinConfirmModal.tsx` (`MEM-002`).
- [ ] Dividir `SecuritySettingsScreen` en subcomponentes por sección (`MEJ-3`, `UX3-5`).

## UX/UI y mejoras futuras

- [ ] Aplicar `useDoubleBackToExit` en las pantallas principales (`BUG-10`, `UX1-7`).
- [ ] Reemplazar glifos Unicode por iconos SVG consistentes (`UX2-6`).
- [ ] Soportar `prefers-reduced-motion` y `prefers-contrast` (`UX2-7`, `UX2-8`).
- [ ] Evaluar moneda configurable (`MEJ-2`), log local offline (`MEJ-5`), animación de éxito al registrar gasto (`MEJ-12`), compresión de backups (`MEJ-13`), atajos de teclado (`MEJ-15`) y widgets Android (`MEJ-6`).
