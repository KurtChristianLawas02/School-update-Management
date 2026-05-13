// API utility for backend communication
import {
  getAuthJwtMirror,
} from "../store/authTokenMirror";
import { getTokenFromAuthStore } from "../store/tokenAccessor";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const AUTH_STORAGE_KEY = "auth-storage";

/**
 * JWT for Authorization: Bearer — order matters for refresh / fast clicks.
 * 1) Plain mirror (sync, available before Zustand rehydration)
 * 2) Zustand persist JSON blob
 * 3) In-memory Zustand (current tab after login)
 */
const getAuthToken = () => {
  const mirror = getAuthJwtMirror();
  if (mirror) return mirror;

  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const t = parsed?.state?.token ?? parsed?.token;
      if (t != null && String(t).trim() !== "") return String(t).trim();
    }
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error("Error reading auth token from storage:", error);
    }
  }

  return getTokenFromAuthStore();
};

// Helper function to make API requests
export const apiRequest = async (endpoint, options = {}) => {
  const token = getAuthToken();
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  const existingAuth =
    headers["Authorization"] || headers["authorization"];
  if (token && !existingAuth) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
  };

  // Handle FormData (for file uploads)
  if (options.body instanceof FormData) {
    delete config.headers["Content-Type"];
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const text = await response.text();
    const data = text
      ? (() => {
          try {
            return JSON.parse(text);
          } catch {
            return { message: text };
          }
        })()
      : {};

    if (!response.ok) {
      const message =
        data.error?.message || data.message || "API request failed";
      const err = new Error(message);
      err.status = response.status;
      err.code = data.error?.code;
      if (response.status === 401) {
        err.needsReauth = true;
      }
      throw err;
    }

    return data;
  } catch (error) {
    if (import.meta.env.DEV) {
      console.error("API Error:", error);
    }
    throw error;
  }
};

// Auth API
export const authAPI = {
  login: (credentials) =>
    apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    }),

  register: (userData) =>
    apiRequest("/auth/register", {
      method: "POST",
      body: userData,
    }),

  getMe: () => apiRequest("/auth/me"),

  updateMe: (userData) =>
    apiRequest("/auth/me", {
      method: "PUT",
      body: JSON.stringify(userData),
    }),

  logout: () =>
    apiRequest("/auth/logout", {
      method: "POST",
    }),

  changePassword: (passwordData) =>
    apiRequest("/auth/change-password", {
      method: "POST",
      body: JSON.stringify(passwordData),
    }),

  refreshToken: () =>
    apiRequest("/auth/refresh-token", {
      method: "POST",
    }),
};

