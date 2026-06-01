/// <reference types="expo/types" />
/// <reference types="nativewind/types" />

// Public (client-exposed) environment variables, injected by Expo at build time.
// EXPO_PUBLIC_* values are inlined into the bundle — never put secrets here.
declare const process: {
  env: {
    EXPO_PUBLIC_GOOGLE_CLIENT_ID?: string;
    EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?: string;
    EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID?: string;
    [key: string]: string | undefined;
  };
};
