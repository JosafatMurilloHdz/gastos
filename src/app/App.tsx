import 'react-native-get-random-values';
import React, { useState } from 'react';
import { ActivityIndicator, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from '../navigation/RootNavigator';
import { getDatabase } from '../database/connection';
import { BackupService } from '../services/BackupService';
import { UpdateService } from '../services/UpdateService';
import { AuthProvider, useAppLock } from '../hooks/useAppLock';
import { AppUpdaterProvider } from '../hooks/useAppUpdater';
import { UpdateBanner } from '../components/UpdateBanner';
import { UpdateSheet } from '../components/UpdateSheet';
import { LockScreen, LockSetupGate } from '../features/lock';
import { ThemeProvider, useTheme } from '../theme';
import { useImmersiveMode } from '../hooks/useImmersiveMode';

export function App(): React.JSX.Element {
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState(false);

  React.useEffect(() => {
    (async () => {
      try {
        await getDatabase();
        setIsReady(true);
        // NEC-012: Auto-backup al iniciar la app
        BackupService.autoBackup().catch(() => {});
        // OTA: Limpiar archivos .apk residuales de sesiones anteriores
        UpdateService.cleanupResidualApks().catch(() => {});
      } catch (err) {
        if (__DEV__) {
          console.error('Error inicializando DB:', err);
        }
        setHasError(true);
      }
    })();
  }, []);

  return (
    <ThemeProvider>
      <AppInner isReady={isReady} hasError={hasError} />
    </ThemeProvider>
  );
}

function AppInner({ isReady, hasError }: { isReady: boolean; hasError: boolean }): React.JSX.Element {
  const { colors, isDark } = useTheme();
  useImmersiveMode();

  if (!isReady) {
    return (
      <View style={[sheet.center, { backgroundColor: colors.bg }]}>
        <ActivityIndicator color={hasError ? colors.danger : colors.accent} size="large" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.bg} />
      <AuthProvider>
        <AppUpdaterProvider>
          <AuthGate />
        </AppUpdaterProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

function AuthGate(): React.JSX.Element {
  const { status } = useAppLock();
  const { colors } = useTheme();

  if (status === 'loading') {
    return (
      <View style={[sheet.center, { backgroundColor: colors.bg }]}>
        <ActivityIndicator color={colors.accent} size="large" />
      </View>
    );
  }

  if (status === 'noPin' || status === 'inconsistentPin') {
    return <LockSetupGate isInconsistent={status === 'inconsistentPin'} />;
  }

  return (
    <View style={[sheet.appContainer, { backgroundColor: colors.bg }]}>
      <RootNavigator swipeEnabled={status !== 'locked'} />
      {status !== 'locked' ? <UpdateBanner /> : null}
      {status !== 'locked' ? <UpdateSheet /> : null}
      {status === 'locked' ? <LockScreen /> : null}
    </View>
  );
}

const sheet = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appContainer: {
    flex: 1,
  },
});
