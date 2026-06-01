import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useCart, CartItem } from '../../src/context/CartContext';
import { apiClient } from '../../src/api/client';

export default function CheckoutScreen() {
  const router = useRouter();
  const { cart, cartTotal, restaurantId, restaurantName, clearCart } = useCart();

  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [fetchingWallet, setFetchingWallet] = useState(true);

  const deliveryFee = 500;
  const grandTotal = cartTotal + deliveryFee;

  const fetchWallet = async () => {
    try {
      setFetchingWallet(true);
      const data = await apiClient('/payments/wallet');
      setWalletBalance(parseFloat(data.balance));
    } catch (err: any) {
      console.error('Error fetching wallet:', err);
    } finally {
      setFetchingWallet(false);
    }
  };

  useEffect(() => {
    fetchWallet();
  }, []);

  const handlePlaceOrder = async () => {
    if (!address.trim()) {
      Alert.alert('Delivery Address Required', 'Please enter a valid physical delivery address.');
      return;
    }

    if (!restaurantId) {
      Alert.alert('Empty Basket', 'No items in your basket.');
      return;
    }

    if (walletBalance !== null && walletBalance < grandTotal) {
      Alert.alert(
        'Insufficient Balance',
        `Your wallet balance (₦${walletBalance.toLocaleString()}) is not enough to cover the order total (₦${grandTotal.toLocaleString()}). Please fund your wallet.`,
        [
          { text: 'Go to Wallet', onPress: () => router.push('/wallet') },
          { text: 'Cancel', style: 'cancel' }
        ]
      );
      return;
    }

    try {
      setLoading(true);
      
      const payload = {
        restaurant_id: restaurantId,
        delivery_address: address,
        notes: notes || undefined,
        items: cart.map((item: CartItem) => ({
          menu_item_id: item.id,
          quantity: item.quantity,
        })),
      };

      const order = await apiClient('/food/orders', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      // Clear basket, alert customer, and redirect to live order tracking screen!
      clearCart();
      
      Alert.alert(
        'Order Placed! 🎉',
        'Your food order was placed successfully and is pending restaurant acceptance.',
        [
          {
            text: 'Track Order',
            onPress: () => router.replace(`/food/order/${order.id}`),
          },
        ]
      );
    } catch (err: any) {
      Alert.alert('Order Failed', err.message || 'Something went wrong while placing your order.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-gray-50">
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 20, paddingBottom: 120 }}>
        {/* Restaurant Header */}
        <View className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm mb-5">
          <Text className="text-gray-400 text-xs font-bold uppercase tracking-wider">Ordering From</Text>
          <Text className="text-gray-900 font-black text-xl mt-1">{restaurantName || 'Restaurant'}</Text>
        </View>

        {/* Basket Summary */}
        <View className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm mb-5">
          <Text className="text-gray-900 font-extrabold text-base mb-4">Basket Items</Text>
          
          {cart.map((item: CartItem) => (
            <View key={item.id} className="flex-row justify-between items-center py-2.5 border-b border-gray-50 last:border-b-0">
              <Text className="text-gray-700 font-semibold flex-1">
                {item.quantity}x <Text className="font-bold text-gray-900">{item.name}</Text>
              </Text>
              <Text className="text-gray-900 font-black">
                ₦{(item.price * item.quantity).toLocaleString()}
              </Text>
            </View>
          ))}
        </View>

        {/* Delivery Details Inputs */}
        <View className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm mb-5">
          <Text className="text-gray-900 font-extrabold text-base mb-4">Delivery & Notes</Text>

          <View className="mb-4">
            <Text className="text-gray-700 font-semibold text-xs mb-2">DELIVERY ADDRESS *</Text>
            <TextInput
              value={address}
              onChangeText={setAddress}
              placeholder="e.g. Apartment 4B, 34 Yaba Road, Lagos"
              multiline
              numberOfLines={2}
              className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-800 text-sm font-medium focus:border-blue-500"
            />
          </View>

          <View>
            <Text className="text-gray-700 font-semibold text-xs mb-2">ORDER NOTES (OPTIONAL)</Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="e.g. Extra napkins, make it spicy, etc."
              className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-800 text-sm font-medium focus:border-blue-500"
            />
          </View>
        </View>

        {/* Payment Summary */}
        <View className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm mb-5">
          <Text className="text-gray-900 font-extrabold text-base mb-4">Payment Summary</Text>

          <View className="flex-row justify-between py-1.5">
            <Text className="text-gray-500 font-medium text-sm">Cart Subtotal</Text>
            <Text className="text-gray-800 font-bold text-sm">₦{cartTotal.toLocaleString()}</Text>
          </View>

          <View className="flex-row justify-between py-1.5">
            <Text className="text-gray-500 font-medium text-sm">Delivery Fee</Text>
            <Text className="text-gray-800 font-bold text-sm">₦{deliveryFee.toLocaleString()}</Text>
          </View>

          <View className="flex-row justify-between py-3 border-t border-gray-100 mt-2">
            <Text className="text-gray-900 font-extrabold text-base">Total Amount</Text>
            <Text className="text-blue-600 font-black text-xl">₦{grandTotal.toLocaleString()}</Text>
          </View>
        </View>

        {/* CitiPay Wallet Balance Info */}
        <View className="bg-blue-50 border border-blue-100 p-5 rounded-2xl flex-row justify-between items-center mb-5">
          <View>
            <Text className="text-blue-700 font-extrabold text-xs uppercase tracking-wider">CitiPay Wallet Balance</Text>
            {fetchingWallet ? (
              <ActivityIndicator size="small" color="#2563eb" className="mt-1 self-start" />
            ) : (
              <Text className="text-blue-900 font-black text-lg mt-0.5">
                ₦{walletBalance !== null ? walletBalance.toLocaleString() : '0.00'}
              </Text>
            )}
          </View>
          <Pressable
            onPress={fetchWallet}
            className="bg-white/80 border border-blue-200 px-3.5 py-2 rounded-xl active:bg-white"
          >
            <Text className="text-blue-700 font-bold text-xs">🔄 Refresh</Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Place Order CTA Footer */}
      <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-5 shadow-2xl">
        <Pressable
          onPress={handlePlaceOrder}
          disabled={loading || fetchingWallet}
          className={`py-4.5 rounded-2xl items-center shadow-md active:bg-blue-700 flex-row justify-center space-x-2 ${
            loading || fetchingWallet ? 'bg-blue-400' : 'bg-blue-600'
          }`}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text className="text-white text-base font-extrabold">Confirm & Pay with CitiPay ➔</Text>
            </>
          )}
        </Pressable>
      </View>
    </View>
  );
}
