import { describe, expect, it } from 'vitest';
import {
  getActiveFirebaseConfig,
  getFirebaseServices,
  isFirebaseConfigured,
} from './firebase';

describe('Firebase configuration helpers', () => {
  it('loads valid Firebase config from .env and initializes Auth & Firestore services', () => {
    const cfg = getActiveFirebaseConfig();
    expect(isFirebaseConfigured()).toBe(true);
    expect(cfg).not.toBeNull();
    expect(cfg?.projectId).toBeTruthy();
    expect(cfg?.apiKey).toBeTruthy();
    expect(cfg?.appId).toBeTruthy();

    const services = getFirebaseServices();
    expect(services).not.toBeNull();
    expect(services?.app).toBeDefined();
    expect(services?.auth).toBeDefined();
    expect(services?.db).toBeDefined();
  });
});
