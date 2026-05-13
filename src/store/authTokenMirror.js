/**
 * Plain localStorage JWT mirror (single key). Survives refresh/restart and is
 * readable immediately — before Zustand persist finishes async rehydration.
 * Keep in sync with authStore on login/logout/rehydrate only (one canonical key).
 */
export const AUTH_JWT_MIRROR_KEY = "cec_capstone_jwt";

export function setAuthJwtMirror(token) {
  try {
    if (token != null && String(token).trim() !== "") {
      localStorage.setItem(AUTH_JWT_MIRROR_KEY, String(token).trim());
    } else {
      localStorage.removeItem(AUTH_JWT_MIRROR_KEY);
    }
  } catch {
    /* quota / private mode */
  }
}

export function getAuthJwtMirror() {
  try {
    const t = localStorage.getItem(AUTH_JWT_MIRROR_KEY);
    return t != null && t.trim() !== "" ? t.trim() : null;
  } catch {
    return null;
  }
}

export function clearAuthJwtMirror() {
  setAuthJwtMirror(null);
}
