import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, FlatList, ActivityIndicator, TouchableOpacity, Alert, Vibration, StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiClient } from '../src/api/client';
import { colors, shadows } from '../src/theme/colors';
import OrderCard from '../src/components/OrderCard';
import EmptyState from '../src/components/EmptyState';

type Tab = 'active' | 'ready' | 'completed';

export default function LiveOrdersScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('active');
  const seenOrderIds = useRef<Set<string>>(new Set());
  const isFirstLoad = useRef(true);

  const fetchOrders = async (showLoading = false) => {
    try {
      if (showLoading) setLoading(true);
      setError(null);
      const data = await apiClient('/food/restaurants/me/orders');

      if (!isFirstLoad.current) {
        const newPending = data.filter((o: any) => o.status === 'PENDING' && !seenOrderIds.current.has(o.id));
        if (newPending.length > 0) {
          Vibration.vibrate([0, 300, 150, 300]);
          Alert.alert('🔔 New Order!', `You have ${newPending.length} new order(s)`, [{ text: 'View' }]);
        }
      }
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
    const interval = setInterval(() => fetchOrders(false), 10000);
    return () => clearInterval(interval);
  }, []);

  const handleUpdateStatus = async (orderId: string, status: string, label: string) => {
    Alert.alert('Confirm', `Mark as ${label}?`, [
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
            Alert.alert('Failed', err.message || 'Could not update status');
            setLoading(false);
          }
        },
      },
    ];
  };

  const filtered = orders.filter((o) => {
    if (activeTab === 'active') return ['PENDING', 'CONFIRMED', 'PREPARING'].includes(o.status);
    if (activeTab === 'ready') return ['READY_FOR_PICKUP', 'OUT_FOR_DELIVERY'].includes(o.status);
    return ['DELIVERED', 'CANCELLED'].includes(o.status);
  });

  const pendingCount = orders.filter((o) => o.status === 'PENDING').length;

  const tabs: { key: Tab; label: string; count?: number }[] = [
    { key: 'active', label: 'Active', count: pendingCount },
    { key: 'ready', label: 'Ready' },
    { key: 'completed', label: 'Done' },
  ];

  return (
    <View className="flex-1 bg-[#F8F9FA]">
      {/* ── Dark Header ── */}
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#1A1D23', height: insets.top + 120 }]} />
      <View style={{ paddingTop: insets.top + 16, paddingHorizontal: 24, paddingBottom: 16 }}>
        <View className="flex-row items-center justify-between mb-4">
          <View>
            <Text className="text-gray-400 text-sm font-medium">Orders</Text>
            <Text className="text-white text-2xl font-extrabold">Live Orders</Text>
          </View>
          {pendingCount > 0 && (
            <View style={{ backgroundColor: colors.error }} className="px-3 py-1.5 rounded-full">
              <Text className="text-white font-extrabold text-sm">{pendingCount} new</Text>
            </View>
          )}
        </View>
      </View>

      {/* ── Tabs ── */}
      <View className="flex-row bg-white mx-4 rounded-2xl p-1.5" style={[shadows.sm]}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            onPress={() => setActiveTab(tab.key)}
            className="flex-1 flex-row items-center justify-center py-3 rounded-xl"
            style={{
              backgroundColor: activeTab === tab.key ? colors.primary : 'transparent',
            }}
            activeOpacity={0.7}
          >
            <Text
              className={`font-bold text-sm ${activeTab === tab.key ? 'text-white' : 'text-gray-500'}`}
            >
              {tab.label}
            </Text>
            {tab.count !== undefined && tab.count > 0 && (
              <View
                style={{
                  backgroundColor: activeTab === tab.key ? 'rgba(255,255,255,0.3)' : colors.error,
                }}
                className="ml-1.5 w-5 h-5 rounded-full items-center justify-center"
              >
                <Text className="text-white text-[10px] font-bold">{tab.count}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* ── Order List ── */}
      {loading && orders.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-gray-400 mt-4 font-medium">Fetching live orders...</Text>
        </View>
      ) : error ? (
        <View className="flex-1 items-center justify-center p-6">
          <Text className="text-4xl mb-3">😵</Text>
          <Text className="text-red-500 font-bold text-center mb-4">{error}</Text>
          <TouchableOpacity onPress={() => fetchOrders(true)} className="bg-emerald-500 px-6 py-3 rounded-xl">
            <Text className="text-white font-bold">Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={{ paddingHorizontal: 16 }}>
              <OrderCard order={item} onUpdateStatus={handleUpdateStatus} />
            </View>
          )}
          refreshing={refreshing}
          onRefresh={() => { setRefreshing(true); fetchOrders(false); }}
          contentContainerStyle={{ paddingTop: 12, paddingBottom: 40 }}
          ListEmptyComponent={
            <EmptyState
              icon="📭"
              title="No orders here"
              subtitle={activeTab === 'active'
                ? 'New incoming orders will appear here automatically.'
                : activeTab === 'ready'
                ? 'Orders ready for pickup will show up here.'
                : 'Completed orders will appear here.'}
            />
          }
        />
      )}
    </View>
  );
}
