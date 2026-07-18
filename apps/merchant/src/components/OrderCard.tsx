import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import StatusBadge from './StatusBadge';
import { colors, shadows } from '../theme/colors';

type OrderItem = {
  id: string;
  quantity: number;
  subtotal: string;
  menu_item?: { name: string };
};

type OrderCardProps = {
  order: {
    id: string;
    status: string;
    total_amount: string;
    delivery_address?: string;
    notes?: string;
    created_at: string;
    items: OrderItem[];
  };
  onUpdateStatus: (orderId: string, status: string, label: string) => void;
};

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function OrderCard({ order, onUpdateStatus }: OrderCardProps) {
  return (
    <View style={[shadows.md]} className="bg-white rounded-2xl p-5 mb-4">
      {/* Header */}
      <View className="flex-row justify-between items-center mb-3">
        <View className="flex-row items-center">
          <Text className="text-gray-900 font-extrabold text-base">
            #{order.id.substring(0, 6).toUpperCase()}
          </Text>
          <Text className="text-gray-300 text-xs ml-2">{timeAgo(order.created_at)}</Text>
        </View>
        <StatusBadge status={order.status} />
      </View>

      {/* Items */}
      <View className="bg-gray-50 rounded-xl p-3 mb-3">
        {order.items.map((item) => (
          <View key={item.id} className="flex-row justify-between items-center py-1">
            <Text className="text-gray-700 font-medium text-sm flex-1">
              {item.quantity}× {item.menu_item?.name || 'Item'}
            </Text>
            <Text className="text-gray-900 font-bold text-sm">₦{parseFloat(item.subtotal).toLocaleString()}</Text>
          </View>
        ))}
      </View>

      {/* Address */}
      {order.delivery_address && (
        <View className="flex-row items-center mb-3">
          <Text className="text-sm mr-1">📍</Text>
          <Text className="text-gray-500 text-xs flex-1" numberOfLines={1}>{order.delivery_address}</Text>
        </View>
      )}

      {/* Notes */}
      {order.notes && (
        <View className="bg-amber-50 border border-amber-100 rounded-xl p-3 mb-3">
          <Text className="text-amber-700 text-xs italic">💬 {order.notes}</Text>
        </View>
      )}

      {/* Total + Actions */}
      <View className="flex-row items-center justify-between">
        <Text className="text-gray-900 text-xl font-extrabold">
          ₦{parseFloat(order.total_amount).toLocaleString()}
        </Text>
        <View className="flex-row gap-2">
          {order.status === 'PENDING' && (
            <>
              <TouchableOpacity
                onPress={() => onUpdateStatus(order.id, 'CANCELLED', 'Reject')}
                className="bg-red-50 border border-red-200 px-4 py-2.5 rounded-xl"
                activeOpacity={0.7}
              >
                <Text className="text-red-600 font-bold text-xs">Reject</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => onUpdateStatus(order.id, 'CONFIRMED', 'Accept')}
                style={{ backgroundColor: colors.primary }}
                className="px-5 py-2.5 rounded-xl"
                activeOpacity={0.7}
              >
                <Text className="text-white font-bold text-xs">Accept</Text>
              </TouchableOpacity>
            </>
          )}
          {order.status === 'CONFIRMED' && (
            <TouchableOpacity
              onPress={() => onUpdateStatus(order.id, 'PREPARING', 'Start Preparing')}
              style={{ backgroundColor: '#8B5CF6' }}
              className="px-5 py-2.5 rounded-xl"
              activeOpacity={0.7}
            >
              <Text className="text-white font-bold text-xs">🍳 Start Preparing</Text>
            </TouchableOpacity>
          )}
          {order.status === 'PREPARING' && (
            <TouchableOpacity
              onPress={() => onUpdateStatus(order.id, 'READY_FOR_PICKUP', 'Ready')}
              style={{ backgroundColor: colors.primary }}
              className="px-5 py-2.5 rounded-xl"
              activeOpacity={0.7}
            >
              <Text className="text-white font-bold text-xs">✅ Ready for Pickup</Text>
            </TouchableOpacity>
          )}
          {order.status === 'READY_FOR_PICKUP' && (
            <View className="bg-emerald-50 border border-emerald-200 px-5 py-2.5 rounded-xl">
              <Text className="text-emerald-700 font-bold text-xs">⏳ Waiting for Rider</Text>
            </View>
          )}
          {order.status === 'OUT_FOR_DELIVERY' && (
            <View className="bg-blue-50 border border-blue-200 px-5 py-2.5 rounded-xl">
              <Text className="text-blue-700 font-bold text-xs">🛵 On the Way</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}
