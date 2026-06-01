import { Platform } from 'react-native';

// When running on Android emulator, localhost doesn't work, use 10.0.2.2
// When running on iOS simulator, localhost works
const BASE_URL = Platform.OS === 'android' 
  ? 'http://10.0.2.2:3000/api/v1' 
  : 'http://localhost:3000/api/v1';

// For MVP, we will use a hardcoded mock token. In the real app, this would come from SecureStore.
export const MOCK_TOKEN = "mock-jwt-token";
export const MOCK_USER_ID = "00000000-0000-0000-0000-000000000001"; 

export const apiClient = async (endpoint: string, options: RequestInit = {}) => {
  const url = `${BASE_URL}${endpoint}`;
  
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${MOCK_TOKEN}`,
    ...options.headers,
  };

  try {
    const response = await fetch(url, { ...options, headers });
    
    // Attempt to parse JSON response
    let data;
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.indexOf("application/json") !== -1) {
      data = await response.json();
    } else {
      data = await response.text();
    }

    if (!response.ok) {
      console.error(`API Error [${response.status}] ${url}:`, data);
      throw new Error(data?.message || 'Something went wrong');
    }

    return data;
  } catch (error) {
    console.error(`Network Error ${url}:`, error);
    throw error;
  }
};
