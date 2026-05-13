# Component Architecture Map

## 📐 Visual Component Structure

```
┌─────────────────────────────────────────────────────────┐
│                      HOMEPAGE                           │
│ (src/pages/HomePage.jsx)                               │
│                                                         │
│  ┌───────────────────────────────────────────────────┐ │
│  │              NAVBAR (Sticky)                      │ │
│  │  [Logo] [Menu Items ▼] [Search 🔍] [Portal Login]│ │
│  │  (src/components/public/Navbar.jsx)              │ │
│  └───────────────────────────────────────────────────┘ │
│                                                         │
│  ┌───────────────────────────────────────────────────┐ │
│  │              HERO SECTION                         │ │
│  │                                                   │ │
│  │     Welcome to Excellence Academy                │ │
│  │     Inspiring Excellence, Shaping Futures        │ │
│  │                                                   │ │
│  │  [Apply Now]  [Take a Virtual Tour]              │ │
│  │                                                   │ │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌────────┐ │ │
│  │  │ 5,000+  │ │  200+   │ │   85%   │ │  50+   │ │ │
│  │  │Students │ │ Faculty │ │Acceptance│ │Programs│ │ │
│  │  └─────────┘ └─────────┘ └─────────┘ └────────┘ │ │
│  │  (src/components/public/Hero.jsx)                │ │
│  └───────────────────────────────────────────────────┘ │
│                                                         │
│  ┌───────────────────────────────────────────────────┐ │
│  │         FEATURED POSTS (Overlap)                  │ │
│  │                                                   │ │
│  │  ┌─────────────┐ ┌─────────────┐ ┌────────────┐ │ │
│  │  │   [Image]   │ │   [Image]   │ │  [Image]   │ │ │
│  │  │             │ │             │ │            │ │ │
│  │  │ [Event]     │ │ [News]      │ │[Announce]  │ │ │
│  │  │ Post Title  │ │ Post Title  │ │Post Title  │ │ │
│  │  │ 📅 Date     │ │ 📅 Date     │ │📅 Date     │ │ │
│  │  │ 📍 Location │ │             │ │            │ │ │
│  │  └─────────────┘ └─────────────┘ └────────────┘ │ │
│  │  (src/components/public/FeaturedPosts.jsx)       │ │
│  └───────────────────────────────────────────────────┘ │
│                                                         │
│  ┌───────────────────────────────────────────────────┐ │
│  │              MAIN CONTENT                         │ │
│  │                                                   │ │
│  │  Filter Tabs:                                    │ │
│  │  [All Posts] [Events] [News] [Announcements]    │ │
│  │  Showing 6 of 12 posts                           │ │
│  │                                                   │ │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐         │ │
│  │  │ [Image]  │ │ [Image]  │ │ [Image]  │         │ │
│  │  │ [Badge]  │ │ [Badge]  │ │ [Badge]  │         │ │
│  │  │ Title    │ │ Title    │ │ Title    │         │ │
│  │  │ Desc...  │ │ Desc...  │ │ Desc...  │         │ │
│  │  │ 👤 Author│ │ 👤 Author│ │ 👤 Author│         │ │
│  │  │ 📅 Date  │ │ 📅 Date  │ │ 📅 Date  │         │ │
│  │  │ Read More│ │ Read More│ │ Read More│         │ │
│  │  └──────────┘ └──────────┘ └──────────┘         │ │
│  │                                                   │ │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐         │ │
│  │  │   ...    │ │   ...    │ │   ...    │         │ │
│  │  └──────────┘ └──────────┘ └──────────┘         │ │
│  │                                                   │ │
│  │            [Load More Posts]                     │ │
│  │  (src/components/public/MainContent.jsx)        │ │
│  └───────────────────────────────────────────────────┘ │
│                                                         │
│  ┌───────────────────────────────────────────────────┐ │
│  │                   FOOTER                          │ │
│  │                                                   │ │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────┐│ │
│  │  │  About   │ │  Quick   │ │Resources │ │Contact││ │
│  │  │  [Logo]  │ │  Links   │ │          │ │Info   ││ │
│  │  │  Info    │ │  • Link  │ │  • Portal│ │📍Addr ││ │
│  │  │          │ │  • Link  │ │  • Link  │ │📞Phone││ │
│  │  │ [Social] │ │  • Link  │ │  • Link  │ │📧Email││ │
│  │  │ f t i in │ │          │ │          │ │[News] ││ │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────┘│ │
│  │                                                   │ │
│  │  © 2025 Excellence Academy | Privacy | Terms    │ │
│  │  (src/components/public/Footer.jsx)             │ │
│  └───────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

## 🎯 Component Responsibilities

### 1. HomePage.jsx

**Role:** Container/Orchestrator

- Manages global search state
- Passes props to child components
- Handles search callback from Navbar

**Props Flow:**

```javascript
<Navbar onSearch={handleSearch} />
<FeaturedPosts posts={HOMEPAGE_POSTS} />
<MainContent posts={HOMEPAGE_POSTS} searchQuery={searchQuery} />
```

### 2. Navbar.jsx

**Role:** Navigation & Search

- Sticky positioning with scroll detection
- Multi-level menu with dropdowns
- Search input with real-time filtering
- Mobile hamburger menu
- Portal login CTA

**State:**

- `isScrolled` - navbar style changes
- `isMobileMenuOpen` - mobile menu visibility
- `activeDropdown` - which dropdown is open
- `searchQuery` - search input value

**Events:**

- `onSearch(query)` - emits search to parent

### 3. Hero.jsx

**Role:** Welcome & Statistics

- Hero message and mission
- Key statistics display
- CTA buttons
- Gradient background with pattern
- Wave SVG transition

**Data:**

```javascript
statistics = [
  { icon: Users, label: "Students", value: "5,000+" },
  // ... more stats
];
```

### 4. FeaturedPosts.jsx

**Role:** Highlight Important Content

- Shows first 3 featured posts
- Large image cards with overlay
- Category badges
- Date and location info
- Hover effects

**Props:**

- `posts` - all posts array

**Filters:**

```javascript
featuredPosts = posts.filter((post) => post.featured).slice(0, 3);
```

### 5. MainContent.jsx

**Role:** Content Grid & Filtering

- Category filter tabs
- Search integration
- Post cards grid
- Progressive loading
- Empty states

**Props:**

- `posts` - all posts array
- `searchQuery` - from HomePage

**State:**

- `activeFilter` - selected category (all/event/news/announcement)
- `displayCount` - number of posts to show

**Filtering Logic:**

```javascript
1. Filter by category (if not "all")
2. Filter by search query (title, description, author, location)
3. Slice for pagination (0 to displayCount)
```

### 6. Footer.jsx

**Role:** Information & Links

- Four-column layout
- About section with social links
- Quick links navigation
- Resources links
- Contact information
- Newsletter signup
- Copyright and legal links

## 📊 Data Flow Diagram

```
┌─────────────┐
│ HOMEPAGE    │
│             │
│ searchQuery ◄──────┐
└─────────────┘      │
       │             │
       │ props       │
       ▼             │
