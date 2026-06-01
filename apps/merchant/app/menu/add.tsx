import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { apiClient } from '../../src/api/client';

export default function AddMenuItemScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
  });

  const handleSubmit = async () => {
    if (!formData.name || !formData.price) {
      Alert.alert('Error', 'Please fill in Name and Price.');
      return;
    }

    try {
      setLoading(true);
      await apiClient('/food/restaurants/me/menu', {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          price: parseFloat(formData.price),
        }),
      });
      
      Alert.alert('Success', 'Menu item added successfully!', [
        { text: 'OK', onPress: () => router.back() }
      ]);
    } catch (error: any) {
      Alert.alert('Failed to Add Item', error.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-white px-6 pt-6">
      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-1">Item Name *</Text>
        <TextInput
          className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-base"
          placeholder="e.g. Jollof Rice & Chicken"
          value={formData.name}
          onChangeText={(text) => setFormData({ ...formData, name: text })}
        />
      </View>

      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-1">Price (₦) *</Text>
        <TextInput
          className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-base"
          placeholder="e.g. 2500"
          keyboardType="numeric"
          value={formData.price}
          onChangeText={(text) => setFormData({ ...formData, price: text })}
        />
      </View>

      <View className="mb-4">
        <Text className="text-gray-700 font-medium mb-1">Category</Text>
        <TextInput
          className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-base"
          placeholder="e.g. Mains, Drinks, Extras"
          value={formData.category}
          onChangeText={(text) => setFormData({ ...formData, category: text })}
        />
      </View>

      <View className="mb-8">
        <Text className="text-gray-700 font-medium mb-1">Description</Text>
        <TextInput
          className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-base"
          placeholder="A short description of the item"
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          value={formData.description}
          onChangeText={(text) => setFormData({ ...formData, description: text })}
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
          <Text className="text-white text-lg font-semibold">Add Menu Item</Text>
        )}
      </Pressable>
    </ScrollView>
  );
}
