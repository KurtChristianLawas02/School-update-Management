import { create } from "zustand";
import { eventsAPI } from "../utils/api";
import { parseLocalDate } from "../utils/calendarDate";

const mapEvent = (event) => ({
  ...event,
  locationType: event.location_type || event.locationType,
  isPublic: event.is_public !== undefined ? event.is_public : event.isPublic,
  createdBy: event.created_by || event.createdBy,
  organizationId: event.organization_id || event.organizationId,
  organizationName:
    event.organizationName ?? event.organization_name ?? null,
  image: event.image || event.imageUrl || event.image_url || null,
  createdAt: event.created_at || event.createdAt,
  updatedAt: event.updated_at || event.updatedAt,
});

export const useEventStore = create((set, get) => ({
  events: [],
  error: null,
  isLoading: false,

  // Synchronous Getters
  getEvents: () => get().events,
  getEventsByDate: (date) => {
    const norm = (d) => (d && typeof d === "string" ? d.slice(0, 10) : d);
    return get().events.filter((event) => norm(event.date) === norm(date));
  },
  getEventsByType: (type) => {
    return get().events.filter(
      (event) => event.category === type || event.locationType === type,
    );
  },
  getPublicEvents: () => {
    return get().events.filter(
      (event) => event.isPublic && event.status === "approved",
    );
  },
  getUpcomingEvents: (limit = 10) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return get()
      .events.filter((event) => {
        if (event.status && event.status !== "approved") return false;
        if (event.isPublic === false) return false;
        const d = parseLocalDate(event.date);
        return d ? d >= today : false;
      })
      .sort((a, b) => {
        const da = parseLocalDate(a.date);
        const db = parseLocalDate(b.date);
        return (da || 0) - (db || 0);
      })
      .slice(0, limit);
  },

  // Async API Calls
  fetchEvents: async (params = {}) => {
    try {
      set({ isLoading: true, error: null });
      const response = await eventsAPI.getAll(params);
      const payload = response?.data ?? response;
      const items =
        payload?.events ||
        payload?.rows ||
        (Array.isArray(payload) ? payload : []);
      const mapped = Array.isArray(items) ? items.map(mapEvent) : [];
      set({ events: mapped, isLoading: false, error: null });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  initializeEvents: async () => {
    await get().fetchEvents();
  },

  createEvent: async (eventData, userRole) => {
    if (!["admin", "organization"].includes(userRole)) {
      throw new Error("Only admins and organizations can create events");
    }
    try {
      set({ isLoading: true, error: null });
      const response = await eventsAPI.create(eventData);
      const payload = response?.data ?? response;
      const newEvent = payload?.event ?? payload;
      if (!newEvent?.id) {
        throw new Error("Invalid response from server");
      }
      const mappedNewEvent = mapEvent(newEvent);
      set((state) => ({
        events: [...state.events, mappedNewEvent],
        isLoading: false,
        error: null,
      }));
      return mappedNewEvent;
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  updateEvent: async (eventId, updates, userRole) => {
    if (!["admin", "organization"].includes(userRole)) {
      throw new Error("Only admins and organizations can update events");
    }
    try {
      set({ isLoading: true, error: null });
      const response = await eventsAPI.update(eventId, updates);
      const payload = response?.data ?? response;
      const updatedEvent = payload?.event ?? payload;
      if (!updatedEvent?.id) {
        throw new Error("Invalid response from server");
      }
      const mappedUpdatedEvent = mapEvent(updatedEvent);
      set((state) => ({
        events: state.events.map((event) =>
          event.id === eventId ? mappedUpdatedEvent : event,
        ),
        isLoading: false,
        error: null,
      }));
      return mappedUpdatedEvent;
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  deleteEvent: async (eventId, userRole) => {
    if (!["admin", "organization"].includes(userRole)) {
      throw new Error("Only admins and organizations can delete events");
    }
    try {
      set({ isLoading: true, error: null });
      await eventsAPI.delete(eventId);
      set((state) => ({
        events: state.events.filter((event) => event.id !== eventId),
        isLoading: false,
        error: null,
      }));
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  bulkDeleteEvents: async (eventIds, userRole) => {
    if (!Array.isArray(eventIds) || eventIds.length === 0) return;
    if (!["admin", "organization"].includes(userRole)) {
      throw new Error("Only admins and organizations can delete events");
    }
    try {
      set({ isLoading: true, error: null });
      await eventsAPI.bulkDelete(eventIds);
      await get().fetchEvents();
      set({ isLoading: false, error: null });
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  bulkCreateEvents: async () => {
    throw new Error(
      "Bulk create currently not supported by standard events API",
    );
  },

  approveEvent: async (eventId) => {
    const id = String(eventId);
    try {
      set({ isLoading: true, error: null });
      await eventsAPI.approve(id);
      await get().fetchEvents();
      set({ isLoading: false, error: null });
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  rejectEvent: async (eventId) => {
    const id = String(eventId);
    try {
      set({ isLoading: true, error: null });
      await eventsAPI.reject(id);
      await get().fetchEvents();
      set({ isLoading: false, error: null });
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
  clearAllEvents: () => set({ events: [], error: null }),
}));