┌─────────────┐      │
│   NAVBAR    │      │
│             │      │
│ onSearch() ─┼──────┘
└─────────────┘

┌─────────────┐      ┌──────────────┐
│  HOMEPAGE   │      │  CONSTANTS   │
│             │◄─────┤ HOMEPAGE_    │
│             │      │ POSTS[]      │
└─────────────┘      └──────────────┘
       │
       │ posts prop
       ▼
┌─────────────────┐
│ FEATURED POSTS  │
│                 │
│ .filter(        │
│   featured)     │
│ .slice(0,3)     │
└─────────────────┘

┌─────────────┐      ┌──────────────┐
│  HOMEPAGE   │      │  CONSTANTS   │
│             │◄─────┤ HOMEPAGE_    │
│ searchQuery │      │ POSTS[]      │
└─────────────┘      └──────────────┘
       │
       │ posts + searchQuery
       ▼
┌─────────────────┐
│  MAIN CONTENT   │
│                 │
│ .filter(        │
│   category)     │
│ .filter(        │
│   search)       │
│ .slice(0,       │
│   displayCount) │
└─────────────────┘
```

## 🔄 State Management Flow

### Search Flow

```
1. User types in Navbar search input
   └─> Updates local searchQuery state

2. Navbar calls onSearch(query)
   └─> HomePage receives and updates searchQuery state

3. HomePage passes searchQuery to MainContent
   └─> MainContent filters posts based on query

4. Filtered results displayed
   └─> Post count updated
```

### Filter Flow

```
1. User clicks filter tab (e.g., "Events")
   └─> MainContent updates activeFilter state

2. useMemo recomputes filteredPosts
   └─> Filters posts by category

3. If searchQuery exists, also filters by search
   └─> Combined filtering

4. Display count resets to 6
   └─> Grid re-renders with filtered posts
```

### Load More Flow

```
1. Initial render: displayCount = 6
   └─> Shows first 6 filtered posts

2. User scrolls and clicks "Load More"
   └─> displayCount increases by 3

3. Component re-renders
   └─> Shows 3 more posts

4. Button hides when displayCount >= filteredPosts.length
```

### Mobile Menu Flow

```
1. Screen width < 1024px
   └─> Hamburger icon visible

