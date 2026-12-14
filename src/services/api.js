import axios from 'axios';

// Axios client configured for MaskLens API integration with automatic demo fallback
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';
const USE_MOCK_FALLBACK = import.meta.env.VITE_USE_MOCK_FALLBACK !== 'false';

export const apiClient = axios.create({
  baseURL: API_BASE_URL || '/api/v1',
  timeout: 4500,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('masklens_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Attempts a real API call when VITE_API_BASE_URL is configured and reachable;
 * cleanly falls back to the provided local simulation handler in demo mode.
 */
export async function executeWithDemoFallback(requestFn, mockFallbackFn) {
  if (!API_BASE_URL || USE_MOCK_FALLBACK) {
    await new Promise((resolve) => setTimeout(resolve, 140));
    const data = await mockFallbackFn();
    return { data, mode: 'simulated' };
  }

  try {
    const response = await requestFn(apiClient);
    return { data: response.data, mode: 'live' };
  } catch (err) {
    if (USE_MOCK_FALLBACK) {
      const data = await mockFallbackFn();
      return { data, mode: 'simulated' };
    }
    throw err;
  }
}

export const maskLensService = {
  testDatabaseConnection: (payload) =>
    executeWithDemoFallback(
      (client) => client.post('/connections/test', payload),
      () => {
        const shouldFail =
          !payload.host ||
          payload.host.toLowerCase().includes('fail') ||
          payload.host.toLowerCase().includes('bad') ||
          payload.port === '9999';
        if (shouldFail) {
          return {
            ok: false,
            error: 'Could not connect',
            detail: `Timed out reaching ${payload.host || 'host'}:${payload.port || '5432'} after 3000 ms. Check firewall rules and read-only user credentials.`,
          };
        }
        return {
          ok: true,
          latencyMs: 16,
          serverVersion: `${payload.type || 'PostgreSQL'} 15.4`,
          readOnlyVerified: true,
        };
      }
    ),

  executeSqlQuery: (sql, roleId, simulatorFn) =>
    executeWithDemoFallback(
      (client) => client.post('/queries/execute', { sql, roleId }),
      () => simulatorFn(sql, roleId)
    ),

  verifyDatabaseIntegrity: (simulateDiff = false) =>
    executeWithDemoFallback(
      (client) => client.post('/audit/verify', { simulateDiff }),
      () => ({
        checkedAt: 'Just now',
        passed: !simulateDiff,
      })
    ),
};

