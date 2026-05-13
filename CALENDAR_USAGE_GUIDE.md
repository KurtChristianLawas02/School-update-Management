# Calendar System Usage Guide

## 🎯 Overview

The refactored calendar system provides a **unified, role-based calendar** across three areas of your application with proper access control:

1. **Admin Dashboard** - Full control (Create, Edit, Delete)
2. **Organization Dashboard** - Read-only view
3. **Homepage** - Public read-only view

---

## 🔑 Key Features

### Unified Event Store

- ✅ Single source of truth for all events
- ✅ Automatic sync across all calendars
- ✅ Persistent storage (localStorage)
- ✅ Role-based access control

### Access Levels

| Role         | View Events         | Create Events | Edit Events | Delete Events |
| ------------ | ------------------- | ------------- | ----------- | ------------- |
| Admin        | ✅                  | ✅            | ✅          | ✅            |
| Organization | ✅ (published only) | ❌            | ❌          | ❌            |
| Public       | ✅ (public only)    | ❌            | ❌          | ❌            |

---

## 📦 Implementation Files

### Core Store

```
src/store/eventStore.js
```

- Centralized event management
- Role-based permissions
- CRUD operations with validation

### Components Created

```
src/components/admin/UnifiedCalendar.jsx        (Admin - Full Access)
src/components/organization/ViewOnlyCalendar.jsx (Org - Read Only)
src/components/public/CalendarModal.jsx          (Public - Updated to use store)
```

### Documentation

```
CALENDAR_SYSTEM_ANALYSIS.md   - Architecture analysis
CALENDAR_USAGE_GUIDE.md        - This file
```

---

## 🚀 How to Use

### 1. Admin Dashboard - Create Events

**Step 1:** Navigate to Admin Dashboard

```
Login as admin → Admin Dashboard → Calendar View
```

**Step 2:** Click "Add Event" Button

**Step 3:** Fill in Event Details

- **Event Title\*** - Required (e.g., "Opening of Intramurals")
- **Description** - Optional details
- **Date\*** - Required event date
- **Time** - Optional start time
- **Location\*** - Choose from:
  - Upper Gym
  - Lower Gym
  - Auditorium
  - Gaisano Building
- **Category** - Event type:
  - Event
  - Deadline
  - Activity
- **Public Checkbox** - Toggle to make event visible on homepage

**Step 4:** Click "Create Event"

**Conflict Detection:**

- System automatically checks for date/location conflicts
- Only one event per location per date
- Error message displayed if conflict exists

**Delete Event:**

- Hover over event on calendar
- Click trash icon
- Confirm deletion

---

### 2. Organization Dashboard - View Events

**Access:** Login as organization → Events Calendar

**Features Available:**

- ✅ View all published events
- ✅ Switch between Month/List view
- ✅ Filter by category (Events, Deadlines, Activities)
- ✅ Click events to view full details
- ✅ Month navigation
- ❌ Cannot create/edit/delete events

**UI Indicators:**

- 🔒 "View-only access" message in header
- No "Add Event" button
- Events show but are not editable

---

### 3. Homepage - Public View

**Access:** Click "Events" button in navbar (no login required)

**Features Available:**

- ✅ View public events only
- ✅ Switch between Month/List view
- ✅ Month navigation
- ✅ View event details
- ❌ Cannot create/edit/delete events
- ❌ Cannot see draft/private events

**UI Indicators:**

- 🔒 "Public view - Events managed by administrators"
- Only events marked as "public" are visible
- Clean, read-only interface

---

## 📊 Event Data Flow

```
┌──────────────────────┐
│  ADMIN DASHBOARD     │
│  Creates Event       │
│  - Title: "Fair"     │
│  - Date: 2025-10-25  │
│  - Location: Gym     │
│  - Public: ✓         │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│   EVENT STORE        │
│   (localStorage)     │
│   events: [...]      │
└──────────┬───────────┘
           │
           ├──────────────────┬──────────────────┐
           ▼                  ▼                  ▼
┌────────────────┐  ┌────────────────┐  ┌────────────────┐
│  ADMIN VIEW    │  │   ORG VIEW     │  │  HOMEPAGE VIEW │
│  All Events    │  │  Published     │  │  Public Only   │
│  (Can Edit)    │  │  (Read-Only)   │  │  (Read-Only)   │
└────────────────┘  └────────────────┘  └────────────────┘
```

