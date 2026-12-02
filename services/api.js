import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export const API_URL = 'http://127.0.0.1:3000';
const TOKEN_KEY = 'emecho-workshop-session';

export async function readSessionToken() {
  if (Platform.OS === 'web') {
    try {
      return window.sessionStorage.getItem(TOKEN_KEY);
    } catch (error) {
      return null;
    }
  }
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function saveSessionToken(token) {
  if (Platform.OS === 'web') {
    window.sessionStorage.setItem(TOKEN_KEY, token);
    return;
  }
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function clearSessionToken() {
  if (Platform.OS === 'web') {
    window.sessionStorage.removeItem(TOKEN_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

export async function apiRequest(path, token, options) {
  const requestOptions = { ...options, headers: { ...(options && options.headers) } };
  const isLoopbackWeb = Platform.OS === 'web' &&
    typeof window !== 'undefined' &&
    ['localhost', '127.0.0.1', '::1'].includes(window.location.hostname);
  if ((typeof __DEV__ !== 'undefined' && __DEV__) || isLoopbackWeb) {
    requestOptions.headers['X-Emecho-Dev-Role'] = 'garage';
  }
  if (token) requestOptions.headers.Authorization = `Bearer ${token}`;
  if (requestOptions.body && typeof requestOptions.body !== 'string') {
    requestOptions.headers['Content-Type'] = 'application/json';
    requestOptions.body = JSON.stringify(requestOptions.body);
  }
  const response = await fetch(`${API_URL}${path}`, requestOptions);
  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch (error) {
      throw new Error('The server returned an invalid response.');
    }
  }
  if (!response.ok) {
    const error = new Error(data && data.error ? data.error : `Request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return data;
}
