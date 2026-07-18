import React from 'react';
import { View, Text } from 'react-native';
import { colors, shadows } from '../theme/colors';

type StatCardProps = {
  label: string;
  value: string;
  icon?: string;
  trend?: { value: number; isPositive: boolean };
};

export default function StatCard({ label, value, icon, trend }: StatCardProps) {
  return (
    <View
      style={[shadows.sm]}
      className="bg-white rounded-2xl p-4 flex-1 min-w-[45%] mb-3"
    >
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-gray-400 text-xs font-medium uppercase tracking-wider">{label}</Text>
        {icon && <Text className="text-lg">{icon}</Text>}
      </View>
      <Text className="text-gray-900 text-2xl font-extrabold">{value}</Text>
      {trend && (
        <View className="flex-row items-center mt-1.5">
          <Text
            className={`text-xs font-bold ${trend.isPositive ? 'text-emerald-500' : 'text-red-500'}`}
          >
            {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
          </Text>
          <Text className="text-gray-400 text-xs ml-1">vs yesterday</Text>
        </View>
      )}
    </View>
  );
}
