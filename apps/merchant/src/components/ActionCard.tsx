import React from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { colors, shadows } from '../theme/colors';

type ActionCardProps = {
  icon: string;
  iconBg: string;
  title: string;
  subtitle: string;
  onPress: () => void;
};

export default function ActionCard({ icon, iconBg, title, subtitle, onPress }: ActionCardProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      style={[shadows.sm]}
      className="bg-white rounded-2xl p-5 items-center w-[48%] mb-4"
    >
      <Text className="text-3xl mb-3">{icon}</Text>
      <Text className="text-gray-900 font-bold text-sm text-center">{title}</Text>
      <Text className="text-gray-400 text-xs text-center mt-1 leading-5">{subtitle}</Text>
    </TouchableOpacity>
  );
}
