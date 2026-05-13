import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { authAPI } from "../utils/api";
import {
  clearAuthJwtMirror,
  setAuthJwtMirror,
} from "./authTokenMirror";
import { registerAuthTokenGetter } from "./tokenAccessor";

/** Supports `{ data: { user, token } }` and `{ data: { message, data: { user, token } } }` from ok(). */
function extractLoginSession(response) {
  if (!response?.success || response.data == null) return null;
  const outer = response.data;
  if (outer.user && outer.token) {
    return { user: outer.user, token: outer.token };
  }
  if (outer.data?.user && outer.data?.token) {
    return { user: outer.data.user, token: outer.data.token };
  }
  return null;
}

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (credentials) => {
        set({ isLoading: true, error: null });

        try {
          const response = await authAPI.login(credentials);
          const session = extractLoginSession(response);

          if (!session?.user?.id || !session.token) {
            const msg =
              "Login response was invalid. Is the API running and VITE_API_URL correct?";
            set({
              user: null,
              token: null,
              isAuthenticated: false,
              isLoading: false,
              error: msg,
            });
            clearAuthJwtMirror();
            throw new Error(msg);
          }

          set({
            user: session.user,
            token: session.token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
          setAuthJwtMirror(session.token);

          return { success: true };
        } catch (error) {
          const errorMessage = error.message || "Login failed";
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
            error: errorMessage,
          });
          clearAuthJwtMirror();
          throw new Error(errorMessage);
        }
      },

      signup: async (credentials) => {
        set({ isLoading: true, error: null });

        try {
          const formData = new FormData();
          formData.append("email", credentials.email);
          formData.append("password", credentials.password);
          formData.append("name", credentials.username || credentials.name);
          formData.append("role", credentials.role);

          // Add organization name if role is organization
          if (credentials.role === "organization") {
            formData.append(
              "organizationName",
              credentials.organizationName || credentials.username
            );
            formData.append("profileImage", credentials.profileImage);
          }

         

          const response = await authAPI.register(formData);

          if (response.success) {
            const payload = response.data;
            // For organization users, they need admin approval
            if (credentials.role === "organization") {
              set({
                user: null,
                token: null,
                isAuthenticated: false,
                isLoading: false,
                error: null,
              });
              clearAuthJwtMirror();

              return {
                success: true,
                message:
                  payload?.message ||
                  "Organization registration submitted for admin approval.",
              };
            } else {
              // Admin signup: API returns { message, data: { user, token } }
              const { user, token } = payload?.data || {};

              set({
                user,
                token,
                isAuthenticated: true,
                isLoading: false,
                error: null,
              });
              setAuthJwtMirror(token);

              return {
                success: true,
                message: payload?.message || "Account created successfully.",
              };
            }
          }
        } catch (error) {
          const errorMessage = error.message || "Signup failed";
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
            error: errorMessage,
          });
          clearAuthJwtMirror();
          throw error;
        }
      },

      logout: async () => {
        try {
          // Call backend logout endpoint
          await authAPI.logout();
        } catch (error) {
          console.error("Logout error:", error);
        } finally {
          // Clear local state regardless of API call result
          clearAuthJwtMirror();
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
        }
      },

      updateProfile: async (userData) => {
        set({ isLoading: true, error: null });

        try {
          const response = await authAPI.updateMe(userData);

          if (response.success) {
            set({
              user: response.data.user,
              isLoading: false,
              error: null,
            });

            return { success: true };
          }
        } catch (error) {
          const errorMessage = error.message || "Profile update failed";
          set({
            isLoading: false,
            error: errorMessage,
          });
          throw new Error(errorMessage);
        }
      },

      changePassword: async (passwordData) => {
        set({ isLoading: true, error: null });

        try {
          const response = await authAPI.changePassword(passwordData);

          if (response.success) {
            set({
              isLoading: false,
              error: null,
            });

            return { success: true };
          }
        } catch (error) {
          const errorMessage = error.message || "Password change failed";
          set({
            isLoading: false,
            error: errorMessage,
          });
          throw new Error(errorMessage);
        }
      },

      refreshUser: async () => {
        try {
          const response = await authAPI.getMe();

          if (response.success) {
            set({
              user: response.data.user,
            });
          }
        } catch (error) {
          console.error("Failed to refresh user:", error);
          // If token is invalid, log out
          get().logout();
        }
      },

      refreshToken: async () => {
        try {
          const response = await authAPI.refreshToken();

          if (response.success) {
            const next = response.data.token;
            set({
              token: next,
            });
            setAuthJwtMirror(next);
          }
        } catch (error) {
          console.error("Failed to refresh token:", error);
          get().logout();
        }
      },

      clearError: () => {
        set({ error: null });
      },

      setUser: (user) => {
        set({ user, isAuthenticated: true });
      },
    }),
    {
      name: "auth-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state, error) => {
        if (error) return;
        if (state?.token) {
          setAuthJwtMirror(state.token);
        } else {
          clearAuthJwtMirror();
        }
      },
    }
  )
);

registerAuthTokenGetter(() => useAuthStore.getState().token);
