import React from 'react';
import { Text as RNText } from 'react-native';

type Variant = 'h1' | 'h2' | 'h3' | 'body' | 'caption' | 'label';

interface TextProps {
  children: React.ReactNode;
  variant?: Variant;
  className?: string;
}

const variantClasses: Record<Variant, string> = {
  h1: 'text-3xl font-bold text-gray-900',
  h2: 'text-2xl font-bold text-gray-900',
  h3: 'text-xl font-semibold text-gray-800',
  body: 'text-base text-gray-700',
  caption: 'text-sm text-gray-500',
  label: 'text-sm font-medium text-gray-700',
};

export function Text({ children, variant = 'body', className = '' }: TextProps) {
  return (
    <RNText className={`${variantClasses[variant]} ${className}`}>
      {children}
    </RNText>
  );
}
