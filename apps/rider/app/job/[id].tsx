import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  Pressable,
  Alert,
  ScrollView,
  Linking,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { apiClient } from '../../src/api/client';

type Job = {
  id: string;
  status: 'PENDING' | 'ASSIGNED' | 'PICKED_UP' | 'DELIVERED' | 'CANCELLED';
  source_module: string;
  pickup_address: string;
  pickup_lat?: number;
  pickup_lng?: number;
  dropoff_address: string;
  dropoff_lat?: number;
  dropoff_lng?: number;
  fee: string;
  customer_phone?: string;
  created_at: string;
  assigned_at?: string;
  picked_up_at?: string;
  delivered_at?: string;
};

export default function JobDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchJob = async () => {
    try {
      setLoading(true);
      const data = await apiClient(`/delivery/jobs/${id}`);
      setJob(data);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to fetch job details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchJob();
  }, [id]);

  const handleAcceptJob = async () => {
    try {
      setActionLoading(true);
      await apiClient(`/delivery/jobs/${id}/accept`, {
        method: 'POST',
      });
      Alert.alert('Job Accepted', 'You have been assigned this delivery job.', [
        { text: 'OK', onPress: () => router.replace('/') },
      ]);
    } catch (err: any) {
      Alert.alert('Failed to Accept Job', err.message || 'Something went wrong.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateStatus = async (status: 'PICKED_UP' | 'DELIVERED', label: string) => {
    try {
      setActionLoading(true);
      await apiClient(`/delivery/jobs/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      Alert.alert('Status Updated', `Job marked as ${label}.`, [
        {
          text: 'OK',
          onPress: () => {
            if (status === 'DELIVERED') {
              router.replace('/');
            } else {
              fetchJob();
            }
          },
        },
      ]);
    } catch (err: any) {
      Alert.alert('Update Failed', err.message || 'Something went wrong.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenMap = (lat?: number, lng?: number, label?: string) => {
    if (!lat || !lng) {
      Alert.alert('Map Error', 'Location coordinates are not available.');
      return;
    }
    const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
    const latLng = `${lat},${lng}`;
    const url = Platform.select({
      ios: `${scheme}${label}@${latLng}`,
      android: `${scheme}${latLng}(${label})`,
      web: `https://www.google.com/maps/search/?api=1&query=${latLng}`,
    });

    if (url) {
      Linking.openURL(url).catch(() => {
        Alert.alert('Error', 'Unable to open map application.');
      });
    }
  };

  const handleCallCustomer = () => {
    if (!job?.customer_phone) {
      Alert.alert('Contact Error', 'Customer phone number is not available.');
      return;
    }
    Linking.openURL(`tel:${job.customer_phone}`).catch(() => {
      Alert.alert('Error', 'Unable to make phone call.');
    });
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (!job) {
    return (
      <View className="flex-1 items-center justify-center p-6 bg-gray-50">
        <Text className="text-gray-500 text-lg mb-4">Job not found.</Text>
        <Pressable onPress={() => router.replace('/')} className="bg-blue-600 px-6 py-3 rounded-lg">
          <Text className="text-white font-semibold">Back to Dashboard</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-gray-50" contentContainerStyle={{ paddingBottom: 40 }}>
      {/* Route Card */}
      <View className="bg-white p-6 border-b border-gray-200 shadow-sm mb-4">
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-xs text-gray-400">
            Job ID: {job.id.toUpperCase()}
          </Text>
          <View className={`px-3 py-1 rounded-full ${
            job.status === 'DELIVERED' ? 'bg-green-100 text-green-800' :
            job.status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
            'bg-blue-100 text-blue-800'
          }`}>
            <Text className="text-xs font-semibold">{job.status}</Text>
          </View>
        </View>

        {/* Pickup Details */}
        <View className="mb-4 flex-row justify-between items-start">
          <View className="flex-1 mr-4">
            <Text className="text-xs font-bold text-gray-400 uppercase">Pickup Location</Text>
            <Text className="text-gray-800 font-semibold text-sm mt-1">{job.pickup_address}</Text>
          </View>
          {job.pickup_lat && job.pickup_lng && (
            <Pressable
              onPress={() => handleOpenMap(job.pickup_lat, job.pickup_lng, 'Pickup')}
              className="bg-blue-50 px-3 py-2 rounded-xl border border-blue-200"
            >
              <Text className="text-blue-600 font-bold text-xs">Map</Text>
            </Pressable>
          )}
        </View>

        {/* Dropoff Details */}
        <View className="mb-4 flex-row justify-between items-start">
          <View className="flex-1 mr-4">
            <Text className="text-xs font-bold text-gray-400 uppercase">Dropoff Location</Text>
            <Text className="text-gray-800 font-semibold text-sm mt-1">{job.dropoff_address}</Text>
          </View>
          {job.dropoff_lat && job.dropoff_lng && (
            <Pressable
              onPress={() => handleOpenMap(job.dropoff_lat, job.dropoff_lng, 'Dropoff')}
              className="bg-blue-50 px-3 py-2 rounded-xl border border-blue-200"
            >
              <Text className="text-blue-600 font-bold text-xs">Map</Text>
            </Pressable>
          )}
        </View>

        {/* Phone Contact */}
        {job.customer_phone && job.status !== 'PENDING' && (
          <View className="mt-2 pt-4 border-t border-gray-100 flex-row justify-between items-center">
            <View>
              <Text className="text-xs text-gray-400 font-bold uppercase">Customer Contact</Text>
              <Text className="text-gray-800 font-semibold text-sm mt-0.5">{job.customer_phone}</Text>
            </View>
            <Pressable
              onPress={handleCallCustomer}
              className="bg-green-50 px-4 py-2 rounded-xl border border-green-200"
            >
              <Text className="text-green-600 font-bold text-xs">📞 Call</Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Pricing / Fees Details */}
      <View className="bg-white p-6 border-b border-gray-200 shadow-sm mb-6">
        <Text className="text-xs text-gray-400 font-bold uppercase mb-2">Delivery Earnings</Text>
        <View className="flex-row justify-between items-center">
          <Text className="text-gray-600 font-medium">Payout Rate</Text>
          <Text className="text-2xl font-extrabold text-blue-600">₦{parseFloat(job.fee)}</Text>
        </View>
        <Text className="text-gray-400 text-xs mt-2">
          Settled instantly into your wallet upon marking delivery as complete.
        </Text>
      </View>

      {/* Timestamps */}
      {(job.assigned_at || job.picked_up_at || job.delivered_at) && (
        <View className="bg-white p-6 border-b border-gray-200 shadow-sm mb-6 space-y-2">
          <Text className="text-xs text-gray-400 font-bold uppercase mb-2">Timeline</Text>
          {job.assigned_at && (
            <View className="flex-row justify-between">
              <Text className="text-gray-500 text-xs">Assigned At</Text>
              <Text className="text-gray-700 text-xs">{new Date(job.assigned_at).toLocaleTimeString()}</Text>
            </View>
          )}
          {job.picked_up_at && (
            <View className="flex-row justify-between">
              <Text className="text-gray-500 text-xs">Picked Up At</Text>
              <Text className="text-gray-700 text-xs">{new Date(job.picked_up_at).toLocaleTimeString()}</Text>
            </View>
          )}
          {job.delivered_at && (
            <View className="flex-row justify-between">
              <Text className="text-gray-500 text-xs">Delivered At</Text>
              <Text className="text-gray-700 text-xs">{new Date(job.delivered_at).toLocaleTimeString()}</Text>
            </View>
          )}
        </View>
      )}

      {/* Action Buttons */}
      <View className="px-6 mt-4">
        {actionLoading ? (
          <ActivityIndicator size="large" color="#2563eb" />
        ) : (
          <>
            {job.status === 'PENDING' && (
              <Pressable
                onPress={handleAcceptJob}
                className="bg-blue-600 w-full py-4 rounded-xl items-center shadow-md active:bg-blue-700"
              >
                <Text className="text-white text-base font-bold">Accept Delivery Job</Text>
              </Pressable>
            )}

            {job.status === 'ASSIGNED' && (
              <Pressable
                onPress={() => handleUpdateStatus('PICKED_UP', 'Picked Up')}
                className="bg-indigo-600 w-full py-4 rounded-xl items-center shadow-md active:bg-indigo-700"
              >
                <Text className="text-white text-base font-bold">Confirm Picked Up (At Store)</Text>
              </Pressable>
            )}

            {job.status === 'PICKED_UP' && (
              <Pressable
                onPress={() => handleUpdateStatus('DELIVERED', 'Delivered')}
                className="bg-green-600 w-full py-4 rounded-xl items-center shadow-md active:bg-green-700"
              >
                <Text className="text-white text-base font-bold">Complete Delivery (At Customer)</Text>
              </Pressable>
            )}

            {job.status === 'DELIVERED' && (
              <View className="bg-green-50 border border-green-200 w-full py-4 rounded-xl items-center">
                <Text className="text-green-700 text-base font-bold">Delivery Completed ✅</Text>
              </View>
            )}

            {job.status === 'CANCELLED' && (
              <View className="bg-red-50 border border-red-200 w-full py-4 rounded-xl items-center">
                <Text className="text-red-700 text-base font-bold">Delivery Cancelled ❌</Text>
              </View>
            )}
          </>
        )}
      </View>
    </ScrollView>
  );
}