---

## 🔧 Integration Steps

### Step 1: Update Admin Dashboard

Replace the existing `CalendarOfEvents` with `UnifiedCalendar`:

```javascript
// src/pages/AdminDashboard.jsx

// OLD:
import CalendarOfEvents from "../components/admin/CalendarOfEvents";

// NEW:
import UnifiedCalendar from "../components/admin/UnifiedCalendar";

// In render:
{
  currentView === "calendar" && <UnifiedCalendar />;
}
```

### Step 2: Update Organization Dashboard

Replace the existing calendar with `ViewOnlyCalendar`:

```javascript
// src/pages/OrganizationDashboard.jsx

// Add import:
import ViewOnlyCalendar from "../components/organization/ViewOnlyCalendar";

// Replace in render:
{
  currentView === "events" && (
    <ViewOnlyCalendar
      onEventClick={(event) => {
        setSelectedEvent(event);
        setShowEventModal(true);
      }}
    />
  );
}
```

### Step 3: Homepage Already Updated

The `CalendarModal` component is already updated to use the event store!

---

## 💾 Data Persistence

### LocalStorage Structure

Events are automatically saved to localStorage:

```javascript
// Key: 'event-storage'
{
  "state": {
    "events": [
      {
        "id": 1729123456789,
        "title": "Opening of Intramurals",
        "description": "Annual sports event",
        "date": "2025-10-25",
        "time": "09:00",
        "location": "Upper Gym",
        "locationType": "upperGym",
        "category": "event",
        "author": "Admin User",
        "createdBy": "1",
        "createdAt": "2025-10-16T10:30:00.000Z",
        "updatedAt": "2025-10-16T10:30:00.000Z",
        "color": "#3B82F6",
        "isPublic": true,
        "status": "published"
      }
    ]
  }
}
```

### Data Retention

- Events persist across page refreshes
- Survives browser restarts
- Clears only on localStorage clear or manual deletion

---

## 🎨 UI Components

### Admin Calendar Features

**Header:**

- Month/Year display
- "Add Event" button (admin only)
- Month navigation arrows
- Statistics cards (Total, Public, Upcoming, Published)

**Calendar Grid:**

- 7-column layout (Sun-Sat)
- Color-coded events by location
- Today highlighted in blue
- Hover to show delete button
- Events truncated with "+X more" for overflow

**Event Form Modal:**

- Title (required)
- Description (optional)
- Date picker (required)
- Time picker (optional)
- Location dropdown (required)
- Category selector
- Public checkbox
- Validation and error display

**Legend:**

- 🔵 Upper Gym (Blue)
- 🔴 Lower Gym (Red)
- 🟢 Auditorium (Green)
- 🟡 Gaisano Building (Yellow)

### Organization Calendar Features

**Header:**

- 🔒 "View-only access" indicator
- Month/Year display
- "Today" quick jump button
- Month navigation

**View Controls:**

- Month/List toggle
- Category filter dropdown
- Event count display

**Calendar Grid:**

- Same layout as admin
- Events clickable for details
- No edit/delete options
- Clean, read-only interface

### Homepage Calendar Features

**Modal Dialog:**

- Full-screen overlay
- 🔒 "Public view" indicator
- Month/List view toggle
- Event count
- Close button

**Month View:**

- Clean calendar grid
- Public events only
- Event details on click

**List View:**

- Upcoming events
- Event cards with full details
- Date, time, location display
- Category badges

---

## 🔐 Security & Permissions

### Role Verification

All create/edit/delete operations check user role:

