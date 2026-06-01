import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  Pressable,
  Alert,
  Vibration,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { apiClient } from '../src/api/client';

type OrderItem = {
  id: string;
  quantity: number;
  unit_price: string;
  subtotal: string;
  notes?: string;
  menu_item?: {
    name: string;
  };
};

type Order = {
  id: string;
  status: 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY_FOR_PICKUP' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';
  total_amount: string;
  delivery_fee: string;
  delivery_address: string;
  notes?: string;
  created_at: string;
  items: OrderItem[];
};

type Tab = 'active' | 'ready' | 'completed';

export default function LiveOrdersScreen() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('active');
  
  // Track seen order IDs to notify on new ones
  const seenOrderIds = useRef<Set<string>>(new Set());
  const isFirstLoad = useRef<boolean>(true);

  const fetchOrders = async (showLoadingIndicator = false) => {
    try {
      if (showLoadingIndicator) setLoading(true);
      setError(null);
      
      const data = await apiClient('/food/restaurants/me/orders');
      
      // Check for new pending orders
      if (!isFirstLoad.current) {
        const newPendingOrders = data.filter(
          (o: any) => o.status === 'PENDING' && !seenOrderIds.current.has(o.id)
        );
        
        if (newPendingOrders.length > 0) {
          // Vibrate device: wait 0ms, vibrate 500ms, wait 200ms, vibrate 500ms
          Vibration.vibrate([0, 500, 200, 500]);
          
          // Alert user visually
          Alert.alert(
            'New Order Incoming!',
            `You have received ${newPendingOrders.length} new order(s).`,
            [{ text: 'View' }]
          );
        }
      }

      // Update seen order IDs
      data.forEach((o: any) => seenOrderIds.current.add(o.id));
      isFirstLoad.current = false;

      setOrders(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load orders');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders(true);

    // Poll for new orders every 10 seconds
    const interval = setInterval(() => {
      fetchOrders(false);
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const handleUpdateStatus = async (orderId: string, status: string, statusLabel: string) => {
    Alert.alert(
      'Confirm Action',
      `Are you sure you want to mark this order as ${statusLabel}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              setLoading(true);
              await apiClient(`/food/restaurants/me/orders/${orderId}/status`, {
                method: 'PATCH',
                body: JSON.stringify({ status }),
              });
              await fetchOrders(false);
            } catch (err: any) {
              Alert.alert('Action Failed', err.message || 'Could not update order status.');
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  // Filter orders by tab
  const getFilteredOrders = () => {
    return orders.filter((order) => {
      if (activeTab === 'active') {
        return ['PENDING', 'CONFIRMED', 'PREPARING'].includes(order.status);
      } else if (activeTab === 'ready') {
        return ['READY_FOR_PICKUP', 'OUT_FOR_DELIVERY'].includes(order.status);
      } else {
        return ['DELIVERED', 'CANCELLED'].includes(order.status);
      }
    });
  };

  const getStatusBadgeColor = (status: Order['status']) => {
    switch (status) {
      case 'PENDING':
        return 'bg-amber-100 text-amber-800';
      case 'CONFIRMED':
        return 'bg-blue-100 text-blue-800';
      case 'PREPARING':
        return 'bg-indigo-100 text-indigo-800';
      case 'READY_FOR_PICKUP':
        return 'bg-teal-100 text-teal-800';
      case 'OUT_FOR_DELIVERY':
        return 'bg-purple-100 text-purple-800';
      case 'DELIVERED':
        return 'bg-green-100 text-green-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const renderOrder = ({ item }: { item: Order }) => {
    return (
      <View className="bg-white p-5 mb-4 rounded-2xl shadow-sm border border-gray-100">
        <View className="flex-row justify-between items-center mb-3">
          <View>
            <Text className="text-gray-500 text-xs">Order ID</Text>
            <Text className="font-bold text-gray-900 text-sm">{item.id.substring(0, 8).toUpperCase()}</Text>
          </View>
          <View className={`px-3 py-1 rounded-full ${getStatusBadgeColor(item.status)}`}>
            <Text className="text-xs font-semibold">{item.status.replace(/_/g, ' ')}</Text>
          </View>
        </View>

        {/* Order Items */}
        <View className="border-t border-b border-gray-100 py-3 my-2">
          {item.items.map((orderItem) => (
            <View key={orderItem.id} className="flex-row justify-between items-center py-1">
              <Text className="text-gray-800 font-medium flex-1">
                {orderItem.quantity}x {orderItem.menu_item?.name || 'Item'}
              </Text>
              <Text className="text-gray-600 font-semibold">₦{parseFloat(orderItem.subtotal)}</Text>
            </View>
          ))}
        </View>

        {/* Order Details */}
        <View className="mb-4">
          <Text className="text-gray-500 text-xs mt-1">Delivery Address</Text>
          <Text className="text-gray-800 text-sm">{item.delivery_address || 'N/A'}</Text>
          
          {item.notes && (
            <>
              <Text className="text-gray-500 text-xs mt-2">Notes</Text>
              <Text className="text-amber-800 bg-amber-50 p-2 rounded-lg text-xs italic mt-1">{item.notes}</Text>
            </>
          )}
        </View>

        {/* Summary */}
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-gray-600 font-medium">Total Amount</Text>
          <Text className="text-lg font-bold text-blue-600">₦{parseFloat(item.total_amount)}</Text>
        </View>

        {/* Action Buttons */}
        <View className="flex-row justify-end space-x-2">
          {item.status === 'PENDING' && (
            <>
              <Pressable
                onPress={() => handleUpdateStatus(item.id, 'CANCELLED', 'Rejected')}
                className="bg-red-50 px-4 py-2.5 rounded-xl border border-red-200"
              >
                <Text className="text-red-600 font-semibold text-sm">Reject</Text>
              </Pressable>
              <Pressable
                onPress={() => handleUpdateStatus(item.id, 'CONFIRMED', 'Accepted')}
                className="bg-blue-600 px-6 py-2.5 rounded-xl"
              >
                <Text className="text-white font-semibold text-sm">Accept Order</Text>
              </Pressable>
            </>
          )}

          {item.status === 'CONFIRMED' && (
            <Pressable
              onPress={() => handleUpdateStatus(item.id, 'PREPARING', 'Preparing')}
              className="bg-indigo-600 w-full py-3 rounded-xl items-center"
            >
              <Text className="text-white font-semibold text-sm">Start Preparing</Text>
            </Pressable>
          )}

          {item.status === 'PREPARING' && (
            <Pressable
              onPress={() => handleUpdateStatus(item.id, 'READY_FOR_PICKUP', 'Ready for Pickup')}
              className="bg-teal-600 w-full py-3 rounded-xl items-center"
            >
              <Text className="text-white font-semibold text-sm">Mark Ready for Pickup</Text>
            </Pressable>
          )}

          {item.status === 'READY_FOR_PICKUP' && (
            <View className="bg-teal-50 border border-teal-200 w-full py-3 rounded-xl items-center">
              <Text className="text-teal-700 font-semibold text-sm">Waiting for Delivery Rider</Text>
            </View>
          )}

          {item.status === 'OUT_FOR_DELIVERY' && (
            <View className="bg-purple-50 border border-purple-200 w-full py-3 rounded-xl items-center">
              <Text className="text-purple-700 font-semibold text-sm">Out for Delivery</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  const pendingCount = orders.filter((o) => o.status === 'PENDING').length;

  return (
    <View className="flex-1 bg-gray-50">
      {/* Tabs */}
      <View className="flex-row bg-white border-b border-gray-200 px-2">
        <Pressable
          onPress={() => setActiveTab('active')}
          className={`flex-1 items-center py-4 border-b-2 ${
            activeTab === 'active' ? 'border-blue-600' : 'border-transparent'
          }`}
        >
          <View className="flex-row items-center">
            <Text
              className={`font-semibold ${
                activeTab === 'active' ? 'text-blue-600' : 'text-gray-500'
              }`}
            >
              Active
            </Text>
            {pendingCount > 0 && (
              <View className="ml-2 bg-red-500 w-5 h-5 rounded-full items-center justify-center">
                <Text className="text-white text-[10px] font-bold">{pendingCount}</Text>
              </View>
            )}
          </View>
        </Pressable>

        <Pressable
          onPress={() => setActiveTab('ready')}
          className={`flex-1 items-center py-4 border-b-2 ${
            activeTab === 'ready' ? 'border-blue-600' : 'border-transparent'
          }`}
        >
          <Text
            className={`font-semibold ${
              activeTab === 'ready' ? 'text-blue-600' : 'text-gray-500'
            }`}
          >
            Ready & Out
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setActiveTab('completed')}
          className={`flex-1 items-center py-4 border-b-2 ${
            activeTab === 'completed' ? 'border-blue-600' : 'border-transparent'
          }`}
        >
          <Text
            className={`font-semibold ${
              activeTab === 'completed' ? 'text-blue-600' : 'text-gray-500'
            }`}
          >
            Completed
          </Text>
        </Pressable>
      </View>

      {/* Main Content */}
      {loading && orders.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#2563eb" />
          <Text className="mt-4 text-gray-500">Fetching live orders...</Text>
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center p-6">
          <Text className="text-red-500 text-center mb-4">{error}</Text>
          <Pressable onPress={() => fetchOrders(true)} className="bg-blue-600 px-6 py-3 rounded-lg">
            <Text className="text-white font-semibold">Try Again</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={getFilteredOrders()}
          keyExtractor={(item) => item.id}
          renderItem={renderOrder}
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            fetchOrders(false);
          }}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={
            <View className="items-center justify-center py-20">
              <Text className="text-gray-500 text-lg mb-2">No orders in this tab.</Text>
              <Text className="text-gray-400 text-center px-6">
                Active orders will show up here automatically.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}
