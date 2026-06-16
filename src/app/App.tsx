import 'react-native-get-random-values';
import React, { useState } from 'react';
import { ActivityIndicator, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from '../navigation/RootNavigator';
import { getDatabase } from '../database/connection';
import { AuthProvider, useAppLock } from '../hooks/useAppLock';
import { LockScreen, LockSetupGate } from '../features/lock';
import { colors } from '../theme';

export function App(): React.JSX.Element {
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState(false);

  React.useEffect(() => {
    (async () => {
      try {
        await getDatabase();
        setIsReady(true);
      } catch (err) {
        if (__DEV__) {
          console.error('Error inicializando DB:', err);
        }
        setHasError(true);
      }
    })();
  }, []);

  if (!isReady) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={hasError ? colors.danger : colors.accent} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      <AuthProvider>
        <AuthGate />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

function AuthGate(): React.JSX.Element {
  const { status } = useAppLock();

  if (status === 'loading') {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (status === 'noPin') {
    return <LockSetupGate />;
  }

  return (
    <View style={styles.appContainer}>
      <RootNavigator />
      {status === 'locked' ? <LockScreen /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  appContainer: {
    flex: 1,
    backgroundColor: colors.bg,
  },
});