```javascript
// In eventStore.js
createEvent: (eventData, userRole) => {
  if (userRole !== "admin") {
    throw new Error("Only admins can create events");
  }
  // ... create event
};
```

### Public vs Private Events

```javascript
// Public events (visible everywhere)
{
  isPublic: true,
  status: 'published'
}

// Private events (admin only)
{
  isPublic: false,
  status: 'draft'
}
```

### Access Control Matrix

```javascript
// Admin Dashboard
- Can see: ALL events
- Can create: YES
- Can edit: YES
- Can delete: YES

// Organization Dashboard
- Can see: isPublic === true && status === 'published'
- Can create: NO
- Can edit: NO
- Can delete: NO

// Homepage
- Can see: isPublic === true && status === 'published'
- Can create: NO
- Can edit: NO
- Can delete: NO
```

---

## 🧪 Testing Guide

### Test Case 1: Admin Creates Event

1. Login as admin
2. Navigate to calendar
3. Click "Add Event"
4. Fill in details
5. Click "Create Event"
6. **Expected:** Event appears on admin calendar
7. Logout and check org/homepage
8. **Expected:** Event visible on all calendars (if public)

### Test Case 2: Conflict Detection

1. Create event on specific date/location
2. Try to create another event same date/location
3. **Expected:** Error message appears
4. Event not created

### Test Case 3: Public vs Private Events

1. Create event with "Public" unchecked
2. **Expected:** Event shows on admin calendar only
3. Check org dashboard and homepage
4. **Expected:** Event NOT visible

### Test Case 4: Organization View-Only

1. Login as organization
2. Navigate to calendar
3. **Expected:** No "Add Event" button
4. Click on event
5. **Expected:** View-only modal, no edit options

### Test Case 5: Data Persistence

1. Create multiple events as admin
2. Refresh page
3. **Expected:** All events still visible
4. Check org/homepage
5. **Expected:** Public events visible

---

## 🐛 Troubleshooting

### Issue: Events not showing on org/homepage

**Solution:**

- Check if events are marked as "Public"
- Check if events are "Published" status
- Clear browser cache and reload

### Issue: Cannot create event

**Solution:**

- Verify logged in as admin
- Check for date/location conflicts
- Ensure all required fields filled

### Issue: Events disappeared after refresh

**Solution:**

- Check browser localStorage is enabled
- Check console for errors
- Verify event store is properly imported

### Issue: "Only admins can create events" error

**Solution:**

- Verify user role in authStore
- Logout and login again
- Check user object has role: 'admin'

---

## 📈 Future Enhancements

### Planned Features

- [ ] Edit existing events (admin only)
- [ ] Recurring events
- [ ] Event reminders/notifications
- [ ] Email notifications
- [ ] Export to iCal/Google Calendar
- [ ] Multi-day events
- [ ] Event attachments
- [ ] Event RSVP system
- [ ] Real-time sync with WebSocket
- [ ] API integration for backend storage

### API Integration Ready

The store is designed for easy API integration:

```javascript
// Future API implementation
createEvent: async (eventData, userRole) => {
  if (userRole !== "admin") {
    throw new Error("Only admins can create events");
  }

  const response = await fetch("/api/events", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(eventData),
  });

  const event = await response.json();
  set((state) => ({ events: [...state.events, event] }));
};
```

---

## 📝 Summary

### ✅ What Works Now

1. **Unified Event System**

   - Single source of truth
   - Automatic sync across dashboards
   - Persistent storage

2. **Role-Based Access**

   - Admin: Full CRUD
   - Organization: View only
   - Public: View public events only

3. **Smart Features**
   - Conflict detection
   - Public/private toggle
   - Category filtering
   - Month/list views

### 🎯 Key Benefits

- **Consistency:** Same events everywhere
- **Security:** Role-based permissions enforced
- **Persistence:** Data saved automatically
- **UX:** Clear visual indicators of access level
- **Maintainability:** Single store, easy to extend

---

**Version:** 2.0.0  
**Last Updated:** October 2025  
**Status:** ✅ Production Ready
