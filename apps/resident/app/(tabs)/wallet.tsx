import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  Pressable,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { apiClient } from '../../src/api/client';

type Transaction = {
  id: string;
  type: 'CREDIT' | 'DEBIT';
  amount: string;
  balance_before: string;
  balance_after: string;
  description: string;
  created_at: string;
};

type Wallet = {
  balance: string;
  currency: string;
};

export default function WalletScreen() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [topUpVisible, setTopUpVisible] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('');
  const [fundingLoading, setFundingLoading] = useState(false);

  const loadData = async (showLoading = false) => {
    try {
      if (showLoading) setLoading(true);
      
      const walletData = await apiClient('/payments/wallet');
      setWallet(walletData);

      const txData = await apiClient('/payments/transactions?limit=30');
      setTransactions(txData.data);
    } catch (err: any) {
      console.error('Error loading wallet data:', err);
      Alert.alert('Error', err.message || 'Failed to fetch wallet info');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData(true);
  }, []);

  const handleTopUp = async () => {
    const amountNum = parseFloat(topUpAmount);
    if (isNaN(amountNum) || amountNum < 100) {
      Alert.alert('Validation Error', 'Minimum funding amount is ₦100');
      return;
    }

    try {
      setFundingLoading(true);
      await apiClient('/payments/fund', {
        method: 'POST',
        body: JSON.stringify({ amount: amountNum }),
      });
      
      Alert.alert('Top Up Successful', `₦${amountNum} has been added to your wallet.`);
      setTopUpAmount('');
      setTopUpVisible(false);
      await loadData(false);
    } catch (err: any) {
      Alert.alert('Funding Failed', err.message || 'Something went wrong.');
    } finally {
      setFundingLoading(false);
    }
  };

  const renderTransactionItem = ({ item }: { item: Transaction }) => {
    const isCredit = item.type === 'CREDIT';
    return (
      <View className="bg-white p-4 mb-3 rounded-2xl border border-gray-100 flex-row justify-between items-center shadow-sm">
        <View className="flex-1 mr-4">
          <Text className="text-gray-800 font-bold text-sm">{item.description}</Text>
          <Text className="text-gray-400 text-xs mt-1">
            {new Date(item.created_at).toLocaleString()}
          </Text>
        </View>
        <Text className={`font-extrabold text-base ${isCredit ? 'text-green-600' : 'text-red-500'}`}>
          {isCredit ? '+' : '-'}₦{parseFloat(item.amount)}
        </Text>
      </View>
    );
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#2563eb" />
        <Text className="mt-4 text-gray-500">Retrieving wallet...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      {/* Balance Card Section */}
      <View className="bg-blue-600 p-6 rounded-b-[40px] shadow-md items-center pt-10">
        <Text className="text-blue-100 text-xs font-semibold uppercase tracking-wider">
          Available Balance
        </Text>
        <Text className="text-white text-4xl font-extrabold mt-2">
          ₦{wallet ? parseFloat(wallet.balance).toLocaleString() : '0.00'}
        </Text>

        <Pressable
          onPress={() => setTopUpVisible(true)}
          className="bg-white px-8 py-3 rounded-2xl mt-6 shadow-sm active:bg-gray-100"
        >
          <Text className="text-blue-600 font-extrabold text-sm">💳 Top Up Wallet</Text>
        </Pressable>
      </View>

      {/* Transactions List */}
      <View className="flex-1 px-5 pt-6">
        <Text className="font-bold text-gray-900 text-lg mb-4">Transaction History</Text>
        
        <FlatList
          data={transactions}
          keyExtractor={(item) => item.id}
          renderItem={renderTransactionItem}
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            loadData(false);
          }}
          ListEmptyComponent={
            <View className="items-center justify-center py-20">
              <Text className="text-gray-500 text-base">No transactions yet</Text>
              <Text className="text-gray-400 text-xs text-center px-6 mt-1">
                Your wallet transactions will appear here as you top up and place orders.
              </Text>
            </View>
          }
        />
      </View>

      {/* Top Up Modal */}
      <Modal
        visible={topUpVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setTopUpVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/40">
          <View className="bg-white p-6 rounded-t-3xl border-t border-gray-100">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-gray-900 font-extrabold text-xl">Top Up Wallet</Text>
              <Pressable onPress={() => setTopUpVisible(false)} className="p-1">
                <Text className="text-gray-400 font-semibold text-sm">Close</Text>
              </Pressable>
            </View>

            <View className="mb-6">
              <Text className="text-gray-700 font-semibold mb-2">Amount (NGN)</Text>
              <TextInput
                value={topUpAmount}
                onChangeText={setTopUpAmount}
                placeholder="e.g. 5000"
                keyboardType="numeric"
                className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-4 text-gray-800 font-bold text-lg focus:border-blue-500"
              />
              <Text className="text-gray-400 text-xs mt-2">
                *Minimum top up is ₦100.
              </Text>
            </View>

            <Pressable
              onPress={handleTopUp}
              disabled={fundingLoading}
              className="bg-blue-600 py-4 rounded-xl items-center shadow-md active:bg-blue-700"
            >
              {fundingLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-white text-base font-bold">Fund Wallet Instantly</Text>
              )}
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}
