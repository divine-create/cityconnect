import { Stack } from 'expo-router';
import { AuthProvider } from '../src/context/AuthContext';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <Stack>
          <Stack.Screen name="index" options={{ title: 'CitiEats Merchant' }} />
          <Stack.Screen name="register" options={{ title: 'Register Restaurant', presentation: 'modal' }} />
          <Stack.Screen name="menu/index" options={{ title: 'Menu Builder' }} />
          <Stack.Screen name="orders" options={{ title: 'Live Orders' }} />
          <Stack.Screen name="menu/add" options={{ title: 'Add Item', presentation: 'modal' }} />
        </Stack>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
