import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  Pressable,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { apiClient } from '../../../src/api/client';
import { useCart } from '../../../src/context/CartContext';

type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: string;
  is_available: boolean;
  image_url?: string;
};

type Restaurant = {
  id: string;
  name: string;
  cuisine_type: string;
  address: string;
};

export default function RestaurantMenuScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { cart, addToCart, removeFromCart, cartTotal, restaurantId } = useCart();

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      // Fetch details and menu in parallel
      const [restData, menuData] = await Promise.all([
        apiClient(`/food/restaurants/${id}`),
        apiClient(`/food/restaurants/${id}/menu`),
      ]);
      setRestaurant(restData);
      setMenuItems(menuData);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to load menu');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) loadData();
  }, [id]);

  const getItemQuantity = (itemId: string) => {
    const item = cart.find((i) => i.id === itemId);
    return item ? item.quantity : 0;
  };

  const renderMenuItem = ({ item }: { item: MenuItem }) => {
    const quantity = getItemQuantity(item.id);
    const priceNum = parseFloat(item.price);
    
    return (
      <View className="bg-white p-4 mb-3 rounded-2xl border border-gray-100 flex-row justify-between items-center shadow-sm">
        <View className="flex-1 mr-4">
          <Text className="font-bold text-gray-900 text-base">{item.name}</Text>
          <Text className="text-gray-400 text-xs mt-1" numberOfLines={2}>
            {item.description || 'No description available'}
          </Text>
          <Text className="text-blue-600 font-extrabold text-sm mt-2">
            ₦{priceNum.toLocaleString()}
          </Text>
        </View>

        <View className="items-center">
          {!item.is_available ? (
            <View className="bg-gray-100 px-3 py-1.5 rounded-lg">
              <Text className="text-gray-400 font-bold text-xs">Sold Out</Text>
            </View>
          ) : quantity > 0 ? (
            <View className="flex-row items-center bg-gray-50 border border-gray-200 rounded-xl px-2 py-1.5 space-x-3">
              <Pressable
                onPress={() => removeFromCart(item.id)}
                className="w-8 h-8 rounded-lg bg-white border border-gray-200 items-center justify-center active:bg-gray-100"
              >
                <Text className="font-extrabold text-gray-700 text-base">-</Text>
              </Pressable>
              
              <Text className="font-bold text-gray-800 text-sm w-4 text-center">
                {quantity}
              </Text>
              
              <Pressable
                onPress={() => addToCart({ id: item.id, name: item.name, price: priceNum }, id, restaurant?.name || '')}
                className="w-8 h-8 rounded-lg bg-white border border-gray-200 items-center justify-center active:bg-gray-100"
              >
                <Text className="font-extrabold text-gray-700 text-base">+</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={() => addToCart({ id: item.id, name: item.name, price: priceNum }, id, restaurant?.name || '')}
              className="bg-blue-50 border border-blue-200 px-4 py-2.5 rounded-xl active:bg-blue-100"
            >
              <Text className="text-blue-600 font-extrabold text-xs">Add +</Text>
            </Pressable>
          )}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  const isCartEmpty = cart.length === 0;
  const isCorrectRestaurant = restaurantId === id;

  return (
    <View className="flex-1 bg-gray-50">
      {/* Restaurant Header */}
      <View className="bg-white p-5 border-b border-gray-200">
        <View className="flex-row justify-between items-center mb-1">
          <Text className="text-xl font-extrabold text-gray-900">{restaurant?.name}</Text>
          <View className="bg-blue-50 px-3 py-1 rounded-full">
            <Text className="text-[10px] text-blue-700 font-extrabold uppercase">
              {restaurant?.cuisine_type}
            </Text>
          </View>
        </View>
        <Text className="text-gray-400 text-xs mt-1">📍 {restaurant?.address}</Text>
      </View>

      {/* Menu List */}
      <FlatList
        data={menuItems}
        keyExtractor={(item) => item.id}
        renderItem={renderMenuItem}
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        ListEmptyComponent={
          <View className="items-center justify-center py-20">
            <Text className="text-gray-500 text-base">No menu items added yet.</Text>
          </View>
        }
      />

      {/* Cart Summary Footer */}
      {!isCartEmpty && isCorrectRestaurant && (
        <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-5 shadow-2xl flex-row justify-between items-center">
          <View>
            <Text className="text-gray-400 text-xs font-bold uppercase">Total Basket</Text>
            <Text className="text-gray-900 font-black text-xl mt-0.5">
              ₦{cartTotal.toLocaleString()}
            </Text>
          </View>
          
          <Pressable
            onPress={() => router.push('/food/checkout')}
            className="bg-blue-600 px-8 py-4 rounded-2xl shadow-md active:bg-blue-700"
          >
            <Text className="text-white font-extrabold text-sm">Proceed to Checkout ➔</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
