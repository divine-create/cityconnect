import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Pressable,
  Alert,
  Linking,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { apiClient } from '../../../src/api/client';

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
  delivery_address: string;
  notes?: string;
  created_at: string;
  restaurant?: {
    name: string;
    phone?: string;
  };
  items: OrderItem[];
};

type Rider = {
  name: string;
  phone: string;
  vehicle_type: string;
  plate_number?: string;
};

type DeliveryJob = {
  id: string;
  status: 'PENDING' | 'ASSIGNED' | 'PICKED_UP' | 'DELIVERED' | 'CANCELLED' | 'FAILED';
  fee: string;
  rider?: Rider | null;
};

export default function OrderTrackingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [order, setOrder] = useState<Order | null>(null);
  const [deliveryJob, setDeliveryJob] = useState<DeliveryJob | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      // Fetch user's orders and find the matching one
      const ordersData = await apiClient('/food/orders/my');
      const matchedOrder = ordersData.find((o: Order) => o.id === id);
      
      if (!matchedOrder) {
        throw new Error('Order not found');
      }
      setOrder(matchedOrder);

      // Fetch customer's delivery jobs and find the one related to this order
      const jobsData = await apiClient('/delivery/jobs/customer');
      const matchedJob = jobsData.find((j: any) => j.source_order_id === id);
      if (matchedJob) {
        setDeliveryJob(matchedJob);
      }
    } catch (err: any) {
      console.error('Error fetching tracking data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      loadData();
      
      // Poll every 5 seconds for real-time tracking updates
      const interval = setInterval(() => {
        loadData();
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [id]);

  const handleCall = (phone?: string) => {
    if (!phone) {
      Alert.alert('Unavailable', 'Contact number is not available.');
      return;
    }
    Linking.openURL(`tel:${phone}`).catch(() => {
      Alert.alert('Error', 'Unable to place call.');
    });
  };

  const getStepStatus = (step: number) => {
    if (!order) return 'inactive';

    const statusMap: Record<Order['status'], number> = {
      PENDING: 1,
      CONFIRMED: 2,
      PREPARING: 3,
      READY_FOR_PICKUP: 4,
      OUT_FOR_DELIVERY: 5,
      DELIVERED: 6,
      CANCELLED: 0,
    };

    const currentStep = statusMap[order.status];

    if (order.status === 'CANCELLED') return 'cancelled';
    if (currentStep >= step) return 'completed';
    if (currentStep === step - 1) return 'active';
    return 'inactive';
  };

  if (loading && !order) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (!order) {
    return (
      <View className="flex-1 items-center justify-center p-6 bg-gray-50">
        <Text className="text-gray-500 text-lg mb-4">We could not load your order.</Text>
        <Pressable onPress={() => router.replace('/')} className="bg-blue-600 px-6 py-3 rounded-lg">
          <Text className="text-white font-semibold">Back to Home</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>
        {/* Status Card Header */}
        <View className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm mb-5 items-center">
          <Text className="text-gray-400 text-xs font-bold uppercase tracking-wider">Restaurant Partner</Text>
          <Text className="text-gray-900 font-black text-xl mt-1">{order.restaurant?.name || 'Restaurant'}</Text>
          
          <View className="mt-3 bg-blue-50 border border-blue-100 px-5 py-2 rounded-xl">
            <Text className="text-blue-700 font-extrabold text-xs">
              💰 Order Total: ₦{parseFloat(order.total_amount).toLocaleString()}
            </Text>
          </View>
        </View>

        {/* Live Progress Timeline */}
        <View className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm mb-5">
          <Text className="text-gray-900 font-black text-base mb-5">Order Progress</Text>

          {order.status === 'CANCELLED' ? (
            <View className="bg-red-50 border border-red-100 p-4 rounded-xl items-center">
              <Text className="text-red-700 font-bold text-sm">Order Cancelled ❌</Text>
              <Text className="text-red-500 text-xs mt-1 text-center">Your payments have been fully refunded to your CitiPay wallet.</Text>
            </View>
          ) : (
            <View className="space-y-4">
              {/* Step 1: Placed */}
              <View className="flex-row items-start">
                <View className="items-center mr-4">
                  <View className={`w-6 h-6 rounded-full items-center justify-center border ${
                    getStepStatus(1) === 'completed' ? 'bg-green-500 border-green-500' : 'bg-blue-600 border-blue-600'
                  }`}>
                    <Text className="text-white text-[10px] font-black">✓</Text>
                  </View>
                  <View className="w-0.5 h-8 bg-green-500 mt-1" />
                </View>
                <View className="flex-1 pb-4">
                  <Text className="text-gray-900 font-bold text-sm">Order Placed</Text>
                  <Text className="text-gray-400 text-xs mt-0.5">We have received your order.</Text>
                </View>
              </View>

              {/* Step 2: Confirmed */}
              <View className="flex-row items-start">
                <View className="items-center mr-4">
                  <View className={`w-6 h-6 rounded-full items-center justify-center border ${
                    getStepStatus(2) === 'completed' ? 'bg-green-500 border-green-500' : 
                    getStepStatus(2) === 'active' ? 'bg-blue-600 border-blue-600' : 'bg-gray-100 border-gray-200'
                  }`}>
                    <Text className={`text-[10px] font-black ${
                      getStepStatus(2) === 'inactive' ? 'text-gray-400' : 'text-white'
                    }`}>{getStepStatus(2) === 'completed' ? '✓' : '2'}</Text>
                  </View>
                  <View className={`w-0.5 h-8 mt-1 ${getStepStatus(2) === 'completed' ? 'bg-green-500' : 'bg-gray-200'}`} />
                </View>
                <View className="flex-1 pb-4">
                  <Text className={`font-bold text-sm ${getStepStatus(2) === 'inactive' ? 'text-gray-400' : 'text-gray-900'}`}>Restaurant Accepted</Text>
                  <Text className="text-gray-400 text-xs mt-0.5">Partner is confirming details.</Text>
                </View>
              </View>

              {/* Step 3: Preparing */}
              <View className="flex-row items-start">
                <View className="items-center mr-4">
                  <View className={`w-6 h-6 rounded-full items-center justify-center border ${
                    getStepStatus(3) === 'completed' ? 'bg-green-500 border-green-500' : 
                    getStepStatus(3) === 'active' ? 'bg-blue-600 border-blue-600 animate-pulse' : 'bg-gray-100 border-gray-200'
                  }`}>
                    <Text className={`text-[10px] font-black ${
                      getStepStatus(3) === 'inactive' ? 'text-gray-400' : 'text-white'
                    }`}>{getStepStatus(3) === 'completed' ? '✓' : '3'}</Text>
                  </View>
                  <View className={`w-0.5 h-8 mt-1 ${getStepStatus(3) === 'completed' ? 'bg-green-500' : 'bg-gray-200'}`} />
                </View>
                <View className="flex-1 pb-4">
                  <Text className={`font-bold text-sm ${getStepStatus(3) === 'inactive' ? 'text-gray-400' : 'text-gray-900'}`}>Cooking Food 🍳</Text>
                  <Text className="text-gray-400 text-xs mt-0.5">Chef is preparing your fresh meal.</Text>
                </View>
              </View>

              {/* Step 4: Ready */}
              <View className="flex-row items-start">
                <View className="items-center mr-4">
                  <View className={`w-6 h-6 rounded-full items-center justify-center border ${
                    getStepStatus(4) === 'completed' ? 'bg-green-500 border-green-500' : 
                    getStepStatus(4) === 'active' ? 'bg-blue-600 border-blue-600' : 'bg-gray-100 border-gray-200'
                  }`}>
                    <Text className={`text-[10px] font-black ${
                      getStepStatus(4) === 'inactive' ? 'text-gray-400' : 'text-white'
                    }`}>{getStepStatus(4) === 'completed' ? '✓' : '4'}</Text>
                  </View>
                  <View className={`w-0.5 h-8 mt-1 ${getStepStatus(4) === 'completed' ? 'bg-green-500' : 'bg-gray-200'}`} />
                </View>
                <View className="flex-1 pb-4">
                  <Text className={`font-bold text-sm ${getStepStatus(4) === 'inactive' ? 'text-gray-400' : 'text-gray-900'}`}>Ready for Pickup</Text>
                  <Text className="text-gray-400 text-xs mt-0.5">Waiting for delivery rider assignment.</Text>
                </View>
              </View>

              {/* Step 5: En Route */}
              <View className="flex-row items-start">
                <View className="items-center mr-4">
                  <View className={`w-6 h-6 rounded-full items-center justify-center border ${
                    getStepStatus(5) === 'completed' ? 'bg-green-500 border-green-500' : 
                    getStepStatus(5) === 'active' ? 'bg-blue-600 border-blue-600' : 'bg-gray-100 border-gray-200'
                  }`}>
                    <Text className={`text-[10px] font-black ${
                      getStepStatus(5) === 'inactive' ? 'text-gray-400' : 'text-white'
                    }`}>{getStepStatus(5) === 'completed' ? '✓' : '5'}</Text>
                  </View>
                  <View className={`w-0.5 h-8 mt-1 ${getStepStatus(5) === 'completed' ? 'bg-green-500' : 'bg-gray-200'}`} />
                </View>
                <View className="flex-1 pb-4">
                  <Text className={`font-bold text-sm ${getStepStatus(5) === 'inactive' ? 'text-gray-400' : 'text-gray-900'}`}>Out for Delivery 🏍️</Text>
                  <Text className="text-gray-400 text-xs mt-0.5">Rider is bringing your order.</Text>
                </View>
              </View>

              {/* Step 6: Delivered */}
              <View className="flex-row items-start">
                <View className="items-center mr-4">
                  <View className={`w-6 h-6 rounded-full items-center justify-center border ${
                    getStepStatus(6) === 'completed' ? 'bg-green-500 border-green-500' : 'bg-gray-100 border-gray-200'
                  }`}>
                    <Text className={`text-[10px] font-black ${
                      getStepStatus(6) === 'completed' ? 'text-white' : 'text-gray-400'
                    }`}>✓</Text>
                  </View>
                </View>
                <View className="flex-1">
                  <Text className={`font-bold text-sm ${getStepStatus(6) === 'completed' ? 'text-green-600' : 'text-gray-400'}`}>Delivered!</Text>
                  <Text className="text-gray-400 text-xs mt-0.5">Enjoy your hot food!</Text>
                </View>
              </View>
            </View>
          )}
        </View>

        {/* Assigned Rider details card */}
        {deliveryJob && deliveryJob.rider && (
          <View className="bg-blue-600 p-6 rounded-2xl shadow-md mb-5 text-white">
            <Text className="text-blue-200 text-xs font-bold uppercase tracking-wider">Your Delivery Rider</Text>
            
            <View className="flex-row justify-between items-center mt-3">
              <View>
                <Text className="text-white font-extrabold text-lg">{deliveryJob.rider.name}</Text>
                <Text className="text-blue-100 text-xs mt-1">
                  🏍️ {deliveryJob.rider.vehicle_type} • {deliveryJob.rider.plate_number || 'No Plate'}
                </Text>
              </View>
              
              <Pressable
                onPress={() => handleCall(deliveryJob.rider?.phone)}
                className="bg-white/90 border border-blue-400 px-4 py-2.5 rounded-xl active:bg-white"
              >
                <Text className="text-blue-700 font-extrabold text-xs">📞 Contact Rider</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Order Details list */}
        <View className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <Text className="text-gray-900 font-black text-base mb-4">Order Items</Text>
          {order.items.map((item) => (
            <View key={item.id} className="flex-row justify-between items-center py-2 border-b border-gray-50 last:border-b-0">
              <Text className="text-gray-700 font-semibold text-sm">
                {item.quantity}x {item.menu_item?.name || 'Item'}
              </Text>
              <Text className="text-gray-900 font-black text-sm">
                ₦{parseFloat(item.subtotal).toLocaleString()}
              </Text>
            </View>
          ))}
          
          <View className="mt-4 pt-4 border-t border-gray-100 flex-row justify-between">
            <Text className="text-gray-400 font-semibold text-xs">DELIVERY ADDRESS</Text>
            <Text className="text-gray-800 font-bold text-xs text-right max-w-[65%]">{order.delivery_address}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Floating Button to Go Back */}
      <View className="absolute bottom-6 left-6 right-6">
        <Pressable
          onPress={() => router.replace('/food')}
          className="bg-gray-900 py-4.5 rounded-2xl items-center shadow-lg active:bg-black"
        >
          <Text className="text-white font-extrabold text-sm">Back to Food Directory</Text>
        </Pressable>
      </View>
    </View>
  );
}
