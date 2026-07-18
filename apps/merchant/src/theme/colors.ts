/**
 * CityConnect Merchant — Design Tokens
 * Modern Lagos-inspired palette: deep charcoal + vibrant lime accent
 */

export const colors = {
  // Core palette
  primary: '#05C46B',       // Vibrant green — "Go" / "Open"
  primaryDark: '#049E54',
  primaryLight: '#E8FFF1',
  accent: '#FF6B35',        // Warm orange — energy, CTAs
  accentDark: '#E05A2B',
  accentLight: '#FFF0EB',

  // Backgrounds
  bg: '#F8F9FA',            // Screen background
  bgCard: '#FFFFFF',        // Card surface
  bgElevated: '#FFFFFF',    // Elevated surface
  bgDark: '#1A1D23',        // Dark header / hero
  bgDarkCard: '#22262E',    // Dark card variant

  // Text
  textPrimary: '#1A1D23',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',
  textInverse: '#FFFFFF',
  textLink: '#05C46B',

  // Borders
  border: '#E5E7EB',
  borderLight: '#F3F4F6',

  // Status
  success: '#05C46B',
  successBg: '#E8FFF1',
  warning: '#F59E0B',
  warningBg: '#FFF8E1',
  error: '#EF4444',
  errorBg: '#FEF2F2',
  info: '#3B82F6',
  infoBg: '#EFF6FF',
  pending: '#F59E0B',
  pendingBg: '#FFF8E1',
  preparing: '#8B5CF6',
  preparingBg: '#F3F0FF',
  delivering: '#3B82F6',
  deliveringBg: '#EFF6FF',

  // Overlay
  overlay: 'rgba(0,0,0,0.4)',
  shimmer: '#E5E7EB',
} as const;

/** Semantic color aliases */
export const statusColors = {
  PENDING:          { bg: '#FFF8E1', text: '#92400E', dot: '#F59E0B' },
  CONFIRMED:        { bg: '#EFF6FF', text: '#1E40AF', dot: '#3B82F6' },
  PREPARING:        { bg: '#F3F0FF', text: '#5B21B6', dot: '#8B5CF6' },
  READY_FOR_PICKUP: { bg: '#E8FFF1', text: '#065F46', dot: '#05C46B' },
  OUT_FOR_DELIVERY: { bg: '#EFF6FF', text: '#1E40AF', dot: '#3B82F6' },
  DELIVERED:        { bg: '#E8FFF1', text: '#065F46', dot: '#05C46B' },
  CANCELLED:        { bg: '#FEF2F2', text: '#991B1B', dot: '#EF4444' },
} as const;

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
  green: {
    shadowColor: '#05C46B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export type Colors = typeof colors;
