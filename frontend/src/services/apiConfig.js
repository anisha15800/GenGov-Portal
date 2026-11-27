// API Base URL & Mobile Native Fetch Interceptor for GenGov AI
// Allows seamless operation in desktop Vite dev proxy, production web, Android Emulator, and physical Android phones.

const API_URL_STORAGE_KEY = 'gengov.api.baseUrl';

/**
 * Detect if the app is running inside a native Capacitor / Android WebView container.
 */
export function isNativeMobileApp() {
  if (typeof window === 'undefined') return false;
  try {
    if (window.Capacitor?.isNativePlatform?.()) return true;
    if (window.location.protocol === 'capacitor:' || window.location.protocol === 'file:') return true;
    // Capacitor Android serves at https://localhost or http://localhost without a dev port
    const isPortlessLocalhost =
      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
      !window.location.port;
    if (isPortlessLocalhost && /Android/i.test(navigator.userAgent || '')) {
      return true;
    }
  } catch {
    // ignore detection errors
  }
  return false;
}

/**
 * Normalize a user-entered API base URL (e.g. "192.168.1.5:5050/" -> "http://192.168.1.5:5050").
 */
export function normalizeApiBaseUrl(rawUrl) {
  const trimmed = (rawUrl || '').trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const isLocalLike = /^(localhost|127\.0\.0\.1|10\.0\.2\.2|\d{1,3}(\.\d{1,3}){3})(:\d+)?$/i.test(trimmed);
  return `${isLocalLike ? 'http' : 'https'}://${trimmed}`;
}

/**
 * Retrieve the active API base URL.
 * Returns '' on standard desktop web dev so Vite's /api proxy handles requests transparently.
 */
export function getApiBaseUrl() {
  try {
    const saved = localStorage.getItem(API_URL_STORAGE_KEY);
    if (saved && saved.trim()) {
      return normalizeApiBaseUrl(saved);
    }
  } catch {
    // ignore storage errors
  }

  const envUrl = import.meta.env?.VITE_API_BASE_URL;
  if (envUrl && envUrl.trim()) {
    return normalizeApiBaseUrl(envUrl);
  }

  if (isNativeMobileApp()) {
    return 'https://gen-gov-portal.vercel.app';
  }

  return '';
}

export function hasCustomApiBaseUrl() {
  try {
    return Boolean(localStorage.getItem(API_URL_STORAGE_KEY)?.trim());
  } catch {
    return false;
  }
}

export function setApiBaseUrl(rawUrl) {
  const normalized = normalizeApiBaseUrl(rawUrl);
  try {
    if (normalized) {
      localStorage.setItem(API_URL_STORAGE_KEY, normalized);
    } else {
      localStorage.removeItem(API_URL_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
  return normalized;
}

export function resolveApiUrl(path) {
  if (!path || typeof path !== 'string') return path;
  if (!path.startsWith('/api')) return path;
  const base = getApiBaseUrl();
  return base ? `${base}${path}` : path;
}

/**
 * Patch window.fetch once at startup so all relative `/api/...` calls across every workspace
 * automatically route to the configured mobile backend URL when running inside Android APK.
 * Includes auto-failover to USB ADB Reverse (127.0.0.1:5050) and PC Wi-Fi (10.246.190.179:5050).
 */
export function installApiFetchInterceptor() {
  if (typeof window === 'undefined' || window.__gengovFetchInstalled) return;
  const originalFetch = window.fetch.bind(window);

  window.fetch = async (input, init) => {
    if (typeof input === 'string' && input.startsWith('/api')) {
      const primaryUrl = resolveApiUrl(input);
      try {
        const res = await originalFetch(primaryUrl, init);
        return res;
      } catch (err) {
        if (isNativeMobileApp()) {
          const cloudUrl = import.meta.env?.VITE_API_BASE_URL;
          const candidates = [
            ...(cloudUrl ? [normalizeApiBaseUrl(cloudUrl)] : []),
            'http://127.0.0.1:5050',
            'http://10.246.190.179:5050',
            'http://10.0.2.2:5050',
          ];
          for (const alt of candidates) {
            const altUrl = `${alt}${input}`;
            if (altUrl !== primaryUrl) {
              try {
                const altRes = await originalFetch(altUrl, init);
                setApiBaseUrl(alt);
                return altRes;
              } catch {
                // try next candidate
              }
            }
          }
        }
        throw err;
      }
    }

    if (input instanceof Request) {
      try {
        const parsed = new URL(input.url);
        if (parsed.origin === window.location.origin && parsed.pathname.startsWith('/api')) {
          const targetUrl = resolveApiUrl(`${parsed.pathname}${parsed.search}`);
          try {
            return await originalFetch(new Request(targetUrl, input), init);
          } catch (err) {
            if (isNativeMobileApp()) {
              const cloudUrl = import.meta.env?.VITE_API_BASE_URL;
              const candidates = [
                ...(cloudUrl ? [normalizeApiBaseUrl(cloudUrl)] : []),
                'http://127.0.0.1:5050',
                'http://10.246.190.179:5050',
                'http://10.0.2.2:5050',
              ];
              for (const alt of candidates) {
                const altUrl = `${alt}${parsed.pathname}${parsed.search}`;
                if (altUrl !== targetUrl) {
                  try {
                    const altRes = await originalFetch(new Request(altUrl, input), init);
                    setApiBaseUrl(alt);
                    return altRes;
                  } catch {
                    // try next candidate
                  }
                }
              }
            }
            throw err;
          }
        }
      } catch {
        // fall through to original fetch
      }
    }

    return originalFetch(input, init);
  };

  window.__gengovFetchInstalled = true;
}

/**
 * Ping /api/health to verify connectivity to a candidate backend server URL from mobile.
 */
export async function testBackendConnection(candidateUrl) {
  const base = normalizeApiBaseUrl(candidateUrl) || getApiBaseUrl();
  const healthUrl = `${base}/api/health`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);

  try {
    const res = await fetch(healthUrl, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) {
      return { ok: false, status: res.status, error: `HTTP ${res.status}` };
    }
    const data = await res.json().catch(() => ({}));
    return { ok: true, status: res.status, data, baseUrl: base };
  } catch (err) {
    clearTimeout(timer);
    return {
      ok: false,
      status: 0,
      error: err.name === 'AbortError' ? 'Connection timed out (check Wi-Fi & Firewall port 5050)' : err.message,
    };
  }
}

