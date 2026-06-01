import React from 'react';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '../src/context/AuthContext';
import { CartProvider } from '../src/context/CartContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <CartProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="food/restaurant/[id]" options={{ headerShown: true, title: 'Menu' }} />
            <Stack.Screen name="food/checkout" options={{ headerShown: true, title: 'Checkout', presentation: 'modal' }} />
            <Stack.Screen name="food/orders" options={{ headerShown: true, title: 'My Orders' }} />
            <Stack.Screen name="food/order/[id]" options={{ headerShown: true, title: 'Order Tracking' }} />
          </Stack>
        </CartProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
