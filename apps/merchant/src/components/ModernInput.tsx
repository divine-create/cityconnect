import React, { useState } from 'react';
import { View, Text, TextInput, TextInputProps } from 'react-native';
import { colors } from '../theme/colors';

type ModernInputProps = TextInputProps & {
  label: string;
  error?: string;
  required?: boolean;
};

export default function ModernInput({ label, error, required, ...props }: ModernInputProps) {
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? colors.error
    : focused
    ? colors.primary
    : colors.border;

  return (
    <View className="mb-4">
      <Text className="text-gray-700 font-semibold text-sm mb-2">
        {label} {required && <Text className="text-red-400">*</Text>}
      </Text>
      <TextInput
        {...props}
        onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
        onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
        style={{ borderColor, color: colors.textPrimary }}
        className="bg-gray-50 rounded-xl px-4 py-3.5 text-base"
        placeholderTextColor={colors.textTertiary}
      />
      {error && <Text className="text-red-500 text-xs mt-1.5 font-medium">{error}</Text>}
    </View>
  );
}
