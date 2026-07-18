import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

type EmptyStateProps = {
  icon: string;
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
};

export default function EmptyState({ icon, title, subtitle, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View className="items-center justify-center py-20 px-8">
      <Text className="text-6xl mb-4">{icon}</Text>
      <Text className="text-gray-900 text-xl font-bold text-center mb-2">{title}</Text>
      <Text className="text-gray-400 text-sm text-center leading-6 mb-6">{subtitle}</Text>
      {actionLabel && onAction && (
        <TouchableOpacity
          onPress={onAction}
          className="bg-emerald-500 px-6 py-3 rounded-xl"
          activeOpacity={0.8}
        >
          <Text className="text-white font-bold text-sm">{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
