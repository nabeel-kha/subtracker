import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';

import { AppBootstrap } from '@/components/AppBootstrap';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { configureNotificationHandler, ensureAndroidChannel } from '@/lib/notifications';
import { persistor, store } from '@/store';

// Configure foreground notification behavior once, at module load.
configureNotificationHandler();

function LoadingScreen() {
  return (
    <View style={styles.loading}>
      <ActivityIndicator size="large" />
    </View>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  useEffect(() => {
    ensureAndroidChannel();
  }, []);

  return (
    <Provider store={store}>
      <PersistGate loading={<LoadingScreen />} persistor={persistor}>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <AppBootstrap />
          <Stack>
            <Stack.Screen name="index" options={{ title: 'SubTracker' }} />
            <Stack.Screen
              name="add"
              options={{ title: 'Add subscription', presentation: 'modal' }}
            />
            <Stack.Screen name="[id]" options={{ title: 'Edit subscription' }} />
            <Stack.Screen name="settings" options={{ title: 'Settings' }} />
          </Stack>
        </ThemeProvider>
      </PersistGate>
    </Provider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
