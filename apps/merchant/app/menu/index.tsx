import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, ActivityIndicator, TouchableOpacity, Image, StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiClient } from '../../src/api/client';
import { colors, shadows } from '../../src/theme/colors';
import EmptyState from '../../src/components/EmptyState';

export default function MenuListScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(true);
  const [menuItems, setMenuItems] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { fetchMenu(); }, []);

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

  const toggleAvailability = async (itemId: string, current: boolean) => {
    try {
      await apiClient(`/food/restaurants/me/menu/${itemId}/availability`, {
        method: 'PATCH',
        body: JSON.stringify({ is_available: !current }),
      });
      setMenuItems((prev) =>
        prev.map((i) => (i.id === itemId ? { ...i, is_available: !current } : i))
      );
    } catch (err: any) {
      // ignore for now
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={[shadows.sm]} className="bg-white rounded-2xl p-4 mb-3 mx-1 flex-row items-center">
      <View className="w-16 h-16 rounded-xl mr-4 overflow-hidden bg-gray-100">
        {item.image_url ? (
          <Image source={{ uri: item.image_url }} className="w-full h-full" />
        ) : (
          <View className="flex-1 items-center justify-center">
            <Text className="text-2xl">🍽️</Text>
          </View>
        )}
      </View>
      <View className="flex-1">
        <Text className="text-gray-900 font-bold text-base" numberOfLines={1}>{item.name}</Text>
        <Text className="text-gray-400 text-xs mt-0.5" numberOfLines={1}>{item.description || 'No description'}</Text>
        <Text style={{ color: colors.primary }} className="font-extrabold text-base mt-1">₦{Number(item.price).toLocaleString()}</Text>
      </View>
      <TouchableOpacity
        onPress={() => toggleAvailability(item.id, item.is_available)}
        activeOpacity={0.7}
        className="px-3 py-2 rounded-xl ml-2"
        style={{
          backgroundColor: item.is_available ? colors.successBg : '#FEF2F2',
        }}
      >
        <Text
          style={{ color: item.is_available ? colors.success : colors.error }}
          className="text-xs font-bold"
        >
          {item.is_available ? 'In Stock' : '86\'d'}
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View className="flex-1 bg-[#F8F9FA]">
      {/* ── Dark Header ── */}
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#1A1D23', height: insets.top + 120 }]} />
      <View style={{ paddingTop: insets.top + 16, paddingHorizontal: 24, paddingBottom: 16 }}>
        <View className="flex-row items-center justify-between mb-1">
          <TouchableOpacity onPress={() => router.back()}>
            <Text className="text-gray-400 text-sm font-medium">← Back</Text>
          </TouchableOpacity>
          <Text className="text-gray-500 text-xs font-medium">{menuItems.length} items</Text>
        </View>
        <Text className="text-white text-2xl font-extrabold">Menu Builder</Text>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center p-6">
          <Text className="text-4xl mb-3">😵</Text>
          <Text className="text-red-500 font-bold text-center mb-4">{error}</Text>
          <TouchableOpacity onPress={fetchMenu} className="bg-emerald-500 px-6 py-3 rounded-xl">
            <Text className="text-white font-bold">Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={menuItems}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          ListEmptyComponent={
            <EmptyState
              icon="🍔"
              title="Your menu is empty"
              subtitle="Add your first item to start receiving orders from hungry customers!"
              actionLabel="Add First Item"
              onAction={() => router.push('/menu/add')}
            />
          }
        />
      )}

      {/* ── Floating Action Button ── */}
      <TouchableOpacity
        onPress={() => router.push('/menu/add')}
        activeOpacity={0.8}
        style={{ backgroundColor: colors.primary }}
        className="absolute bottom-8 right-6 w-16 h-16 rounded-2xl items-center justify-center"
      >
        <Text className="text-white text-3xl font-light">+</Text>
      </TouchableOpacity>
    </View>
  );
}
