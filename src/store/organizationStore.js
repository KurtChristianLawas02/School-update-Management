import { create } from "zustand";
import { organizationsAPI } from "../utils/api";

const mapOrg = (org) => ({
  ...org,
  contactPerson: org.contact_person || org.contactPerson,
  employeeCount: org.employee_count || org.employeeCount,
  documentUrl: org.document_url || org.documentUrl,
  createdAt: org.created_at || org.createdAt,
  updatedAt: org.updated_at || org.updatedAt,
});

export const useOrganizationStore = create((set, get) => ({
  organizations: [],
  error: null,
  isLoading: false,

  // Synchronous getters based on current state
  getOrganizations: () => get().organizations,
  getPendingOrganizations: () => get().organizations.filter((org) => org.status === "pending"),
  getApprovedOrganizations: () => get().organizations.filter((org) => org.status === "approved"),
  getOrganizationByEmail: (email) => get().organizations.find((org) => org.email === email),

  // Async API Calls
  fetchOrganizations: async (params = {}) => {
    try {
      set({ isLoading: true, error: null });
      const response = await organizationsAPI.getAll(params);
      const items = response?.data?.organizations || response?.data?.rows || response?.data || response?.organizations || [];
      const mapped = Array.isArray(items) ? items.map(mapOrg) : [];
      set({ organizations: mapped, isLoading: false, error: null });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  // Called by admin dashboard to fetch organizations if they are empty
  initializeOrganizations: async () => {
    if (get().organizations.length === 0) {
      await get().fetchOrganizations();
    }
  },

  createOrganization: async (orgData) => {
    try {
      set({ isLoading: true, error: null });
      const response = await organizationsAPI.create(orgData);
      const newOrg =
        response?.data?.organization ?? response?.data ?? response?.organization;
      const mappedNewOrg = mapOrg(newOrg);
      set((state) => ({
        organizations: [...state.organizations, mappedNewOrg],
        isLoading: false,
        error: null,
      }));
      return mappedNewOrg;
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  approveOrganization: async (orgId) => {
    try {
      set({ isLoading: true, error: null });
      const response = await organizationsAPI.approve(orgId);
      const updatedOrg =
        response?.data?.organization ?? response?.data ?? response?.organization;
      const mappedUpdatedOrg = mapOrg(updatedOrg);
      set((state) => ({
        organizations: state.organizations.map((org) =>
          org.id === orgId ? mappedUpdatedOrg : org
        ),
        isLoading: false,
        error: null,
      }));
    } catch (error) {
      const msg =
        error.needsReauth || error.status === 401
          ? "Session expired or not signed in. Please log in again as admin."
          : error.message;
      set({ error: msg, isLoading: false });
      throw error;
    }
  },

  rejectOrganization: async (orgId) => {
    try {
      set({ isLoading: true, error: null });
      const response = await organizationsAPI.reject(orgId);
      const updatedOrg =
        response?.data?.organization ?? response?.data ?? response?.organization;
      const mapped = updatedOrg ? mapOrg(updatedOrg) : null;
      set((state) => ({
        organizations: state.organizations.map((org) =>
          org.id === orgId
            ? { ...org, ...(mapped || {}), status: mapped?.status || "rejected" }
            : org,
        ),
        isLoading: false,
        error: null,
      }));
    } catch (error) {
      const msg =
        error.needsReauth || error.status === 401
          ? "Session expired or not signed in. Please log in again as admin."
          : error.message;
      set({ error: msg, isLoading: false });
      throw error;
    }
  },

  deleteOrganization: async (orgId) => {
    try {
      set({ isLoading: true, error: null });
      await organizationsAPI.delete(orgId);
      set((state) => ({
        organizations: state.organizations.filter((org) => org.id !== orgId),
        isLoading: false,
        error: null,
      }));
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  bulkDeleteOrganizations: async (orgIds) => {
    try {
      set({ isLoading: true, error: null });
      await organizationsAPI.bulkDelete(orgIds);
      set((state) => ({
        organizations: state.organizations.filter((org) => !orgIds.includes(org.id)),
        isLoading: false,
        error: null,
      }));
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));
