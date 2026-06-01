import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  Pressable,
  Switch,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { apiClient } from '../src/api/client';

type Job = {
  id: string;
  status: 'PENDING' | 'ASSIGNED' | 'PICKED_UP' | 'DELIVERED' | 'CANCELLED';
  source_module: string;
  pickup_address: string;
  dropoff_address: string;
  fee: string;
  created_at: string;
};

type RiderProfile = {
  id: string;
  name: string;
  is_online: boolean;
  is_verified: boolean;
  district_id: string;
};

type RiderStats = {
  total_deliveries: number;
  today_deliveries: number;
  is_online: boolean;
  is_verified: boolean;
};

export default function RiderDashboardScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<RiderProfile | null>(null);
  const [stats, setStats] = useState<RiderStats | null>(null);
  const [activeJobs, setActiveJobs] = useState<Job[]>([]);
  const [availableJobs, setAvailableJobs] = useState<Job[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [toggling, setToggling] = useState(false);

  const loadData = async (showLoadingIndicator = false) => {
    try {
      if (showLoadingIndicator) setLoading(true);
      
      // 1. Fetch Rider Profile
      let riderProfile;
      try {
        riderProfile = await apiClient('/delivery/riders/me');
      } catch (err: any) {
        if (err.message && err.message.includes('not found')) {
          // Redirect to register screen if profile doesn't exist
          router.replace('/register');
          return;
        }
        throw err;
      }

      setProfile(riderProfile);

      // 2. Fetch Stats
      const riderStats = await apiClient('/delivery/riders/me/stats');
      setStats(riderStats);

      // 3. Fetch Jobs
      if (riderProfile.is_online) {
        // Fetch active assigned jobs
        const mine = await apiClient('/delivery/jobs/mine');
        const active = mine.filter((j: Job) => ['ASSIGNED', 'PICKED_UP'].includes(j.status));
        setActiveJobs(active);

        // Fetch available jobs in the district
        const pending = await apiClient(`/delivery/jobs/pending?district_id=${riderProfile.district_id}`);
        setAvailableJobs(pending);
      } else {
        setActiveJobs([]);
        setAvailableJobs([]);
      }

    } catch (err: any) {
      console.error('Error fetching rider data:', err);
      Alert.alert('Error', err.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData(true);
  }, []);

  const handleToggleOnline = async (value: boolean) => {
    if (!profile) return;
    if (!profile.is_verified && value) {
      Alert.alert('Verification Pending', 'Your profile must be verified by admin before going online.');
      return;
    }

    try {
      setToggling(true);
      await apiClient('/delivery/riders/me/status', {
        method: 'PATCH',
        body: JSON.stringify({ is_online: value }),
      });
      await loadData(false);
    } catch (err: any) {
      Alert.alert('Status Update Failed', err.message || 'Something went wrong.');
    } finally {
      setToggling(false);
    }
  };

  const handleJobDetails = (jobId: string) => {
    router.push(`/job/${jobId}`);
  };

  const renderJobItem = ({ item }: { item: Job }) => {
    const isActive = item.status !== 'PENDING';
    return (
      <Pressable
        onPress={() => handleJobDetails(item.id)}
        className="bg-white p-5 mb-4 rounded-2xl shadow-sm border border-gray-100 flex-row justify-between items-center active:bg-gray-50"
      >
        <View className="flex-1 mr-4">
          <View className="flex-row items-center mb-2">
            <View className={`px-2.5 py-0.5 rounded-full mr-2 ${
              item.source_module === 'food' ? 'bg-orange-100' : 'bg-blue-100'
            }`}>
              <Text className={`text-[10px] font-bold ${
                item.source_module === 'food' ? 'text-orange-800' : 'text-blue-800'
              }`}>
                {item.source_module === 'food' ? 'CitiEats' : 'CitiMarket'}
              </Text>
            </View>
            <Text className="text-gray-400 text-xs">
              ID: {item.id.substring(0, 8).toUpperCase()}
            </Text>
          </View>

          <View className="space-y-1">
            <Text className="text-gray-800 text-sm font-semibold truncate">
              📍 Pick Up: {item.pickup_address}
            </Text>
            <Text className="text-gray-800 text-sm font-semibold truncate">
              🏁 Drop Off: {item.dropoff_address}
            </Text>
          </View>
        </View>

        <View className="items-end">
          <Text className="text-lg font-extrabold text-blue-600">₦{parseFloat(item.fee)}</Text>
          <Text className={`text-xs font-semibold mt-1 px-2.5 py-0.5 rounded-full ${
            item.status === 'PICKED_UP' ? 'bg-indigo-100 text-indigo-800' : 
            item.status === 'ASSIGNED' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
          }`}>
            {item.status === 'PENDING' ? 'Available' : item.status.replace(/_/g, ' ')}
          </Text>
        </View>
      </Pressable>
    );
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#2563eb" />
        <Text className="mt-4 text-gray-500">Checking profile and loading jobs...</Text>
      </View>
    );
  }

  const isOnline = profile?.is_online ?? false;
  const isVerified = profile?.is_verified ?? false;

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header Profile Summary */}
      <View className="bg-white p-5 border-b border-gray-200">
        <View className="flex-row justify-between items-center mb-4">
          <View>
            <Text className="text-gray-500 text-xs">Welcome back,</Text>
            <Text className="text-lg font-bold text-gray-900">{profile?.name || 'Rider'}</Text>
            {!isVerified && (
              <Text className="text-red-500 text-xs font-semibold mt-0.5">⚠️ Account Not Verified</Text>
            )}
          </View>
          <View className="flex-row items-center space-x-2">
            <Text className={`font-semibold text-sm ${isOnline ? 'text-green-600' : 'text-gray-500'}`}>
              {isOnline ? 'Online' : 'Offline'}
            </Text>
            <Switch
              value={isOnline}
              onValueChange={handleToggleOnline}
              disabled={toggling || (!isVerified && !isOnline)}
              trackColor={{ false: '#d1d5db', true: '#86efac' }}
              thumbColor={isOnline ? '#22c55e' : '#f3f4f6'}
            />
          </View>
        </View>

        {/* Stats Grid */}
        <View className="flex-row justify-between mt-2">
          <View className="bg-gray-50 p-4 rounded-2xl flex-1 mr-2 border border-gray-100 items-center">
            <Text className="text-gray-500 text-xs">Today's Trips</Text>
            <Text className="text-xl font-extrabold text-gray-900 mt-1">
              {stats?.today_deliveries ?? 0}
            </Text>
          </View>
          <View className="bg-gray-50 p-4 rounded-2xl flex-1 ml-2 border border-gray-100 items-center">
            <Text className="text-gray-500 text-xs">Total Earnings</Text>
            <Text className="text-xl font-extrabold text-blue-600 mt-1">
              ₦{((stats?.total_deliveries ?? 0) * 500)}
            </Text>
          </View>
        </View>
      </View>

      {/* Jobs List */}
      {!isOnline ? (
        <View className="flex-1 justify-center items-center p-6">
          <Text className="text-gray-500 text-lg mb-2">You are currently Offline</Text>
          <Text className="text-gray-400 text-center px-4">
            Toggle your status to Online to view available deliveries and start receiving orders.
          </Text>
        </View>
      ) : (
        <FlatList
          data={[...activeJobs, ...availableJobs]}
          keyExtractor={(item) => item.id}
          renderItem={renderJobItem}
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            loadData(false);
          }}
          contentContainerStyle={{ padding: 16 }}
          ListHeaderComponent={
            activeJobs.length > 0 ? (
              <Text className="font-bold text-gray-900 text-base mb-3 mt-1">My Active Jobs</Text>
            ) : null
          }
          ListEmptyComponent={
            <View className="items-center justify-center py-20">
              <Text className="text-gray-500 text-lg mb-2">No jobs available right now</Text>
              <Text className="text-gray-400 text-center px-6">
                Pull down to refresh. New available orders in Lagos Yaba will show up here automatically.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}
