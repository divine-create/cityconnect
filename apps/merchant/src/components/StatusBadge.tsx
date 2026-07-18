import React from 'react';
import { View, Text } from 'react-native';
import { statusColors } from '../theme/colors';

type StatusBadgeProps = {
  status: string;
  size?: 'sm' | 'md';
};

export default function StatusBadge({ status, size = 'sm' }: StatusBadgeProps) {
  const sc = (statusColors as any)[status] || { bg: '#F3F4F6', text: '#6B7280', dot: '#9CA3AF' };
  const isSmall = size === 'sm';

  return (
    <View
      style={{ backgroundColor: sc.bg }}
      className={`flex-row items-center ${isSmall ? 'px-2.5 py-1' : 'px-3 py-1.5'} rounded-full`}
    >
      <View
        style={{ backgroundColor: sc.dot }}
        className={`${isSmall ? 'w-1.5 h-1.5' : 'w-2 h-2'} rounded-full mr-1.5`}
      />
      <Text
        style={{ color: sc.text }}
        className={`${isSmall ? 'text-[10px]' : 'text-xs'} font-bold uppercase tracking-wider`}
      >
        {status.replace(/_/g, ' ')}
      </Text>
    </View>
  );
}
