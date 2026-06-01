import React from 'react';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '../src/context/AuthContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <Stack>
          <Stack.Screen name="index" options={{ title: 'CitiMove Rider' }} />
          <Stack.Screen name="register" options={{ title: 'Rider Registration', presentation: 'modal' }} />
          <Stack.Screen name="job/[id]" options={{ title: 'Job Details' }} />
        </Stack>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