2. User clicks hamburger
   └─> isMobileMenuOpen = true

3. Menu slides down with animation
   └─> Click handlers active

4. User clicks link
   └─> Navigation occurs
   └─> isMobileMenuOpen = false (menu closes)
```

## 🎨 Styling Architecture

### Color System

```javascript
Primary: blue - 600, blue - 700, blue - 500;
Event: blue - 100 / 800;
News: green - 100 / 800;
Announcement: yellow - 100 / 800;
Dark: gray - 900;
Light: gray - 50;
```

### Responsive Breakpoints

```javascript
sm: 640px   // Mobile to tablet
md: 768px   // Tablet
lg: 1024px  // Desktop
xl: 1280px  // Large desktop
```

### Grid Patterns

```javascript
Hero Stats:     grid-cols-2 md:grid-cols-4
Featured Posts: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
Main Content:   grid-cols-1 md:grid-cols-2 lg:grid-cols-3
Footer:         grid-cols-1 md:grid-cols-2 lg:grid-cols-4
```

## 🔌 Integration Points

### API Endpoints (Future)

```javascript
// Replace mock data with:
GET  /api/posts              → All posts
GET  /api/posts/featured     → Featured posts
GET  /api/posts?category=X   → Filtered posts
GET  /api/search?q=X         → Search posts
POST /api/newsletter         → Subscribe
```

### Component Props Interface

```typescript
// Navbar
interface NavbarProps {
  onSearch: (query: string) => void;
}

// FeaturedPosts
interface FeaturedPostsProps {
  posts: Post[];
}

// MainContent
interface MainContentProps {
  posts: Post[];
  searchQuery: string;
}

// Post Interface
interface Post {
  id: number;
  title: string;
  description: string;
  category: "Event" | "News" | "Announcement";
  author: string;
  date: string;
  time?: string;
  location?: string;
  image: string;
  featured: boolean;
}
```

## 📁 File Dependencies

```
HomePage.jsx
├── imports Navbar from ./components/public/Navbar
├── imports Hero from ./components/public/Hero
├── imports FeaturedPosts from ./components/public/FeaturedPosts
├── imports MainContent from ./components/public/MainContent
├── imports Footer from ./components/public/Footer
└── imports HOMEPAGE_POSTS from ./constants

Navbar.jsx
├── imports useState, useEffect from react
├── imports Link from react-router-dom
├── imports icons from lucide-react
└── imports cecLogo from ./assets/ceclogo.jpg

Hero.jsx
├── imports icons from lucide-react
└── uses inline statistics data

FeaturedPosts.jsx
├── imports icons from lucide-react
└── receives posts as props

MainContent.jsx
├── imports useState, useMemo from react
├── imports icons from lucide-react
└── receives posts and searchQuery as props

Footer.jsx
├── imports Link from react-router-dom
├── imports icons from lucide-react
└── imports cecLogo from ./assets/ceclogo.jpg
```

## 🚀 Performance Optimizations

### Implemented

- ✅ React.lazy() for code splitting
- ✅ useMemo for expensive filtering operations
- ✅ Image lazy loading (browser native)
- ✅ Conditional rendering for mobile/desktop
- ✅ Event delegation where applicable

### Potential Additions

- [ ] Virtual scrolling for long lists
- [ ] Image optimization (WebP, srcset)
- [ ] Debounced search input
- [ ] Intersection Observer for animations
- [ ] Service Worker for offline support

## 🧪 Testing Strategy

### Unit Tests (Recommended)

```javascript
// Navbar.test.jsx
- Search input updates query
- Mobile menu toggles
- Dropdown shows on hover

// MainContent.test.jsx
- Filters posts by category
- Filters posts by search
- Load more increases display count
- Empty state shows when no posts

// FeaturedPosts.test.jsx
- Shows max 3 featured posts
- Doesn't render if no featured posts
```

### Integration Tests

```javascript
// HomePage.test.jsx
- Search propagates from Navbar to MainContent
- Filter and search work together
- All sections render correctly
```

## 📋 Maintenance Checklist

### Regular Updates

- [ ] Update post content in constants/index.js
- [ ] Review and update navigation menu items
- [ ] Check and update social media links
- [ ] Verify all external links work
- [ ] Update copyright year (automated)

### Before Deployment

- [ ] Run `npm run lint`
- [ ] Run `npm run build`
- [ ] Test on multiple devices
- [ ] Verify all images load
- [ ] Check accessibility (ARIA labels)
- [ ] Test with slow network (throttling)

---

This component map provides a complete overview of the homepage architecture. Use it as a reference when making changes or understanding the codebase structure.
