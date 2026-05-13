# Calendar System Analysis & Architecture

## 📋 Overview

The application has **three calendar implementations** with different access levels and purposes:

1. **Admin Dashboard Calendar** - Full control (Create, Read, Update, Delete)
2. **Organization Dashboard Calendar** - Read-only (View events)
3. **Homepage Calendar** - Read-only (Public view of events)

---

## 🎯 Current Implementation Analysis

### 1. Admin Dashboard Calendar

**Location:** `src/components/admin/CalendarOfEvents.jsx`

**Access Level:** Full CRUD (Create, Read, Update, Delete)

**Features:**

- ✅ Create new events with conflict detection
- ✅ View all events on calendar
- ✅ Location-based event types (Upper Gym, Lower Gym, Auditorium, Gaisano Building)
- ✅ Color-coded event legend
- ✅ Month navigation
- ✅ Modal form for event creation
- ✅ Validation: One event per date per location

**Data Structure:**

```javascript
{
  id: number,
  title: string,
  date: "YYYY-MM-DD",
  type: "upperGym" | "lowerGym" | "auditorium" | "gaisanoBldg"
}
```

**State Management:**

- Local state using `useState`
- Events array stored in component state
- No persistence (resets on refresh)

**User Flow:**

1. Admin clicks "Add Event" button
2. Modal opens with form
3. Selects title, date, and location type
4. System validates for conflicts
5. Event created and displayed on calendar

---

### 2. Organization Dashboard Calendar

**Location:** `src/components/organization/EnhancedCalendar.jsx`

**Access Level:** Read-only (View mode)

**Features:**

- ✅ View events in Month/List view
- ✅ Filter by event type (Events, Deadlines, Activities)
- ✅ Click events to view details
- ✅ Month navigation
- ✅ Export/Import buttons (UI only)
- ⚠️ Currently has "Add New Event" button (should be removed for view-only)

**Data Structure:**

```javascript
{
  id: number,
  title: string,
  date: "YYYY-MM-DD",
  type: "event" | "deadline" | "activity",
  color: string,
  time?: string
}
```

**State Management:**

- Receives events as props from parent
- Uses `mockEvents` from constants
- No create/edit/delete capabilities (view only)

**User Flow:**

1. Organization views calendar in dashboard
2. Can switch between month/list view
3. Can filter by event type
4. Clicks event to see details in modal

---

### 3. Homepage Calendar (Public)

**Location:** `src/components/public/CalendarModal.jsx`

**Access Level:** Read-only (Public view)

**Features:**

- ✅ View events from homepage navbar
- ✅ Modal-based calendar display
- ✅ Month/List view toggle
- ✅ Shows only "Event" category posts
- ✅ Month navigation
- ✅ Upcoming events list
- 🔒 No creation/editing (view only)

**Data Source:**

- Filters `HOMEPAGE_POSTS` where `category === "Event"`
- Converts posts to calendar events

**Data Structure:**

```javascript
{
  id: number,
  title: string,
  description: string,
  date: "YYYY-MM-DD",
  time: string,
  location: string,
  category: "Event",
  author: string,
  color: "#3B82F6"
}
```

**User Flow:**

1. Visitor clicks "Events" button in navbar
2. Calendar modal opens
3. Can view events in month or list view
4. Can navigate months
5. View-only access (no modifications)

---

## 🔄 Data Flow Architecture

### Current Architecture (Disconnected)

```
┌─────────────────────┐
│  Admin Dashboard    │
│                     │
│  Local State:       │
│  - events[] (CRUD)  │
│  - Location-based   │
└─────────────────────┘
         ❌ No sync

┌─────────────────────┐
│ Organization Dash   │
│                     │
│  Props from:        │
│  - mockEvents       │
│  - Read-only        │
└─────────────────────┘
         ❌ No sync

┌─────────────────────┐
│  Homepage (Public)  │
│                     │
│  Filters:           │
│  - HOMEPAGE_POSTS   │
│  - category=Event   │
└─────────────────────┘
```

### Recommended Architecture (Unified)

```
┌─────────────────────────────────┐
│     Centralized Event Store     │
│    (Zustand or Context API)     │
│                                 │
│  events: [...]                  │
│  createEvent() - Admin only     │
│  updateEvent() - Admin only     │
│  deleteEvent() - Admin only     │
│  getEvents() - All users        │
└─────────────────────────────────┘
                 │
                 ▼
    ┌────────────┬────────────┬─────────────┐
    │            │            │             │
    ▼            ▼            ▼             ▼
┌────────┐  ┌────────┐  ┌──────────┐  ┌─────────┐
│ Admin  │  │  Org   │  │ Homepage │  │   API   │
│Calendar│  │Calendar│  │ Calendar │  │  Sync   │
│ (CRUD) │  │ (View) │  │  (View)  │  │         │
└────────┘  └────────┘  └──────────┘  └─────────┘
```

