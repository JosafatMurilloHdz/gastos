import { useCallback } from 'react';
import { BackHandler, Platform, ToastAndroid } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

const WINDOW_MS = 2000;

export function useDoubleBackToExit(enabled: boolean = true): void {
  useFocusEffect(
    useCallback(() => {
      if (!enabled || Platform.OS !== 'android') {
        return undefined;
      }

      let lastBackPress = 0;

      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        () => {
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
