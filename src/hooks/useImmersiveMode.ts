import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus, Platform } from 'react-native';
import * as NavigationBar from 'expo-navigation-bar';
import * as SecureStore from 'expo-secure-store';

// VUL-019: clave en SecureStore para que el usuario pueda desactivar
// el modo inmersivo desde Ajustes si la barra se queda invisible
// persistentemente. Default: activado.
const KEY_IMMERSIVE_MODE = 'app.ui.immersiveMode';

/**
 * VUL-019: cleanup robusto del modo inmersivo.
 *
 * Problema original: el listener re-oculta la barra inmediatamente
 * cuando aparece (sin esperar interacción del usuario) y, si la
 * llamada de cleanup falla, la barra queda oculta para siempre.
 *
 * Solución:
 * 1. Debounce: cuando la barra aparece (gesto del usuario), esperar
 *    `VISIBLE_GRACE_MS` antes de re-ocultar. Así el usuario tiene
 *    tiempo de interactuar.
 * 2. Fallback en cleanup: si `setVisibilityAsync('visible')` falla,
 *    reintentar tras 100ms.
 * 3. Setting: si el usuario tiene problemas persistentes, puede
 *    desactivar el modo inmersivo desde Ajustes
 *    (`KEY_IMMERSIVE_MODE` en SecureStore, default `true`).
 */
const VISIBLE_GRACE_MS = 1_000;
const CLEANUP_RETRY_MS = 100;

async function isImmersiveEnabled(): Promise<boolean> {
  const v = await SecureStore.getItemAsync(KEY_IMMERSIVE_MODE);
  // Default: activado. Solo se desactiva si el usuario lo setea a '0'.
  return v !== '0';
}

export function useImmersiveMode(): void {
  // Ref que indica si el modo está activo. Se actualiza en mount y
  // en cada AppState 'active' (para reflejar el toggle de Ajustes
  // sin necesidad de reiniciar la app).
  const enabledRef = useRef(true);
  // Ref del timer de debounce para cancelarlo si la barra se vuelve
  // a ocultar antes de que expire (o si el componente se desmonta).
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    let cancelled = false;

    const applyImmersive = async (): Promise<void> => {
      const enabled = await isImmersiveEnabled();
      if (cancelled) return;
      enabledRef.current = enabled;
      if (!enabled) {
        // Si el usuario desactivó el modo, asegurarse de que la
        // barra esté visible.
        await NavigationBar.setVisibilityAsync('visible').catch(() => {});
        return;
      }
      // Activar: ocultar la barra.
      await NavigationBar.setVisibilityAsync('hidden').catch(() => {});
    };

    void applyImmersive();

    const sub = NavigationBar.addVisibilityListener(({ visibility }) => {
      if (!enabledRef.current) return;
      if (visibility !== 'visible') return;
      // Debounce: dar `VISIBLE_GRACE_MS` antes de re-ocultar.
      if (hideTimerRef.current !== null) {
        clearTimeout(hideTimerRef.current);
      }
      hideTimerRef.current = setTimeout(() => {
        hideTimerRef.current = null;
        if (!enabledRef.current) return;
        NavigationBar.setVisibilityAsync('hidden').catch(() => {});
      }, VISIBLE_GRACE_MS);
    });

    // Re-leer el setting cuando la app vuelve a foreground. Así el
    // toggle en Ajustes toma efecto sin reiniciar la app.
    const appStateSub = AppState.addEventListener(
      'change',
      (state: AppStateStatus) => {
        if (state === 'active') {
          void applyImmersive();
        }
      },
    );

    return () => {
      cancelled = true;
      sub.remove();
      appStateSub.remove();
      if (hideTimerRef.current !== null) {
        clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
      // Cleanup con fallback. Si la primera llamada falla (permisos
      // revocados, bug del SO), el setTimeout lo reintenta.
      NavigationBar.setVisibilityAsync('visible')
        .then(() => {
          // éxito, no hacer nada
        })
        .catch(() => {
          setTimeout(() => {
            NavigationBar.setVisibilityAsync('visible').catch(() => {});
          }, CLEANUP_RETRY_MS);
        });
    };
  }, []);
}
