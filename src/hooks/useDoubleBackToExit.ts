import { useCallback, useEffect, useRef } from 'react';
import { BackHandler, Keyboard, Platform, ToastAndroid } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

const WINDOW_MS = 2000;

/**
 * Intercepta el botón "atrás" de Android para mostrar un toast y
 * requerir un segundo toque dentro de `WINDOW_MS` antes de salir.
 *
 * **Importante**: si el teclado está visible, el back press se DELega al
 * comportamiento por defecto (cerrar el teclado). Esto evita que el
 * usuario tenga que presionar atrás dos veces: una para descartar el
 * teclado y otra (con el toast de por medio) para salir. Antes, registrar
 * un gasto con el teclado del concepto abierto y luego presionar atrás
 * provocaba que la app saliera en lugar de solo cerrar el teclado.
 */
export function useDoubleBackToExit(enabled: boolean = true): void {
  const isKeyboardVisible = useRef(false);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => {
      isKeyboardVisible.current = true;
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      isKeyboardVisible.current = false;
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!enabled || Platform.OS !== 'android') {
        return undefined;
      }

      let lastBackPress = 0;

      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        () => {
          // Si el teclado está visible, dejar que el SO lo cierre.
          if (isKeyboardVisible.current) {
            return false;
          }
          const now = Date.now();
          if (now - lastBackPress < WINDOW_MS) {
            return false;
          }
          lastBackPress = now;
          ToastAndroid.show(
            'Presiona atrás de nuevo para salir',
            ToastAndroid.SHORT,
          );
          return true;
        },
      );

      return () => subscription.remove();
    }, [enabled]),
  );
}
