import Constants, { ExecutionEnvironment } from 'expo-constants';

/**
 * True only when running inside the Expo Go client (SDK 56).
 *
 * `executionEnvironment === StoreClient` is NOT sufficient on its own: per the
 * expo-constants types, `StoreClient` also covers development builds made with
 * `expo-dev-client`. To single out Expo Go we additionally require the
 * Expo-Go-only `expoGoConfig` (with the deprecated `appOwnership === 'expo'`
 * as a belt-and-suspenders fallback). In a dev/production build this is `false`,
 * so notifications behave normally there.
 */
export const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient &&
  (Constants.expoGoConfig != null || Constants.appOwnership === 'expo');
