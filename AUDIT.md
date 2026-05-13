# Project Audit Report — Capstone 1.1

**Audit date:** 2025-02-21  
**Scope:** Full codebase (structure, security, API, auth, routing, data handling, UX).

---

## 1. Project overview

- **Stack:** React 19, Vite 7, Tailwind 4, Zustand, React Router 7.
- **Structure:** `src/` with `components/`, `pages/`, `store/`, `utils/`, `constants/`.
- **Build:** Vite with React plugin, Tailwind, path alias `@` → `./src`, manual chunks for vendor/router/store.

---

## 2. Security

### 2.1 Critical: hardcoded demo credentials

| Location | Issue |
|----------|--------|
| `src/constants/index.js` | `MOCK_USERS` with plaintext passwords: `admin123`, `org123`. |
| `src/components/AuthLayout.jsx` | Demo credentials shown in UI: `admin@gmail.com / admin123`, `org@gmail.com / org123`. |

**Risk:** If a real backend accepts these credentials or they are reused elsewhere, accounts are trivially guessable.  
**Recommendation:**  
- Remove or isolate mock users (e.g. only in dev/build flag).  
- Do not store real passwords in frontend constants.  
- In production, hide or remove demo credentials from the login UI.

### 2.2 Token storage

- **Location:** `src/store/authStore.js` (persist), `src/utils/api.js` (getAuthToken).
- **Behavior:** JWT (or token) stored in `localStorage` via Zustand persist; API reads from `localStorage.getItem("auth-storage")`.
- **Risk:** XSS can steal token.  
**Recommendation:** Prefer `httpOnly` cookies for tokens; if keeping localStorage, enforce CSP and avoid rendering unsanitized user content.

### 2.3 Organization store — password in state

- **Location:** `src/store/organizationStore.js` line 32.
- **Issue:** `password: organizationData.password` stored in organization object with comment “In real app, this should be hashed.”
- **Risk:** Plaintext password in client state and in persisted store (if persisted).  
**Recommendation:** Do not store passwords in frontend stores; send to backend only and let backend hash/store.

### 2.4 No dangerous patterns found

- No `eval()`, `dangerouslySetInnerHTML`, or `innerHTML` usage detected in `src/`.

---

## 3. API layer

### 3.1 Base URL and env

- **Location:** `src/utils/api.js`.
- **Behavior:** `API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api"`.
- **Note:** `.env` exists at project root; ensure `VITE_API_URL` is set for production and never commit production URLs/secrets.

### 3.2 Error handling

- **Location:** `src/utils/api.js` (apiRequest).
- **Issue:** `const data = await response.json()` is called for every response. If the server returns non-JSON (e.g. 502/503 HTML or plain text), this throws and the catch only logs and rethrows a generic error.
- **Recommendation:** Check `response.ok` and/or `Content-Type` before calling `response.json()`; for non-JSON, use `response.text()` and throw a clear message (e.g. “Server error – non-JSON response”).

### 3.3 Auth token

- Token is read from Zustand’s persisted state in localStorage. If the store key or shape changes, token lookup could break; consider a small helper or single source of truth.

---

## 4. Authentication and routing

### 4.1 Auth flow

- Login/signup go through `authAPI` (backend). `MOCK_USERS` is not used for actual login, only demo hints in AuthLayout.
- Protected routes: `ProtectedRoute` checks `isAuthenticated` and `user`, then `user.role === requiredRole`. Role is stored on `user` from backend.

### 4.2 Initial loading state

- **Location:** `App.jsx` uses `isLoading` from `useAuthStore()` to show a full-screen spinner.
- **Issue:** After Zustand rehydration from localStorage, `isLoading` is typically `false`. Initial state before rehydration is `isAuthenticated: false`, so there can be a brief flash of unauthenticated UI before rehydration restores the session.
- **Recommendation:** Use Zustand persist `onRehydrateStorage` or a “rehydrated” flag and show a single loading state until rehydration completes, then render routes.

### 4.3 Sign-in redirect

- **Location:** `SignInPage.jsx` uses `window.location.href = "/admin"` or `"/organization"` in `useEffect` when already authenticated.
- **Issue:** Full page reload instead of in-app navigation.
- **Recommendation:** Use `<Navigate to={...} />` or `useNavigate()` (already used in the same file for the return) to avoid full reloads and keep SPA behavior.

---

## 5. Data and state

### 5.1 Persisted stores

- **authStore:** `user`, `token`, `isAuthenticated` in localStorage.
- **eventStore, postStore, organizationStore:** Use `createJSONStorage(() => localStorage)` with `partialize` where present. Sensitive data (e.g. passwords) should not be persisted.

### 5.2 Event and post data

- Events/posts use local state and mock data (e.g. `initializeEvents`, `initializePosts(mockPosts)`). API modules exist (`eventsAPI`, `postsAPI`) but dashboards may still rely on local stores; confirm whether production should use API-only data.

### 5.3 Date handling

- Recent fixes use local date strings and `parseLocalDate`-style helpers to avoid timezone bugs in calendar and event filtering. Consistent use of `YYYY-MM-DD` and local parsing is in place.

---

## 6. Code quality and UX

### 6.1 Confirmations and navigation

- Several flows use `window.confirm()` (e.g. delete in OrganizationDashboard, AdminDashboard). Works but is not customizable; consider a small modal component for consistency.
- Some 404/403 handlers use `window.location.href` or `window.history.back()`; fine for now but could be unified with React Router.

### 6.2 Console usage

- `console.error` / `console.log` appear in auth, API, and stores. Acceptable for development; for production, consider a logger that can be disabled or forwarded to an error reporting service.

### 6.3 Lazy loading

- App uses `React.lazy()` for HomePage, SignInPage, AdminDashboard, OrganizationDashboard with a single Suspense fallback. Good for code splitting.

### 6.4 Dependencies

- No obvious unused or outdated critical deps; React 19 and Vite 7 are current. Lockfile should be committed and kept in sync.

---

## 7. Accessibility and robustness

### 7.1 AuthForm

- Uses `aria-label`, `aria-invalid` on inputs; error messages associated with fields. Good baseline.

### 7.2 API and forms

- Forms validate (e.g. `validation.js`) and show errors. Image uploads have type/size checks. Event modal allows past dates and supports `initialDate` as discussed in recent fixes.

---

## 8. Summary table

| Area | Severity | Finding |
|------|----------|---------|
| Security | High | Hardcoded demo passwords in constants and login UI. |
| Security | Medium | Token in localStorage (XSS exposure). |
| Security | Medium | Organization password stored in client state. |
| API | Medium | Non-JSON responses (e.g. 502) can break `response.json()`. |
| Auth/UX | Low | Full-page redirect on sign-in when already authenticated. |
| Auth/UX | Low | Possible flash of unauthenticated UI before rehydration. |
| Code quality | Low | `window.confirm` and ad-hoc navigation; consider shared patterns. |

---

## 9. Recommended next steps (priority order)

1. **Security:** Remove or strictly isolate mock users and demo passwords; do not store passwords in frontend state; consider httpOnly cookies for tokens.
2. **API:** Add safe response handling (Content-Type check or try/catch around `response.json()` with fallback to `response.text()`).
3. **Auth UX:** Use React Router navigation instead of `window.location.href` on sign-in; optionally add rehydration-aware loading in App.
4. **Production:** Ensure `VITE_API_URL` and any secrets are env-based and not committed; run a quick dependency audit (`npm audit`).

This audit was performed by static review of the codebase. Runtime behavior (e.g. backend availability, actual login flow) should be validated with the running app and backend.
