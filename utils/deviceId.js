import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';

const DEVICE_ID_KEY = 'aper.deviceId';

let cachedDeviceId = null;
let pendingRequest = null;

// Generated once per installation and persisted in SecureStore, which is
// wiped on uninstall — so a fresh install naturally gets a new id, matching
// "persistent per installation" without needing hardware identifiers (which
// are restricted/unstable on iOS and Android for privacy reasons).
export async function getDeviceId() {
  if (cachedDeviceId) return cachedDeviceId;
  if (pendingRequest) return pendingRequest;

  pendingRequest = (async () => {
    const existing = await SecureStore.getItemAsync(DEVICE_ID_KEY);
    if (existing) {
      cachedDeviceId = existing;
      return existing;
    }

    const generated = Crypto.randomUUID();
    await SecureStore.setItemAsync(DEVICE_ID_KEY, generated);
    cachedDeviceId = generated;
    return generated;
  })();

  try {
    return await pendingRequest;
  } finally {
    pendingRequest = null;
  }
}

export default getDeviceId;
