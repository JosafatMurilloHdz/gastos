import 'react-native-get-random-values';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from '../navigation/RootNavigator';
import { getDatabase } from '../database/connection';
import { colors } from '../theme';

export function App(): React.JSX.Element {
  const [isReady, setIsReady] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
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
      <RootNavigator />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
});
