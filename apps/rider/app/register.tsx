import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { apiClient } from '../src/api/client';

export default function RegisterRiderScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicleType, setVehicleType] = useState<'MOTORCYCLE' | 'BICYCLE' | 'CAR'>('MOTORCYCLE');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !phone.trim()) {
      Alert.alert('Validation Error', 'Please fill in all fields.');
      return;
    }

    try {
      setLoading(true);
      await apiClient('/delivery/riders/register', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          vehicle_type: vehicleType,
          district_id: 'yaba-lagos', // hardcoded launch district for MVP
        }),
      });

      Alert.alert('Registration Successful', 'Your rider profile is registered!', [
        {
          text: 'Proceed to Dashboard',
          onPress: () => {
            router.replace('/');
          },
        },
      ]);
    } catch (err: any) {
      Alert.alert('Registration Failed', err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-gray-50" contentContainerStyle={{ flexGrow: 1 }}>
      <View className="p-6 justify-center flex-1">
        <View className="items-center mb-8">
          <Text className="text-3xl font-extrabold text-blue-600">CitiMove Rider</Text>
          <Text className="text-gray-500 text-sm mt-2 text-center">
            Register your delivery profile and start earning in Lagos
          </Text>
        </View>

        <View className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
          <View className="mb-4">
            <Text className="text-gray-700 font-semibold mb-2">Full Name</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Tunde Alabi"
              className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-800 focus:border-blue-500"
            />
          </View>

          <View className="mb-5">
            <Text className="text-gray-700 font-semibold mb-2">Phone Number</Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="e.g. +2348012345678"
              keyboardType="phone-pad"
              className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-800 focus:border-blue-500"
            />
          </View>

          <View className="mb-6">
            <Text className="text-gray-700 font-semibold mb-3">Vehicle Type</Text>
            <View className="flex-row space-x-2">
              {(['MOTORCYCLE', 'BICYCLE', 'CAR'] as const).map((type) => (
                <Pressable
                  key={type}
                  onPress={() => setVehicleType(type)}
                  className={`flex-1 py-3 rounded-xl border items-center ${
                    vehicleType === type
                      ? 'bg-blue-600 border-blue-600'
                      : 'bg-white border-gray-200'
                  }`}
                >
                  <Text
                    className={`font-bold text-xs ${
                      vehicleType === type ? 'text-white' : 'text-gray-600'
                    }`}
                  >
                    {type}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <Pressable
            onPress={handleRegister}
            disabled={loading}
            className="bg-blue-600 w-full py-4 rounded-xl items-center shadow-sm active:bg-blue-700"
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white text-base font-bold">Complete Registration</Text>
            )}
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}
