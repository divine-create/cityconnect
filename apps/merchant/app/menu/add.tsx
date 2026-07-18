import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { apiClient } from '../../src/api/client';
import { colors } from '../../src/theme/colors';
import ModernInput from '../../src/components/ModernInput';
import GradientButton from '../../src/components/GradientButton';

export default function AddMenuItemScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '', price: '', category: '' });

  useEffect(() => {
    apiClient('/food/restaurants/me/categories').then(setCategories).catch(() => {});
  }, []);

  const handleSubmit = async () => {
    if (!formData.name || !formData.price) {
      Alert.alert('Required', 'Please fill in Name and Price.');
      return;
    }
    try {
      setLoading(true);
      await apiClient('/food/restaurants/me/menu', {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          price: parseFloat(formData.price),
          category_id: selectedCategory || undefined,
        }),
      });
      Alert.alert('Added! ✅', 'Menu item is now live.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert('Oops', err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-[#F8F9FA]">
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#1A1D23', height: insets.top + 120 }]} />
      <View style={{ paddingTop: insets.top + 16, paddingHorizontal: 24, paddingBottom: 16 }}>
        <TouchableOpacity onPress={() => router.back()} className="mb-2">
          <Text className="text-gray-400 text-sm font-medium">← Back</Text>
        </TouchableOpacity>
        <Text className="text-white text-2xl font-extrabold">Add Menu Item</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} className="flex-1 px-6" style={{ marginTop: -8 }}>
        <View className="bg-white rounded-3xl p-6 mb-6" style={{ elevation: 4 }}>
          <ModernInput
            label="Item Name"
            required
            placeholder="e.g. Jollof Rice & Chicken"
            value={formData.name}
            onChangeText={(t) => setFormData({ ...formData, name: t })}
          />
          <ModernInput
            label="Price (₦)"
            required
            placeholder="e.g. 2500"
            keyboardType="numeric"
            value={formData.price}
            onChangeText={(t) => setFormData({ ...formData, price: t })}
          />

          {/* Category chips */}
          {categories.length > 0 && (
            <View className="mb-4">
              <Text className="text-gray-700 font-semibold text-sm mb-2">Category</Text>
              <View className="flex-row flex-wrap gap-2">
                {categories.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    onPress={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
                    className="px-4 py-2 rounded-xl"
                    activeOpacity={0.7}
                    style={{
                      backgroundColor: selectedCategory === cat.id ? colors.primary : colors.bg,
                      borderWidth: 1,
                      borderColor: selectedCategory === cat.id ? colors.primary : colors.border,
                    }}
                  >
                    <Text
                      style={{ color: selectedCategory === cat.id ? '#FFF' : colors.textPrimary }}
                      className="text-sm font-semibold"
                    >
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}

          <ModernInput
            label="Category (manual)"
            placeholder="Or type a category name"
            value={formData.category}
            onChangeText={(t) => setFormData({ ...formData, category: t })}
          />
          <ModernInput
            label="Description"
            placeholder="A short description of the item"
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            style={{ height: 80 }}
            value={formData.description}
            onChangeText={(t) => setFormData({ ...formData, description: t })}
          />
        </View>

        <GradientButton title="Add Menu Item" onPress={handleSubmit} loading={loading} />
        <View className="h-8" />
      </ScrollView>
    </View>
  );
}
