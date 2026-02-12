import { isMockMode, apiRequest } from '@/lib/apiClient';
import type { ApiKey } from '@/types';

function delay(ms = 500) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function getApiKey(): Promise<ApiKey> {
  if (isMockMode()) {
    await delay();
    const saved = localStorage.getItem('user_api_key');
    if (saved) {
      return { provider: 'google', is_saved: true, masked_key: saved.slice(0, 6) + '****' + saved.slice(-4) };
    }
    return { provider: 'google', is_saved: false };
  }
  return apiRequest<ApiKey>('/me/api-key');
}

export async function saveApiKey(key: string): Promise<{ success: boolean }> {
  if (isMockMode()) {
    await delay();
    localStorage.setItem('user_api_key', key);
    return { success: true };
  }
  return apiRequest('/me/api-key', { method: 'POST', body: JSON.stringify({ api_key: key }) });
}

export async function testApiKey(): Promise<{ success: boolean; message: string }> {
  if (isMockMode()) {
    await delay(800);
    const saved = localStorage.getItem('user_api_key');
    if (!saved) return { success: false, message: 'No API key saved' };
    return { success: true, message: 'API key is valid (mock)' };
  }
  return apiRequest('/me/api-key/test', { method: 'POST' });
}
