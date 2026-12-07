declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    google?: any;
    gm_authFailure?: () => void;
  }
}

let loadedKey: string | null = null;
let loadingPromise: Promise<void> | null = null;

export function getEffectiveGoogleMapsKey(savedKey?: string): string {
  const envKey =
    (import.meta as unknown as { env?: Record<string, string | undefined> }).env
      ?.VITE_GOOGLE_MAPS_API_KEY ?? '';
  return (savedKey?.trim() || envKey.trim()).trim();
}

export function loadGoogleMapsScript(
  apiKey: string,
  onAuthError?: () => void
): Promise<void> {
  if (!apiKey) {
    return Promise.reject(new Error('Google Maps API key is required.'));
  }

  if (window.google?.maps && loadedKey === apiKey) {
    return Promise.resolve();
  }

  if (loadingPromise && loadedKey === apiKey) {
    return loadingPromise;
  }

  // Remove any stale script if API key changed
  const existing = document.getElementById('google-maps-js-sdk');
  if (existing && loadedKey !== apiKey) {
    existing.remove();
    delete window.google;
    loadingPromise = null;
  }

  loadedKey = apiKey;

  window.gm_authFailure = () => {
    onAuthError?.();
  };

  loadingPromise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.id = 'google-maps-js-sdk';
    script.async = true;
    script.defer = true;
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}&libraries=geometry,places&v=weekly`;

    script.onload = () => {
      if (window.google?.maps) {
        resolve();
      } else {
        reject(new Error('Google Maps SDK loaded without maps namespace.'));
      }
    };

    script.onerror = () => {
      loadingPromise = null;
      reject(
        new Error(
          'Failed to load Google Maps JavaScript API. Please check your internet connection and API key.'
        )
      );
    };

    document.head.appendChild(script);
  });

  return loadingPromise;
}
