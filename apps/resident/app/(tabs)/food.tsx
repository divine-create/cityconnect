import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  Pressable,
  TextInput,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { apiClient } from '../../src/api/client';

type Restaurant = {
  id: string;
  name: string;
  cuisine_type: string;
  address: string;
  is_open: boolean;
  avg_rating: number;
  rating_count: number;
  prep_time_min: number;
};

export default function FoodScreen() {
  const router = useRouter();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');

  const fetchRestaurants = async (showLoading = false) => {
    try {
      if (showLoading) setLoading(true);
      const data = await apiClient('/food/restaurants?district_id=yaba-lagos');
      setRestaurants(data);
    } catch (err: any) {
      console.error('Error fetching restaurants:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchRestaurants(true);
  }, []);

  const filteredRestaurants = restaurants.filter(
    (r) =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.cuisine_type.toLowerCase().includes(search.toLowerCase())
  );

  const renderRestaurantItem = ({ item }: { item: Restaurant }) => {
    return (
      <Pressable
        onPress={() => router.push(`/food/restaurant/${item.id}`)}
        className="bg-white rounded-2xl mb-4 border border-gray-100 overflow-hidden shadow-sm active:opacity-95"
      >
        <View className="p-4 flex-row">
          {/* Mock image placeholder */}
          <View className="w-20 h-20 bg-orange-100 rounded-xl items-center justify-center mr-4">
            <Text className="text-2xl text-orange-600">🍔</Text>
          </View>

          <View className="flex-1 justify-between">
            <View>
              <View className="flex-row justify-between items-start">
                <Text className="font-bold text-gray-900 text-base flex-1 mr-2" numberOfLines={1}>
                  {item.name}
                </Text>
                <View className="bg-orange-50 px-2 py-0.5 rounded-md">
                  <Text className="text-[10px] text-orange-700 font-extrabold">
                    {item.cuisine_type}
                  </Text>
                </View>
              </View>
              <Text className="text-gray-400 text-xs mt-1" numberOfLines={1}>
                {item.address}
              </Text>
            </View>

            <View className="flex-row items-center mt-2 justify-between">
              <View className="flex-row items-center space-x-3">
                <Text className="text-xs text-gray-500 font-semibold">
                  ⏱️ {item.prep_time_min} min prep
                </Text>
                <Text className="text-xs text-yellow-600 font-bold">
                  ⭐ {item.avg_rating > 0 ? item.avg_rating.toFixed(1) : 'New'}
                </Text>
              </View>
              <Text
                className={`text-xs font-bold ${
                  item.is_open ? 'text-green-600' : 'text-gray-400'
                }`}
              >
                {item.is_open ? '● Open' : '● Closed'}
              </Text>
            </View>
          </View>
        </View>
      </Pressable>
    );
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#2563eb" />
        <Text className="mt-4 text-gray-500">Searching for restaurants in Yaba...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      {/* Search Header */}
      <View className="bg-white px-5 pt-8 pb-4 border-b border-gray-200 shadow-sm">
        <Text className="text-gray-900 font-black text-2xl mb-3">CitiEats Lagos</Text>
        
        <View className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 flex-row items-center">
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search food, restaurants, or cuisines..."
            className="flex-1 text-gray-800 text-sm"
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')}>
              <Text className="text-gray-400 text-xs font-bold">Clear</Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Restaurants List */}
      <FlatList
        data={filteredRestaurants}
        keyExtractor={(item) => item.id}
        renderItem={renderRestaurantItem}
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          fetchRestaurants(false);
        }}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={
          <View className="items-center justify-center py-20">
            <Text className="text-gray-500 text-base font-semibold">No restaurants found</Text>
            <Text className="text-gray-400 text-xs text-center px-6 mt-1">
              Try modifying your search or pull down to reload open spots.
            </Text>
          </View>
        }
      />

      {/* Order History link floating button */}
      <View className="absolute bottom-6 right-6">
        <Pressable
          onPress={() => router.push('/food/orders')}
          className="bg-blue-600 px-5 py-3.5 rounded-full shadow-lg flex-row items-center space-x-2 active:bg-blue-700"
        >
          <Text className="text-white font-bold text-sm">📋 My Orders</Text>
        </Pressable>
      </View>
    </View>
  );
}
