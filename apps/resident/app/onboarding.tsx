import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';
import { apiClient } from '../src/api/client';

export default function OnboardingScreen() {
  const router = useRouter();
  const { user, completeOnboarding } = useAuth();

  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [loading, setLoading] = useState(false);

  const districts = [
    { id: 'yaba-lagos', name: 'Yaba', city: 'Lagos', state: 'Lagos', label: '📍 Yaba, Lagos' },
    { id: 'ikeja-lagos', name: 'Ikeja', city: 'Lagos', state: 'Lagos', label: '📍 Ikeja, Lagos (Coming soon)', disabled: true }
  ];

  const handleNextStep = () => {
    if (step === 1) {
      if (!phone.trim() || phone.length < 10) {
        Alert.alert('Phone Number Required', 'Please enter a valid physical phone number.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!districtId) {
        Alert.alert('Selection Required', 'Please select a residential district.');
        return;
      }
      setStep(3);
    }
  };

  const handleComplete = async () => {
    try {
      setLoading(true);
      
      // Save phone and district
      await completeOnboarding(phone, districtId);

      // Perform a starting bonus wallet funding! Make a payment deposit
      try {
        await apiClient('/payments/deposit', {
          method: 'POST',
          body: JSON.stringify({
            amount: 5000,
            reference: `bonus-${Date.now()}`,
          }),
        });
      } catch (depositErr) {
        console.error('Failed to credit starting bonus:', depositErr);
      }

      Alert.alert(
        'Onboarding Complete! 🎉',
        `Welcome to CityConnect ${districts.find(d => d.id === districtId)?.name || ''}! We've credited your CitiPay wallet with a starting bonus of ₦5,000.`,
        [
          {
            text: 'Enter Super-App Portal',
            onPress: () => {
              // Redirecting will be handled automatically by router guard
            },
          },
        ]
      );
    } catch (err: any) {
      Alert.alert('Setup Failed', err.message || 'Unable to complete profile setup.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-white p-6 justify-between">
      {/* Top Wizard Steps Indicator */}
      <View className="mt-8">
        <View className="flex-row justify-between items-center mb-6">
          <Text className="text-gray-400 text-xs font-bold uppercase tracking-widest">Setup Profile</Text>
          <Text className="text-blue-600 font-extrabold text-xs">STEP {step} OF 3</Text>
        </View>

        <View className="flex-row space-x-2.5 mb-8">
          <View className={`flex-1 h-1.5 rounded-full ${step >= 1 ? 'bg-blue-600' : 'bg-gray-100'}`} />
          <View className={`flex-1 h-1.5 rounded-full ${step >= 2 ? 'bg-blue-600' : 'bg-gray-100'}`} />
          <View className={`flex-1 h-1.5 rounded-full ${step >= 3 ? 'bg-blue-600' : 'bg-gray-100'}`} />
        </View>

        {/* Step 1: Phone Number Input */}
        {step === 1 && (
          <View>
            <Text className="text-gray-900 font-black text-2xl mb-2">Physical Phone Number 📱</Text>
            <Text className="text-gray-500 text-sm mb-6 leading-5">
              Welcome {user?.name || 'Resident'}! To enable SMS order updates and rider navigation notifications, please link your phone number.
            </Text>

            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="e.g. +234 801 234 5678"
              keyboardType="phone-pad"
              className="bg-gray-50 border border-gray-200 rounded-2xl px-5 py-4.5 text-gray-800 text-base font-semibold focus:border-blue-500"
            />
          </View>
        )}

        {/* Step 2: District Selector */}
        {step === 2 && (
          <View>
            <Text className="text-gray-900 font-black text-2xl mb-2">Select Your District 📍</Text>
            <Text className="text-gray-500 text-sm mb-6 leading-5">
              Choose your residential district. This filters the Eats menu, local shops, active delivery riders, and announcements.
            </Text>

            <ScrollView className="space-y-4">
              {districts.map((district) => (
                <Pressable
                  key={district.id}
                  disabled={district.disabled}
                  onPress={() => setDistrictId(district.id)}
                  className={`p-5 border rounded-2xl flex-row items-center justify-between ${
                    district.disabled ? 'bg-gray-50 border-gray-100 opacity-60' :
                    districtId === district.id ? 'bg-blue-50 border-blue-500' : 'bg-white border-gray-100'
                  }`}
                >
                  <View>
                    <Text className={`font-black text-base ${districtId === district.id ? 'text-blue-800' : 'text-gray-900'}`}>
                      {district.name}
                    </Text>
                    <Text className="text-gray-400 text-xs mt-1">
                      {district.city}, {district.state}
                    </Text>
                  </View>
                  <View className={`w-5 h-5 rounded-full border items-center justify-center ${
                    districtId === district.id ? 'bg-blue-600 border-blue-600' : 'border-gray-200 bg-white'
                  }`}>
                    {districtId === district.id && (
                      <View className="w-2 h-2 bg-white rounded-full" />
                    )}
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Step 3: Wallet Splash Congratulations */}
        {step === 3 && (
          <View className="items-center">
            <View className="w-20 h-20 bg-green-50 border border-green-100 rounded-full items-center justify-center mb-6 shadow-inner">
              <Text className="text-3xl">💳</Text>
            </View>
            <Text className="text-gray-900 font-black text-2xl mb-2 text-center">Activate CitiPay Wallet</Text>
            <Text className="text-gray-500 text-sm text-center px-4 leading-5 mb-6">
              Congratulations! Your closed-loop digital wallet is fully active. You can instantly fund it, pay for food deliveries, and settle local merchants.
            </Text>

            <View className="bg-green-50 border border-green-100 p-5 rounded-2xl w-full items-center mb-6">
              <Text className="text-green-700 font-extrabold text-xs uppercase tracking-wider">Starting Bonus Credited</Text>
              <Text className="text-green-900 font-black text-3xl mt-1">₦5,000</Text>
            </View>
          </View>
        )}
      </View>

      {/* Navigation Buttons Footer */}
      <View className="w-full flex-row justify-between space-x-4 mb-6">
        {step > 1 && (
          <Pressable
            onPress={() => setStep(step - 1)}
            disabled={loading}
            className="flex-1 bg-gray-100 py-4.5 rounded-2xl items-center active:bg-gray-200"
          >
            <Text className="text-gray-500 font-extrabold text-sm">Back</Text>
          </Pressable>
        )}

        {step < 3 ? (
          <Pressable
            onPress={handleNextStep}
            className="flex-1 bg-blue-600 py-4.5 rounded-2xl items-center active:bg-blue-700 shadow-md"
          >
            <Text className="text-white font-extrabold text-sm">Continue ➔</Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={handleComplete}
            disabled={loading}
            className="flex-1 bg-green-600 py-4.5 rounded-2xl items-center active:bg-green-700 shadow-md flex-row justify-center space-x-2"
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white font-extrabold text-sm">Activate & Enter Portal ➔</Text>
            )}
          </Pressable>
        )}
      </View>
    </View>
  );
}
