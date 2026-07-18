import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiClient } from '../src/api/client';
import { colors } from '../src/theme/colors';
import ModernInput from '../src/components/ModernInput';
import GradientButton from '../src/components/GradientButton';

export default function RegisterRestaurantScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '', address: '', district_id: 'DIST-YABA-01', cuisine_type: '', phone: '',
  });

  const handleSubmit = async () => {
    if (!formData.name || !formData.address) {
      Alert.alert('Required', 'Please fill in Name and Address.');
      return;
    }
    try {
      setLoading(true);
      await apiClient('/food/restaurants', { method: 'POST', body: JSON.stringify(formData) });
      Alert.alert('Welcome! 🎉', 'Your restaurant is now live.', [
        { text: 'Go to Dashboard', onPress: () => router.replace('/') },
      ]);
    } catch (err: any) {
      Alert.alert('Oops', err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-[#F8F9FA]">
      {/* ── Header ── */}
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#1A1D23', height: insets.top + 140 }]} />
      <View style={{ paddingTop: insets.top + 20, paddingHorizontal: 24, paddingBottom: 32 }}>
        <TouchableOpacity onPress={() => router.back()} className="mb-4">
          <Text className="text-gray-400 text-sm font-medium">← Back</Text>
        </TouchableOpacity>
        <Text className="text-gray-400 text-sm font-medium">New Restaurant</Text>
        <Text className="text-white text-2xl font-extrabold mt-1">Register Your Restaurant</Text>
        <Text className="text-gray-400 text-sm mt-2">Fill in the details to get started</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} className="flex-1 px-6" style={{ marginTop: -8 }}>
        <View className="bg-white rounded-3xl p-6 mb-8" style={{ elevation: 4 }}>
          <ModernInput
            label="Restaurant Name"
            required
            placeholder="e.g. Mama Put Yaba"
            value={formData.name}
            onChangeText={(t) => setFormData({ ...formData, name: t })}
          />
          <ModernInput
            label="Address"
            required
            placeholder="e.g. 12 Herbert Macaulay Way"
            value={formData.address}
            onChangeText={(t) => setFormData({ ...formData, address: t })}
          />
          <ModernInput
            label="Phone Number"
            placeholder="e.g. 08012345678"
            keyboardType="phone-pad"
            value={formData.phone}
            onChangeText={(t) => setFormData({ ...formData, phone: t })}
          />
          <ModernInput
            label="Primary Cuisine"
            placeholder="e.g. Nigerian, Fast Food"
            value={formData.cuisine_type}
            onChangeText={(t) => setFormData({ ...formData, cuisine_type: t })}
          />
        </View>

        <GradientButton
          title="Complete Registration"
          onPress={handleSubmit}
          loading={loading}
        />
        <View className="h-8" />
      </ScrollView>
    </View>
  );
}