---

## 🔐 Access Control Matrix

| Feature          | Admin | Organization | Public (Homepage) |
| ---------------- | ----- | ------------ | ----------------- |
| View Events      | ✅    | ✅           | ✅                |
| Create Events    | ✅    | ❌           | ❌                |
| Edit Events      | ✅    | ❌           | ❌                |
| Delete Events    | ✅    | ❌           | ❌                |
| Filter Events    | ✅    | ✅           | ✅                |
| Export Events    | ✅    | ✅           | ❌                |
| Month Navigation | ✅    | ✅           | ✅                |
| View Details     | ✅    | ✅           | ✅                |

---

## 🐛 Current Issues & Inconsistencies

### 1. **Disconnected Data Sources**

- Admin calendar: Local state
- Org calendar: mockEvents
- Homepage: HOMEPAGE_POSTS filtered
- **Issue:** Events created by admin don't appear in other calendars

### 2. **Different Data Structures**

- Admin uses `type` for location (upperGym, lowerGym, etc.)
- Org uses `type` for category (event, deadline, activity)
- Homepage uses `category` from posts
- **Issue:** No standardization across calendars

### 3. **Inconsistent Event Properties**

- Admin: `{id, title, date, type}`
- Org: `{id, title, date, type, color, time}`
- Homepage: `{id, title, description, date, time, location, category, author, color}`
- **Issue:** Different properties make data sharing difficult

### 4. **Access Control Not Enforced**

- Organization calendar has "Add New Event" button
- No role-based permission checks
- **Issue:** UI suggests capabilities not available to users

### 5. **No Data Persistence**

- Admin calendar resets on page refresh
- No database or localStorage
- **Issue:** Events are lost when page reloads

---

## ✅ Recommended Refactoring Plan

### Phase 1: Unified Event Store (High Priority)

**Create:** `src/store/eventStore.js`

```javascript
import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useEventStore = create(
  persist(
    (set, get) => ({
      events: [],

      // Admin-only actions
      createEvent: (eventData, userRole) => {
        if (userRole !== "admin") {
          throw new Error("Only admins can create events");
        }
        set((state) => ({
          events: [...state.events, { id: Date.now(), ...eventData }],
        }));
      },

      updateEvent: (eventId, updates, userRole) => {
        if (userRole !== "admin") {
          throw new Error("Only admins can update events");
        }
        set((state) => ({
          events: state.events.map((e) =>
            e.id === eventId ? { ...e, ...updates } : e
          ),
        }));
      },

      deleteEvent: (eventId, userRole) => {
        if (userRole !== "admin") {
          throw new Error("Only admins can delete events");
        }
        set((state) => ({
          events: state.events.filter((e) => e.id !== eventId),
        }));
      },

      // Public actions
      getEvents: () => get().events,
      getEventsByDate: (date) => get().events.filter((e) => e.date === date),
      getEventsByType: (type) => get().events.filter((e) => e.type === type),
    }),
    {
      name: "event-storage",
      partialize: (state) => ({ events: state.events }),
    }
  )
);
```

### Phase 2: Standardized Event Schema

```javascript
// Unified Event Schema
{
  id: number,
  title: string,
  description: string,
  date: "YYYY-MM-DD",
  time: string | null,
  location: string, // "Upper Gym", "Lower Gym", etc.
  locationType: "upperGym" | "lowerGym" | "auditorium" | "gaisanoBldg",
  category: "event" | "deadline" | "activity",
  author: string,
  createdBy: string, // admin user id
  createdAt: timestamp,
  updatedAt: timestamp,
  color: string, // Based on category or location
  isPublic: boolean, // Show on homepage?
  status: "draft" | "published"
}
```

### Phase 3: Refactored Components

**1. Admin Calendar (Full Access)**

```javascript
// src/components/admin/CalendarOfEvents.jsx
import { useEventStore } from "../../store/eventStore";
import { useAuthStore } from "../../store/authStore";

export default function AdminCalendar() {
  const { user } = useAuthStore();
  const { events, createEvent, updateEvent, deleteEvent } = useEventStore();

  const handleCreateEvent = (eventData) => {
    createEvent(eventData, user.role);
  };

  // Full CRUD capabilities
}
```

**2. Organization Calendar (View Only)**

