import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { apiClient } from '../src/api/client';

export default function RegisterRestaurantScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    district_id: 'DIST-YABA-01', // Hardcoded default for MVP
    cuisine_type: '',
    phone: '',
  });

  const handleSubmit = async () => {
    if (!formData.name || !formData.address) {
      Alert.alert('Error', 'Please fill in the required fields (Name and Address).');
      return;
    }

    try {
      setLoading(true);
      await apiClient('/food/restaurants', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      
      Alert.alert('Success', 'Restaurant registered successfully!', [
        { text: 'OK', onPress: () => router.replace('/') }
      ]);
    } catch (error: any) {
      Alert.alert('Registration Failed', error.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-white px-6 pt-6">
      <Text className="text-2xl font-bold text-gray-900 mb-6">Restaurant Details</Text>

      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-1">Restaurant Name *</Text>
        <TextInput
          className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-base"
          placeholder="e.g. Mama Put Yaba"
          value={formData.name}
          onChangeText={(text) => setFormData({ ...formData, name: text })}
        />
      </View>

      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-1">Physical Address *</Text>
        <TextInput
          className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-base"
          placeholder="e.g. 12 Herbert Macaulay Way"
          value={formData.address}
          onChangeText={(text) => setFormData({ ...formData, address: text })}
        />
      </View>

      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-1">Phone Number</Text>
        <TextInput
          className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-base"
          placeholder="e.g. 08012345678"
          keyboardType="phone-pad"
          value={formData.phone}
          onChangeText={(text) => setFormData({ ...formData, phone: text })}
        />
      </View>

      <View className="mb-8">
        <Text className="text-gray-700 font-medium mb-1">Primary Cuisine</Text>
        <TextInput
          className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-base"
          placeholder="e.g. Nigerian, Fast Food"
          value={formData.cuisine_type}
          onChangeText={(text) => setFormData({ ...formData, cuisine_type: text })}
        />
      </View>

      <Pressable 
        onPress={handleSubmit}
        disabled={loading}
        className={`w-full py-4 rounded-xl items-center mb-8 ${loading ? 'bg-blue-400' : 'bg-blue-600'}`}
      >
        {loading ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text className="text-white text-lg font-semibold">Complete Registration</Text>
        )}
      </Pressable>
    </ScrollView>
  );
}