// Users API
export const usersAPI = {
  getAll: (params) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/users?${queryString}`);
  },

  getById: (id) => apiRequest(`/users/${id}`),

  update: (id, userData) =>
    apiRequest(`/users/${id}`, {
      method: "PUT",
      body: JSON.stringify(userData),
    }),

  delete: (id) =>
    apiRequest(`/users/${id}`, {
      method: "DELETE",
    }),

  bulkDelete: (ids) =>
    apiRequest("/users/bulk-delete", {
      method: "POST",
      body: JSON.stringify({ userIds: ids }),
    }),

  getUserPosts: (id, params) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/users/${id}/posts?${queryString}`);
  },

  getUserEvents: (id, params) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/users/${id}/events?${queryString}`);
  },

  getUserStats: (id) => apiRequest(`/users/${id}/stats`),
};

// Organizations API
export const organizationsAPI = {
  getAll: (params) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/organizations?${queryString}`);
  },

  getPending: (params) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/organizations/pending?${queryString}`);
  },

  getApproved: (params) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/organizations/approved?${queryString}`);
  },

  getById: (id) => apiRequest(`/organizations/${id}`),

  create: (orgData) =>
    apiRequest("/organizations", {
      method: "POST",
      body: JSON.stringify(orgData),
    }),

  update: (id, orgData) =>
    apiRequest(`/organizations/${id}`, {
      method: "PUT",
      body: JSON.stringify(orgData),
    }),

  approve: (id) =>
    apiRequest(`/organizations/${id}/approve`, {
      method: "PUT",
      body: JSON.stringify({}),
    }),

  reject: (id) =>
    apiRequest(`/organizations/${id}/reject`, {
      method: "PUT",
      body: JSON.stringify({}),
    }),

  delete: (id) =>
    apiRequest(`/organizations/${id}`, {
      method: "DELETE",
    }),

  bulkDelete: (ids) =>
    apiRequest("/organizations/bulk-delete", {
      method: "POST",
      body: JSON.stringify({ organizationIds: ids }),
    }),

  search: (searchTerm, params) => {
    const queryString = new URLSearchParams({
      q: searchTerm,
      ...params,
    }).toString();
    return apiRequest(`/organizations/search?${queryString}`);
  },

  getOrganizationUsers: (id, params) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/organizations/${id}/users?${queryString}`);
  },

  getOrganizationPosts: (id, params) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/organizations/${id}/posts?${queryString}`);
  },

  getOrganizationEvents: (id, params) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/organizations/${id}/events?${queryString}`);
  },

  getOrganizationStats: (id) => apiRequest(`/organizations/${id}/stats`),
};

// Posts API
export const postsAPI = {
  getAll: (params) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/posts?${queryString}`);
  },

  getPublic: (params) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/posts/public?${queryString}`);
  },

  getFeatured: (params) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/posts/featured?${queryString}`);
  },

  getById: (id) => apiRequest(`/posts/${id}`),

  create: (postData) =>
    apiRequest("/posts", {
      method: "POST",
      body: JSON.stringify(postData),
    }),

  update: (id, postData) =>
    apiRequest(`/posts/${id}`, {
      method: "PUT",
      body: JSON.stringify(postData),
    }),

  delete: (id) =>
    apiRequest(`/posts/${id}`, {
      method: "DELETE",
    }),

  bulkDelete: (ids) =>
    apiRequest("/posts/bulk-delete", {
      method: "POST",
      body: JSON.stringify({ postIds: ids }),
    }),

  publish: (id) =>
    apiRequest(`/posts/${id}/publish`, {
      method: "POST",
    }),

  like: (id) =>
    apiRequest(`/posts/${id}/like`, {
      method: "POST",
    }),

  incrementViews: (id) =>
    apiRequest(`/posts/${id}/view`, {
      method: "POST",
    }),

  uploadImage: (file) => {
    const formData = new FormData();
    formData.append("image", file);
    return apiRequest("/posts/upload-image", {
      method: "POST",
      body: formData,
    });
  },

  getPostsByAuthor: (authorId, params) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/posts/author/${authorId}?${queryString}`);
  },

  getPostsByOrganization: (organizationId, params) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/posts/organization/${organizationId}?${queryString}`);
  },

  getStats: () => apiRequest("/posts/stats"),
};

// Events API
export const eventsAPI = {
  getAll: (params) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/events?${queryString}`);
  },

  getPublic: (params) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/events/public?${queryString}`);
  },

  getUpcoming: (params) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/events/upcoming?${queryString}`);
  },

  getCalendar: (params) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/events/calendar?${queryString}`);
  },

  getById: (id) => apiRequest(`/events/${id}`),

  create: (eventData) =>
    apiRequest("/events", {
      method: "POST",
      body: JSON.stringify(eventData),
    }),

  update: (id, eventData) =>
    apiRequest(`/events/${id}`, {
      method: "PUT",
      body: JSON.stringify(eventData),
    }),

  delete: (id) =>
    apiRequest(`/events/${id}`, {
      method: "DELETE",
    }),

  bulkDelete: (ids) =>
    apiRequest("/events/bulk-delete", {
      method: "POST",
      body: JSON.stringify({ eventIds: ids }),
    }),

  approve: (id) =>
    apiRequest(`/events/${id}/approve`, {
      method: "POST",
      body: JSON.stringify({}),
    }),

  reject: (id) =>
    apiRequest(`/events/${id}/reject`, {
      method: "POST",
      body: JSON.stringify({}),
    }),

  attend: (id) =>
    apiRequest(`/events/${id}/attend`, {
      method: "POST",
    }),

  getEventsByDate: (date, params) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/events/date/${date}?${queryString}`);
  },

  getEventsByDateRange: (startDate, endDate, params) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/events/range/${startDate}/${endDate}?${queryString}`);
  },

  getEventsByCategory: (category, params) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/events/category/${category}?${queryString}`);
  },

  getEventsByLocationType: (locationType, params) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/events/location/${locationType}?${queryString}`);
  },

  getEventsByCreator: (createdBy, params) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/events/creator/${createdBy}?${queryString}`);
  },

  getEventsByOrganization: (organizationId, params) => {
    const queryString = new URLSearchParams(params).toString();
    return apiRequest(`/events/organization/${organizationId}?${queryString}`);
  },

  getStats: () => apiRequest("/events/stats"),
};

export default {
  authAPI,
  usersAPI,
  organizationsAPI,
  postsAPI,
  eventsAPI,
};
