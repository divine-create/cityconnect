import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  FlatList,
  ActivityIndicator,
  Pressable,
  Alert,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { apiClient } from '../../src/api/client';

type FeedEvent = {
  id: string;
  type: string;
  title: string;
  body: string;
  created_at: string;
  payload?: any;
};

export default function IndexScreen() {
  const router = useRouter();
  const [feed, setFeed] = useState<FeedEvent[]>([]);
  const [walletBalance, setWalletBalance] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async (showLoading = false) => {
    try {
      if (showLoading) setLoading(true);
      
      // Fetch wallet balance
      const walletData = await apiClient('/payments/wallet');
      setWalletBalance(parseFloat(walletData.balance).toLocaleString());

      // Fetch district feed
      const feedData = await apiClient('/feed');
      setFeed(feedData.events || []);
    } catch (err: any) {
      console.error('Error fetching home dashboard data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData(true);
  }, []);

  const handleVerticalPress = (vertical: string, route?: string) => {
    if (route) {
      router.push(route);
    } else {
      Alert.alert(
        `${vertical} Coming Soon! 🚀`,
        `We are currently setting up the ${vertical} vertical in Yaba. It will be available shortly!`,
        [{ text: 'OK' }]
      );
    }
  };

  const getFeedIcon = (type: string) => {
    switch (type) {
      case 'CITY_NOTICE':
        return '📢';
      case 'FAST_DELIVERY_AVAILABLE':
        return '⚡';
      case 'AREA_DELIVERY_ACTIVE':
        return '🏍️';
      case 'FOOD_ORDER_PLACED':
        return '🍔';
      default:
        return '📍';
    }
  };

  const getFeedColor = (type: string) => {
    switch (type) {
      case 'CITY_NOTICE':
        return 'border-l-amber-500 bg-amber-50/50';
      case 'FAST_DELIVERY_AVAILABLE':
        return 'border-l-indigo-500 bg-indigo-50/50';
      case 'AREA_DELIVERY_ACTIVE':
        return 'border-l-green-500 bg-green-50/50';
      default:
        return 'border-l-blue-500 bg-blue-50/50';
    }
  };

  const renderFeedItem = ({ item }: { item: FeedEvent }) => {
    const timeString = new Date(item.created_at).toLocaleTimeString('en-NG', {
      hour: '2-digit',
      minute: '2-digit',
    });

    return (
      <View className={`p-4 mb-3 border-l-4 rounded-r-2xl border-y border-r border-gray-100 flex-row bg-white shadow-sm ${getFeedColor(item.type)}`}>
        <View className="w-10 h-10 rounded-full bg-white border border-gray-100 items-center justify-center mr-3.5 shadow-sm">
          <Text className="text-lg">{getFeedIcon(item.type)}</Text>
        </View>
        <View className="flex-1">
          <View className="flex-row justify-between items-start">
            <Text className="font-extrabold text-gray-900 text-sm flex-1 mr-2">{item.title}</Text>
            <Text className="text-[10px] font-bold text-gray-400">{timeString}</Text>
          </View>
          <Text className="text-gray-500 text-xs mt-1 leading-4">{item.body}</Text>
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

  // Sample static feed notices if the backend feed is empty (to make it feel fully alive)
  const defaultFeedNotices: FeedEvent[] = [
    {
      id: 'default-1',
      type: 'CITY_NOTICE',
      title: 'Welcome to CityConnect Yaba! 📢',
      body: 'Get foods, shopping, housing, and local district updates in one white-label city super app.',
      created_at: new Date().toISOString(),
    },
    {
      id: 'default-2',
      type: 'FAST_DELIVERY_AVAILABLE',
      title: 'Free Delivery Weekend! ⚡',
      body: 'Get fast 20-minute delivery from any local restaurant partner in Yaba. Pay via CitiPay wallet.',
      created_at: new Date(Date.now() - 3600000).toISOString(),
    },
  ];

  const activeFeed = feed.length > 0 ? feed : defaultFeedNotices;

  return (
    <View className="flex-1 bg-gray-50">
      {/* Scrollable Main Area */}
      <FlatList
        data={activeFeed}
        keyExtractor={(item) => item.id}
        renderItem={renderFeedItem}
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          loadData(false);
        }}
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        ListHeaderComponent={
          <>
            {/* Header Banner Block */}
            <View className="bg-blue-600 p-6 rounded-3xl shadow-md mb-6 relative overflow-hidden">
              <View className="flex-row justify-between items-center">
                <View>
                  <Text className="text-blue-100 text-xs font-bold uppercase tracking-wider">Super App Portal</Text>
                  <Text className="text-white font-black text-2xl mt-1">📍 Yaba, Lagos</Text>
                </View>
                <Pressable
                  onPress={() => router.push('/wallet')}
                  className="bg-white/10 px-4 py-2 rounded-2xl border border-white/20 active:bg-white/20"
                >
                  <Text className="text-white font-extrabold text-xs">Wallet: ₦{walletBalance || '0.00'}</Text>
                </Pressable>
              </View>
              
              <Text className="text-blue-200 text-xs mt-6 leading-4 font-semibold">
                Welcome back to your CityConnect. Select a service below to begin.
              </Text>
            </View>

            {/* Verticals Action Grid */}
            <Text className="font-black text-gray-900 text-base mb-4 uppercase tracking-wider">Our District Services</Text>
            <View className="flex-row justify-between mb-6">
              {/* CitiEats */}
              <Pressable
                onPress={() => handleVerticalPress('CitiEats', '/(tabs)/food')}
                className="bg-white w-[23%] p-3 rounded-2xl border border-gray-100 shadow-sm items-center active:bg-gray-50"
              >
                <View className="w-10 h-10 bg-orange-100 rounded-full items-center justify-center mb-2 shadow-inner">
                  <Text className="text-lg">🍔</Text>
                </View>
                <Text className="font-extrabold text-gray-800 text-[10px] text-center">CitiEats</Text>
              </Pressable>

              {/* CitiMarket */}
              <Pressable
                onPress={() => handleVerticalPress('CitiMarket')}
                className="bg-white w-[23%] p-3 rounded-2xl border border-gray-100 shadow-sm items-center active:bg-gray-50"
              >
                <View className="w-10 h-10 bg-emerald-100 rounded-full items-center justify-center mb-2 shadow-inner">
                  <Text className="text-lg">🛍️</Text>
                </View>
                <Text className="font-extrabold text-gray-800 text-[10px] text-center">Shops</Text>
              </Pressable>

              {/* CitiHomes */}
              <Pressable
                onPress={() => handleVerticalPress('CitiHomes')}
                className="bg-white w-[23%] p-3 rounded-2xl border border-gray-100 shadow-sm items-center active:bg-gray-50"
              >
                <View className="w-10 h-10 bg-yellow-100 rounded-full items-center justify-center mb-2 shadow-inner">
                  <Text className="text-lg">🏠</Text>
                </View>
                <Text className="font-extrabold text-gray-800 text-[10px] text-center">Housing</Text>
              </Pressable>

              {/* CitiLive */}
              <Pressable
                onPress={() => handleVerticalPress('CitiLive')}
                className="bg-white w-[23%] p-3 rounded-2xl border border-gray-100 shadow-sm items-center active:bg-gray-50"
              >
                <View className="w-10 h-10 bg-purple-100 rounded-full items-center justify-center mb-2 shadow-inner">
                  <Text className="text-lg">🎟️</Text>
                </View>
                <Text className="font-extrabold text-gray-800 text-[10px] text-center">Events</Text>
              </Pressable>
            </View>

            {/* Real-time feed header */}
            <Text className="font-black text-gray-900 text-base mb-4 uppercase tracking-wider">Live Yaba Feed</Text>
          </>
        }
      />
    </View>
  );
}
