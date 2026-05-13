/**
 * Lets api.js read the current JWT without a circular import (authStore → api → authStore).
 * Registered once when authStore loads.
 */
let getTokenSync = () => null;

export function registerAuthTokenGetter(fn) {
  getTokenSync = typeof fn === "function" ? fn : () => null;
}

export function getTokenFromAuthStore() {
  try {
    const t = getTokenSync();
    return t && String(t).trim() ? String(t).trim() : null;
  } catch {
    return null;
  }
}
