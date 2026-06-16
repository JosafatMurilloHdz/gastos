import { useEffect } from 'react';
import { Platform } from 'react-native';
import * as NavigationBar from 'expo-navigation-bar';

export function useImmersiveMode(): void {
  useEffect(() => {
    if (Platform.OS !== 'android') return;

    (async () => {
      try {
        await NavigationBar.setVisibilityAsync('hidden');
      } catch {
      }
    })();

    const sub = NavigationBar.addVisibilityListener(({ visibility }) => {
      if (visibility === 'visible') {
        NavigationBar.setVisibilityAsync('hidden').catch(() => {});
      }
    });

    return () => {
      sub.remove();
      NavigationBar.setVisibilityAsync('visible').catch(() => {});
    };
  }, []);
}
