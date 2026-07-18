import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator, StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../src/context/AuthContext';
import { apiClient } from '../src/api/client';
import { colors, shadows } from '../src/theme/colors';
import StatCard from '../src/components/StatCard';
import ActionCard from '../src/components/ActionCard';

export default function MerchantHomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [restaurant, setRestaurant] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [toggling, setToggling] = useState(false);

  const fetchData = async () => {
    try {
      if (!refreshing) setLoading(true);
      setError(null);
      const [rest, stats] = await Promise.allSettled([
        apiClient('/food/restaurants/me'),
        apiClient('/food/restaurants/me/analytics/summary'),
      ]);
      if (rest.status === 'fulfilled') setRestaurant(rest.value);
      else if (rest.status === 'rejected' && (rest.reason?.message?.includes('not found') || rest.reason?.message?.includes('404'))) {
        setRestaurant(null);
      } else if (rest.status === 'rejected') {
        setError(rest.reason?.message || 'Failed to load');
      }
      if (stats.status === 'fulfilled') setAnalytics(stats.value);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const toggleOpen = async () => {
    if (!restaurant || toggling) return;
    setToggling(true);
    try {
      const updated = await apiClient('/food/restaurants/me', {
        method: 'PATCH',
        body: JSON.stringify({ is_open: !restaurant.is_open }),
      });
      setRestaurant(updated);
    } catch (err: any) {
      // ignore
    } finally {
      setToggling(false);
    }
  };

  // Loading
  if (loading) {
    return (
      <View style={{ paddingTop: insets.top + 60 }} className="flex-1 items-center justify-center" className="bg-[#1A1D23]">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="text-gray-400 mt-4 font-medium">Loading your dashboard...</Text>
      </View>
    );
  }

  // Error
  if (error) {
    return (
      <View className="flex-1 items-center justify-center bg-[#1A1D23] p-6">
        <Text className="text-5xl mb-4">😵</Text>
        <Text className="text-white text-lg font-bold mb-2">Something went wrong</Text>
        <Text className="text-gray-400 text-center mb-6">{error}</Text>
        <TouchableOpacity onPress={fetchData} className="bg-emerald-500 px-8 py-3 rounded-xl">
          <Text className="text-white font-bold">Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Not registered
  if (!restaurant) {
    return (
      <View className="flex-1 bg-[#1A1D23]" style={{ paddingTop: insets.top }}>
        <View className="flex-1 items-center justify-center px-8">
          <Text className="text-7xl mb-6">🍳</Text>
          <Text className="text-white text-3xl font-extrabold text-center mb-3">Welcome to CitiEats</Text>
          <Text className="text-gray-400 text-center text-base leading-6 mb-10">
            Register your restaurant and start receiving orders from thousands of customers in your district.
          </Text>
          <TouchableOpacity
            onPress={() => router.push('/register')}
            style={{ backgroundColor: colors.primary }}
            className="w-full py-4 rounded-2xl items-center"
            activeOpacity={0.8}
          >
            <Text className="text-white text-lg font-bold">Get Started →</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Dashboard
  const isOpen = restaurant.is_open;
  const pendingCount = analytics?.total_orders ?? 0;

  return (
    <View className="flex-1 bg-[#F8F9FA]">
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor={colors.primary} />
        }
      >
        {/* ── Dark Hero Header ── */}
        <View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#1A1D23' }]} />
        <View style={{ paddingTop: insets.top + 16, paddingHorizontal: 24, paddingBottom: 40 }}>
          <View className="flex-row justify-between items-center mb-1">
            <Text className="text-gray-400 text-sm font-medium">Good {getTimeOfDay()},</Text>
            <TouchableOpacity
              onPress={() => {/* TODO: profile screen */}}
              className="w-10 h-10 rounded-full bg-gray-700 items-center justify-center"
            >
              <Text className="text-white text-sm font-bold">
                {restaurant.name?.charAt(0)?.toUpperCase() || 'R'}
              </Text>
            </TouchableOpacity>
          </View>
          <Text className="text-white text-2xl font-extrabold mb-4" numberOfLines={1}>
            {restaurant.name}
          </Text>

          {/* Open/Closed Toggle */}
          <TouchableOpacity
            onPress={toggleOpen}
            disabled={toggling}
            activeOpacity={0.8}
            style={{
              backgroundColor: isOpen ? colors.primary : '#374151',
            }}
            className="flex-row items-center self-start px-5 py-2.5 rounded-full"
          >
            <View
              style={{ backgroundColor: isOpen ? '#FFFFFF' : '#6B7280' }}
              className="w-2.5 h-2.5 rounded-full mr-2.5"
            />
            <Text className="text-white font-bold text-sm">
              {toggling ? 'Updating...' : isOpen ? 'Open Now' : 'Closed'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* ── Stats Row ── */}
        <View style={{ marginTop: -16, paddingHorizontal: 16 }} className="flex-row flex-wrap">
          <StatCard
            label="Today's Orders"
            value={String(analytics?.total_orders ?? 0)}
            icon="📦"
          />
          <StatCard
            label="Revenue"
            value={`₦${Number(analytics?.total_revenue ?? 0).toLocaleString()}`}
            icon="💰"
          />
          <StatCard
            label="Avg Order"
            value={`₦${Number(analytics?.avg_order_value ?? 0).toLocaleString()}`}
            icon="📊"
          />
          <StatCard
            label="Cancelled"
            value={String(analytics?.cancelled_orders ?? 0)}
            icon="❌"
          />
        </View>

        {/* ── Quick Actions ── */}
        <View className="px-4 mt-2">
          <Text className="text-gray-900 text-lg font-extrabold mb-4">Quick Actions</Text>
          <View className="flex-row flex-wrap justify-between">
            <ActionCard
              icon="📋"
              iconBg="#EFF6FF"
              title="Live Orders"
              subtitle="Manage incoming orders"
              onPress={() => router.push('/orders')}
            />
            <ActionCard
              icon="🍔"
              iconBg="#E8FFF1"
              title="Menu Builder"
              subtitle="Manage items & stock"
              onPress={() => router.push('/menu')}
            />
            <ActionCard
              icon="🏷️"
              iconBg="#FFF8E1"
              title="Promo Codes"
              subtitle="Create & manage promos"
              onPress={() => {/* TODO */}}
            />
            <ActionCard
              icon="📊"
              iconBg="#F3F0FF"
              title="Analytics"
              subtitle="View sales insights"
              onPress={() => {/* TODO */}}
            />
            <ActionCard
              icon="📢"
              iconBg="#FFF0EB"
              title="Announcements"
              subtitle="Post updates to customers"
              onPress={() => {/* TODO */}}
            />
            <ActionCard
              icon="⚙️"
              iconBg="#F3F4F6"
              title="Settings"
              subtitle="Restaurant profile"
              onPress={() => {/* TODO */}}
            />
          </View>
        </View>

        {/* Bottom spacer */}
        <View className="h-12" />
      </ScrollView>
    </View>
  );
}

function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
