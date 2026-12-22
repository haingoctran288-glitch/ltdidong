import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

export const TOKEN_KEY = 'unistudent_mobile_token';
export const USER_KEY = 'unistudent_mobile_user';
const LAST_API_URL_KEY = 'unistudent_last_working_api_url';

function extractHostFromUri(rawUri) {
  if (!rawUri || typeof rawUri !== 'string') return null;
  let cleaned = rawUri.trim();
  if (!cleaned) return null;
  cleaned = cleaned.replace(/^[a-zA-Z+.-]+:\/\//, '');
  const hostPort = cleaned.split('/')[0];
  const host = hostPort.split(':')[0];
  if (!host || host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0') {
    return null;
  }
  return host;
}

function getMetroHostCandidate() {
  const rawSources = [
    Constants.expoConfig?.hostUri,
    Constants.manifest2?.extra?.expoGo?.debuggerHost,
    Constants.manifest?.debuggerHost,
    Constants.linkingUri,
  ];
  for (const src of rawSources) {
    const host = extractHostFromUri(src);
    if (host) {
      return `http://${host}:8080/api`;
    }
  }
  return null;
}

async function buildCandidateUrls() {
  const candidates = [];
  const pushUnique = (url) => {
    if (!url || typeof url !== 'string') return;
    const normalized = url.trim().replace(/\/+$/, '');
    if (normalized && !candidates.includes(normalized)) {
      candidates.push(normalized);
    }
  };

  if (Platform.OS === 'web') {
    const webHost =
      typeof window !== 'undefined' && window.location?.hostname
        ? window.location.hostname
        : 'localhost';
    pushUnique(`http://${webHost}:8080/api`);
    pushUnique('http://localhost:8080/api');
    pushUnique('http://127.0.0.1:8080/api');
  }

  // 1. Metro host (works automatically across Wi-Fi / LAN / Hotspot on Expo Go)
  pushUnique(getMetroHostCandidate());

  // 2. Configured EXPO_PUBLIC_API_URL from .env
  pushUnique(process.env.EXPO_PUBLIC_API_URL);

  // 3. Previously working LAN URL cached on device
  try {
    const cachedUrl = await AsyncStorage.getItem(LAST_API_URL_KEY);
    pushUnique(cachedUrl);
  } catch {
    // Ignore storage read error
  }

  // 4. Platform-specific fallbacks (Windows Mobile Hotspot & Android Emulator)
  if (Platform.OS !== 'web') {
    pushUnique('http://192.168.137.1:8080/api');
    if (Platform.OS === 'android') {
      pushUnique('http://10.0.2.2:8080/api');
    }
  }

  return candidates;
}

async function pingApiUrl(baseUrl, timeoutMs = 1500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${baseUrl}/public/departments`, {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    return res.status < 500;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

let activeBaseUrl =
  Platform.OS === 'web'
    ? 'http://localhost:8080/api'
    : getMetroHostCandidate() || process.env.EXPO_PUBLIC_API_URL || 'http://192.168.137.1:8080/api';

let hasResolvedInSession = false;
let resolvePromise = null;
let connectionStatus = {
  offline: false,
  checking: false,
  baseUrl: activeBaseUrl,
  message: '',
};

const statusListeners = new Set();
const reconnectListeners = new Set();

function notifyConnectionStatus() {
  const snapshot = { ...connectionStatus };
  statusListeners.forEach((cb) => {
    try {
      cb(snapshot);
    } catch {
      // Ignore listener error
    }
  });
}

export function subscribeConnectionStatus(listener) {
  statusListeners.add(listener);
  listener({ ...connectionStatus });
  return () => statusListeners.delete(listener);
}

export function subscribeReconnect(listener) {
  reconnectListeners.add(listener);
  return () => reconnectListeners.delete(listener);
}

export function getActiveApiUrl() {
  return activeBaseUrl;
}

export function isVideoUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return false;
  return /\.(mp4|mov|webm)(\?|$)/i.test(rawUrl.trim());
}

export async function uploadMediaFile(asset) {
  if (!asset || !asset.uri) {
    throw new Error('Không có tệp hợp lệ để tải lên.');
  }
  const baseUrl = await resolveApiUrl();
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  const isVideo = asset.type === 'video' || isVideoUrl(asset.fileName || asset.uri);
  const defaultName = isVideo ? `video_${Date.now()}.mp4` : `image_${Date.now()}.jpg`;
  const fileName = asset.fileName || asset.uri.split('/').pop() || defaultName;
  const mimeType = asset.mimeType || (isVideo ? 'video/mp4' : 'image/jpeg');

  const formData = new FormData();
  if (Platform.OS === 'web') {
    if (asset.file) {
      formData.append('file', asset.file, fileName);
    } else {
      const blob = await (await fetch(asset.uri)).blob();
      formData.append('file', blob, fileName);
    }
  } else {
    formData.append('file', {
      uri: asset.uri,
      name: fileName,
      type: mimeType,
    });
  }

  const res = await fetch(`${baseUrl}/uploads`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: formData,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'Tải tệp lên thất bại. Vui lòng thử lại.');
  }
  return data;
}

export function resolveMediaUrl(rawUrl, kind = 'lost-found') {
  const fallback =
    kind === 'market'
      ? 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&auto=format&fit=crop&q=60'
      : 'https://images.unsplash.com/photo-1586769852044-692d6e3703f0?w=600&auto=format&fit=crop&q=60';
  if (!rawUrl || typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return fallback;
  }
  const trimmed = rawUrl.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  const origin = activeBaseUrl.replace(/\/api\/?$/, '');
  return trimmed.startsWith('/') ? `${origin}${trimmed}` : `${origin}/${trimmed}`;
}

export async function resolveApiUrl(forceRefresh = false) {
  if (hasResolvedInSession && !forceRefresh) {
    return activeBaseUrl;
  }
  if (resolvePromise && !forceRefresh) {
    return resolvePromise;
  }

  resolvePromise = (async () => {
    connectionStatus = {
      ...connectionStatus,
      checking: true,
      baseUrl: activeBaseUrl,
    };
    notifyConnectionStatus();

    const candidates = await buildCandidateUrls();
    for (const candidate of candidates) {
      const ok = await pingApiUrl(candidate, 1500);
      if (ok) {
        activeBaseUrl = candidate;
        apiClient.defaults.baseURL = candidate;
        hasResolvedInSession = true;
        connectionStatus = {
          offline: false,
          checking: false,
          baseUrl: candidate,
          message: '',
        };
        notifyConnectionStatus();
        try {
          await AsyncStorage.setItem(LAST_API_URL_KEY, candidate);
        } catch {
          // Ignore storage write error
        }
        return candidate;
      }
    }

    const fallbackUrl = candidates[0] || activeBaseUrl;
    activeBaseUrl = fallbackUrl;
    apiClient.defaults.baseURL = fallbackUrl;
    hasResolvedInSession = false;
    connectionStatus = {
      offline: true,
      checking: false,
      baseUrl: fallbackUrl,
      message: `Không thể kết nối tới ${fallbackUrl}`,
    };
    notifyConnectionStatus();
    return fallbackUrl;
  })();

  try {
    return await resolvePromise;
  } finally {
    resolvePromise = null;
  }
}

export async function retryApiConnection() {
  const url = await resolveApiUrl(true);
  if (!connectionStatus.offline) {
    reconnectListeners.forEach((cb) => {
      try {
        cb(url);
      } catch {
        // Ignore listener error
      }
    });
  }
  return !connectionStatus.offline;
}

const apiClient = axios.create({
  baseURL: activeBaseUrl,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  async (config) => {
    const resolved = await resolveApiUrl(false);
    config.baseURL = resolved;
    const token = await AsyncStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => {
    if (connectionStatus.offline) {
      connectionStatus = {
        offline: false,
        checking: false,
        baseUrl: activeBaseUrl,
        message: '',
      };
      notifyConnectionStatus();
    }
    return response;
  },
  async (error) => {
    if (!error?.response) {
      hasResolvedInSession = false;
      connectionStatus = {
        offline: true,
        checking: false,
        baseUrl: activeBaseUrl,
        message: `Mất kết nối tới ${activeBaseUrl}`,
      };
      notifyConnectionStatus();
    }
    return Promise.reject(error);
  }
);

export function extractApiError(
  error,
  fallback = 'Không thể kết nối tới máy chủ. Vui lòng kiểm tra mạng và thử dò lại API.'
) {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.response?.data?.errors) {
    const firstKey = Object.keys(error.response.data.errors)[0];
    if (firstKey) return error.response.data.errors[firstKey];
  }
  if (!error?.response) {
    return `Không kết nối được tới ${activeBaseUrl}. Hãy kiểm tra Spring Boot (cổng 8080) và bấm "Thử dò lại mạng".`;
  }
  return fallback;
}

export default apiClient;