```javascript
// src/components/organization/OrganizationCalendar.jsx
import { useEventStore } from "../../store/eventStore";

export default function OrganizationCalendar() {
  const { events, getEvents } = useEventStore();

  // No create/edit/delete buttons
  // Only view and filter capabilities
}
```

**3. Homepage Calendar (Public View)**

```javascript
// src/components/public/PublicCalendar.jsx
import { useEventStore } from "../../store/eventStore";

export default function PublicCalendar() {
  const { events } = useEventStore();

  // Filter only public events
  const publicEvents = events.filter(
    (e) => e.isPublic && e.status === "published"
  );

  // View-only modal
}
```

### Phase 4: Role-Based UI Components

**Reusable Calendar Component:**

```javascript
// src/components/shared/Calendar.jsx
export default function Calendar({
  events,
  canCreate = false,
  canEdit = false,
  canDelete = false,
  onEventClick,
  onCreateEvent,
}) {
  return (
    <div className="calendar">
      {/* Calendar grid */}

      {canCreate && <button onClick={onCreateEvent}>Add Event</button>}
    </div>
  );
}
```

### Phase 5: Permission Guards

```javascript
// src/utils/permissions.js
export const canCreateEvent = (user) => {
  return user?.role === "admin";
};

export const canEditEvent = (user, event) => {
  return user?.role === "admin" && event.createdBy === user.id;
};

export const canDeleteEvent = (user, event) => {
  return user?.role === "admin";
};

export const canViewEvent = (user, event) => {
  if (!user) return event.isPublic && event.status === "published";
  if (user.role === "admin") return true;
  return event.status === "published";
};
```

---

## 🚀 Implementation Steps

### Step 1: Create Event Store

- [ ] Create `src/store/eventStore.js`
- [ ] Define unified event schema
- [ ] Implement CRUD actions with role checks
- [ ] Add persistence with Zustand persist

### Step 2: Migrate Admin Calendar

- [ ] Update AdminCalendar to use eventStore
- [ ] Maintain all CRUD functionality
- [ ] Add role verification
- [ ] Keep conflict detection

### Step 3: Update Organization Calendar

- [ ] Remove "Add Event" button
- [ ] Connect to eventStore (read-only)
- [ ] Show only published events
- [ ] Keep filter and view toggle

### Step 4: Update Homepage Calendar

- [ ] Connect to eventStore
- [ ] Filter only public events
- [ ] Maintain view-only access
- [ ] Keep month/list view toggle

### Step 5: Testing

- [ ] Test admin can create events
- [ ] Test events appear in all calendars
- [ ] Test org/public users cannot create
- [ ] Test data persists on refresh
- [ ] Test conflict detection works

---

## 📊 Benefits of Refactoring

### 1. **Single Source of Truth**

- All calendars read from same event store
- Events created by admin instantly visible everywhere
- No data duplication or sync issues

### 2. **Proper Access Control**

- Role-based permissions enforced
- Admin-only create/edit/delete
- Organization and public view-only

### 3. **Data Persistence**

- Events saved to localStorage
- Survives page refreshes
- Ready for API integration

### 4. **Consistent UX**

- Same event data across all views
- Uniform event display
- Clear permission indicators

### 5. **Maintainability**

- Centralized logic
- Reusable components
- Easy to add features

---

## 🔌 Future Enhancements

### API Integration

```javascript
// Replace Zustand with API calls
export const useEventStore = create((set) => ({
  events: [],

  createEvent: async (eventData, userRole) => {
    const response = await fetch("/api/events", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(eventData),
    });
    const event = await response.json();
    set((state) => ({ events: [...state.events, event] }));
  },
}));
```

### Real-time Updates

- WebSocket integration
- Live event updates across dashboards
- Notification on new events

### Advanced Features

- Recurring events
- Event reminders
- Email notifications
- Calendar export (iCal)
- Multi-day events
- Event attachments

---

## 📝 Summary

### Current State

- ❌ Three disconnected calendar implementations
- ❌ Different data structures
- ❌ No access control enforcement
- ❌ No data persistence

### Recommended State

- ✅ Unified event store (single source of truth)
- ✅ Standardized event schema
- ✅ Role-based access control
- ✅ Data persistence
- ✅ Consistent UX across all calendars

### Priority Actions

1. **Immediate:** Create unified event store
2. **High:** Standardize event schema
3. **High:** Implement role-based permissions
4. **Medium:** Refactor all three calendars
5. **Low:** Add API integration

---

**Last Updated:** October 2025  
**Version:** 1.0.0  
**Status:** Analysis Complete ✅
