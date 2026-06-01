import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, Pressable, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { apiClient } from '../../src/api/client';

export default function MenuListScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      setLoading(true);
      const data = await apiClient('/food/restaurants/me/menu');
      setMenuItems(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load menu');
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <View className="bg-white p-4 mb-3 rounded-xl shadow-sm flex-row items-center">
      <View className="w-16 h-16 bg-gray-200 rounded-lg mr-4 overflow-hidden">
        {item.image_url ? (
          <Image source={{ uri: item.image_url }} className="w-full h-full" />
        ) : (
          <View className="flex-1 items-center justify-center">
            <Text className="text-gray-400 text-xl">🍔</Text>
          </View>
        )}
      </View>
      <View className="flex-1">
        <Text className="text-lg font-semibold text-gray-900">{item.name}</Text>
        <Text className="text-gray-500 text-sm mb-1" numberOfLines={1}>{item.description || 'No description'}</Text>
        <Text className="text-blue-600 font-medium">₦{item.price}</Text>
      </View>
      <View className={`px-2 py-1 rounded-full ${item.is_available ? 'bg-green-100' : 'bg-red-100'}`}>
        <Text className={`text-xs ${item.is_available ? 'text-green-700' : 'text-red-700'}`}>
          {item.is_available ? 'In Stock' : 'Out'}
        </Text>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-gray-50">
      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#0000ff" />
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center p-6">
          <Text className="text-red-500 text-center mb-4">{error}</Text>
          <Pressable onPress={fetchMenu} className="bg-blue-600 px-6 py-3 rounded-lg">
            <Text className="text-white font-semibold">Try Again</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={menuItems}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          ListEmptyComponent={
            <View className="items-center justify-center py-10">
              <Text className="text-gray-500 text-lg mb-2">No menu items yet.</Text>
              <Text className="text-gray-400 text-center px-6">Add your first item to start receiving orders!</Text>
            </View>
          }
        />
      )}

      {/* Floating Action Button */}
      <Pressable 
        onPress={() => router.push('/menu/add')}
        className="absolute bottom-6 right-6 w-16 h-16 bg-blue-600 rounded-full items-center justify-center shadow-lg"
      >
        <Text className="text-white text-3xl pb-1">+</Text>
      </Pressable>
    </View>
  );
}
