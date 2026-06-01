import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';
import { apiClient } from '../src/api/client';

export default function MerchantHomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [restaurant, setRestaurant] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchRestaurant();
  }, []);

  const fetchRestaurant = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiClient('/food/restaurants/me');
      setRestaurant(data);
    } catch (err: any) {
      if (err.message?.includes('not found') || err.message?.includes('404')) {
        setRestaurant(null); // User hasn't registered a restaurant yet
      } else {
        setError(err.message || 'Failed to load dashboard');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#0000ff" />
        <Text className="mt-4 text-gray-600">Loading your dashboard...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50 p-4">
        <Text className="text-red-500 mb-4">{error}</Text>
        <Pressable onPress={fetchRestaurant} className="bg-blue-600 px-6 py-3 rounded-lg">
          <Text className="text-white font-semibold">Try Again</Text>
        </Pressable>
      </View>
    );
  }

  // Not Registered State
  if (!restaurant) {
    return (
      <View className="flex-1 items-center justify-center bg-white p-6">
        <Text className="text-2xl font-bold text-gray-900 mb-2">Welcome to CitiEats!</Text>
        <Text className="text-gray-600 text-center mb-8">
          To get started, register your restaurant and start accepting orders from thousands of customers.
        </Text>
        <Pressable 
          onPress={() => router.push('/register')}
          className="bg-blue-600 w-full py-4 rounded-xl items-center"
        >
          <Text className="text-white text-lg font-semibold">Register Restaurant</Text>
        </Pressable>
      </View>
    );
  }

  // Dashboard State
  return (
    <ScrollView className="flex-1 bg-gray-50">
      <View className="bg-white p-6 pb-8 rounded-b-3xl shadow-sm mb-6">
        <Text className="text-xl text-gray-500 mb-1">Welcome back,</Text>
        <Text className="text-3xl font-bold text-gray-900">{restaurant.name}</Text>
        <View className="flex-row items-center mt-3">
          <View className={`w-3 h-3 rounded-full mr-2 ${restaurant.is_open ? 'bg-green-500' : 'bg-red-500'}`} />
          <Text className="text-gray-600 font-medium">{restaurant.is_open ? 'Accepting Orders' : 'Currently Closed'}</Text>
        </View>
      </View>

      <View className="px-4">
        <Text className="text-lg font-bold text-gray-800 mb-4">Quick Actions</Text>
        
        <View className="flex-row flex-wrap justify-between">
          <Pressable 
            onPress={() => router.push('/menu')}
            className="bg-white w-[48%] p-4 rounded-2xl shadow-sm mb-4 items-center"
          >
            <View className="w-12 h-12 bg-blue-100 rounded-full items-center justify-center mb-3">
              <Text className="text-xl">🍔</Text>
            </View>
            <Text className="font-semibold text-gray-800 text-center">Menu Builder</Text>
            <Text className="text-xs text-gray-500 text-center mt-1">Manage items & stock</Text>
          </Pressable>

          <Pressable 
            onPress={() => router.push('/orders')}
            className="bg-white w-[48%] p-4 rounded-2xl shadow-sm mb-4 items-center"
          >
            <View className="w-12 h-12 bg-orange-100 rounded-full items-center justify-center mb-3">
              <Text className="text-xl">📋</Text>
            </View>
            <Text className="font-semibold text-gray-800 text-center">Live Orders</Text>
            <Text className="text-xs text-gray-500 text-center mt-1">Manage incoming orders</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}
