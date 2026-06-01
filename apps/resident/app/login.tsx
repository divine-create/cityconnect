import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { useAuth } from '../src/context/AuthContext';

// Required so the auth popup can close itself and hand control back to the app.
WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const router = useRouter();
  const { loginWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);

  // useIdTokenAuthRequest returns a Google ID token (a signed JWT) which the
  // API verifies server-side — we never send raw profile fields anymore.
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    clientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
  });

  useEffect(() => {
    if (response?.type !== 'success') return;
    const idToken = response.params?.id_token;
    if (!idToken) return;
    setLoading(true);
    loginWithGoogle(idToken)
      // AuthGuard redirects to onboarding or home once the session is set.
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [response]);

  const busy = loading || !request;

  return (
    <View className="flex-1 bg-blue-600 justify-between p-8">
      {/* Top Brand Logo Section */}
      <View className="flex-1 justify-center items-center">
        <View className="w-24 h-24 bg-white/10 rounded-[32px] items-center justify-center border border-white/20 mb-6 shadow-2xl">
          <Text className="text-5xl">🌍</Text>
        </View>
        <Text className="text-white font-black text-4xl tracking-tight text-center">CityConnect</Text>
        <Text className="text-blue-100 font-semibold text-sm text-center mt-2 px-6">
          Your neighborhood food, shops, housing, and announcements in one white-label city super app.
        </Text>
      </View>

      {/* Login Buttons Area */}
      <View className="w-full mb-6">
        <Pressable
          onPress={() => promptAsync()}
          disabled={busy}
          className="bg-white py-4.5 rounded-2xl items-center shadow-lg active:bg-gray-100 flex-row justify-center space-x-3"
        >
          {loading ? (
            <ActivityIndicator color="#2563eb" />
          ) : (
            <>
              <View className="w-5 h-5 bg-red-100 rounded-full items-center justify-center mr-1 shadow-inner">
                <Text className="text-xs font-bold text-red-600">G</Text>
              </View>
              <Text className="text-blue-600 font-black text-base">Continue with Google</Text>
            </>
          )}
        </Pressable>

        <Text className="text-blue-200 text-[10px] font-bold text-center mt-4 uppercase tracking-wider">
          Secured by Google Identity • White-label MVP Core
        </Text>
      </View>
    </View>
  );
}
