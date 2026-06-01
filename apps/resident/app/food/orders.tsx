import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  Pressable,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { apiClient } from '../../src/api/client';

type OrderItem = {
  id: string;
  quantity: number;
  unit_price: string;
  subtotal: string;
  menu_item?: {
    name: string;
  };
};

type Order = {
  id: string;
  status: 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY_FOR_PICKUP' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';
  total_amount: string;
  delivery_fee: string;
  created_at: string;
  restaurant?: {
    name: string;
  };
  items: OrderItem[];
};

export default function MyOrdersScreen() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = async (showLoading = false) => {
    try {
      if (showLoading) setLoading(true);
      const data = await apiClient('/food/orders/my');
      setOrders(data);
    } catch (err: any) {
      console.error('Error fetching orders:', err);
      Alert.alert('Error', err.message || 'Failed to load order history');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders(true);
  }, []);

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'PENDING':
        return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'CONFIRMED':
      case 'PREPARING':
        return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'READY_FOR_PICKUP':
      case 'OUT_FOR_DELIVERY':
        return 'bg-indigo-50 text-indigo-700 border-indigo-100';
      case 'DELIVERED':
        return 'bg-green-50 text-green-700 border-green-100';
      case 'CANCELLED':
        return 'bg-red-50 text-red-700 border-red-100';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-100';
    }
  };

  const getStatusLabel = (status: Order['status']) => {
    switch (status) {
      case 'PENDING':
        return 'Pending Acceptance';
      case 'CONFIRMED':
        return 'Order Accepted';
      case 'PREPARING':
        return 'Preparing Food';
      case 'READY_FOR_PICKUP':
        return 'Ready for Pickup';
      case 'OUT_FOR_DELIVERY':
        return 'Out for Delivery';
      case 'DELIVERED':
        return 'Delivered ✅';
      case 'CANCELLED':
        return 'Cancelled ❌';
      default:
        return status;
    }
  };

  const renderOrderItem = ({ item }: { item: Order }) => {
    const formattedDate = new Date(item.created_at).toLocaleDateString('en-NG', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

    const isOrderActive = !['DELIVERED', 'CANCELLED'].includes(item.status);

    return (
      <Pressable
        onPress={() => router.push(`/food/order/${item.id}`)}
        className="bg-white p-5 mb-4 rounded-2xl border border-gray-100 shadow-sm active:bg-gray-50 flex-row justify-between items-center"
      >
        <View className="flex-1 mr-4">
          <View className="flex-row items-center mb-2">
            <Text className="text-gray-900 font-black text-base mr-3" numberOfLines={1}>
              {item.restaurant?.name || 'Restaurant'}
            </Text>
            {isOrderActive && (
              <View className="bg-red-500 w-2 h-2 rounded-full" />
            )}
          </View>

          {/* Items Summary list */}
          <Text className="text-gray-500 text-xs font-semibold" numberOfLines={1}>
            {item.items.map((i) => `${i.quantity}x ${i.menu_item?.name || 'Item'}`).join(', ')}
          </Text>

          <Text className="text-gray-400 text-[10px] mt-2 font-medium">
            📅 {formattedDate}
          </Text>
        </View>

        <View className="items-end justify-between h-full py-1">
          <Text className="text-blue-600 font-black text-sm">
            ₦{parseFloat(item.total_amount).toLocaleString()}
          </Text>
          <View className={`mt-2.5 px-3 py-1 rounded-lg border text-center ${getStatusColor(item.status)}`}>
            <Text className="text-[10px] font-extrabold uppercase tracking-wide">
              {getStatusLabel(item.status)}
            </Text>
          </View>
        </View>
      </Pressable>
    );
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        renderItem={renderOrderItem}
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          fetchOrders(false);
        }}
        contentContainerStyle={{ padding: 20 }}
        ListEmptyComponent={
          <View className="items-center justify-center py-24">
            <Text className="text-gray-500 text-base font-bold">No orders found</Text>
            <Text className="text-gray-400 text-xs text-center px-6 mt-1.5">
              When you place orders, they will show up here so you can track them in real-time.
            </Text>
          </View>
        }
      />
    </View>
  );
}
