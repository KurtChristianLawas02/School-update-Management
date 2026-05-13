# Quick Start Guide - Excellence Academy Homepage

## 🎯 Getting Started in 5 Minutes

### Step 1: Install & Run

```bash
npm install
npm run dev
```

The app will open at `http://localhost:5173`

### Step 2: Explore the Homepage

#### Public Homepage (/)

- **Hero Section**: See welcome message and key statistics
- **Featured Posts**: Top 3 featured announcements/events
- **Main Content**: Browse all posts with filtering
- **Search**: Type in the navbar to search content
- **Filters**: Click "Events", "News", or "Announcements" to filter

#### Navigation

- Click any menu item to navigate (links are demo)
- Hover over dropdown menus (desktop)
- Click hamburger menu (mobile)
- Click "Portal Login" to access the system

### Step 3: Test Features

#### Search Functionality

1. Type in the search bar (navbar)
2. Content filters in real-time
3. Works with filter tabs

#### Category Filtering

1. Click "Events" tab → See only events
2. Click "News" tab → See only news
3. Click "Announcements" tab → See only announcements
4. Click "All Posts" tab → See everything

#### Load More

1. Scroll to bottom of posts
2. Click "Load More Posts" button
3. Additional posts appear (3 at a time)

#### Responsive Design

1. Resize browser window
2. Mobile: Hamburger menu appears
3. Tablet: 2-column grid
4. Desktop: 3-column grid

### Step 4: Access Admin/Org Dashboards

#### Admin Login

```
Email: admin@gmail.com
Password: admin123
```

Access: `http://localhost:5173/login`

#### Organization Login

```
Email: org@gmail.com
Password: org123
```

Access: `http://localhost:5173/login`

## 🎨 Customization Quick Tips

### Change School Name

**File:** `src/components/public/Navbar.jsx` and `Footer.jsx`

```javascript
// Line ~88 in Navbar.jsx
<div className="font-bold text-xl text-gray-900">
  Your School Name // Change this
</div>
```

### Add New Posts

**File:** `src/constants/index.js`

```javascript
export const HOMEPAGE_POSTS = [
  // Add new post here
  {
    id: 13,
    title: "Your New Post",
    description: "Description here...",
    category: "Event", // or "News" or "Announcement"
    author: "Author Name",
    date: "2025-10-25",
    time: "2:00 PM",
    location: "Location",
    image: "https://your-image-url.jpg",
    featured: false, // true for featured section
  },
  // ... existing posts
];
```

### Change Colors

All components use Tailwind CSS. Find and replace:

- `blue-600` → your primary color
- `blue-700` → your primary dark
- `blue-500` → your primary light

### Update Statistics

**File:** `src/components/public/Hero.jsx`

```javascript
const statistics = [
  { icon: Users, label: "Students", value: "5,000+" }, // Change these
  { icon: GraduationCap, label: "Faculty Members", value: "200+" },
  { icon: Award, label: "Acceptance Rate", value: "85%" },
  { icon: BookOpen, label: "Programs", value: "50+" },
];
```

## 📱 Testing Checklist

Use this checklist to verify everything works:

### Desktop (> 1024px)

- [ ] Navbar stays sticky on scroll
- [ ] Dropdown menus appear on hover
- [ ] Search filters content in real-time
- [ ] Featured posts show (3 cards)
- [ ] Main content shows 3 columns
- [ ] Load more button works
- [ ] Footer shows 4 columns
- [ ] All hover effects work

### Tablet (640px - 1024px)

- [ ] Navigation compresses appropriately
- [ ] Featured posts show 2 columns
- [ ] Main content shows 2 columns
- [ ] Footer shows 2 columns
- [ ] Touch interactions work

### Mobile (< 640px)

- [ ] Hamburger menu appears
- [ ] Mobile menu opens/closes
- [ ] Search bar full width
- [ ] Featured posts show 1 column
- [ ] Main content shows 1 column
- [ ] Footer stacks to 1 column
- [ ] All buttons are touch-friendly

## 🚀 Common Tasks

### Task 1: Make a Post Featured

```javascript
// In src/constants/index.js
{
  // ... other fields
  featured: true; // Add or change this
}
```

### Task 2: Change Hero Message

```javascript
// In src/components/public/Hero.jsx
<h1>Your New Headline</h1>
<p>Your new mission statement</p>
```

### Task 3: Add Menu Item

```javascript
// In src/components/public/Navbar.jsx
const menuItems = [
  // ... existing items
  { name: "New Page", path: "/new-page" },
];
```

### Task 4: Update Social Links

```javascript
// In src/components/public/Footer.jsx
const socialMedia = [
  {
    name: "Facebook",
    icon: Facebook,
    url: "https://facebook.com/yourpage", // Change URL
    color: "hover:bg-blue-600",
  },
  // ... other socials
];
```

### Task 5: Build for Production

```bash
npm run build
# Output will be in dist/ folder
```

## 🎬 Feature Walkthroughs

### Search Feature

1. User types "science" in navbar search
2. MainContent component receives searchQuery
3. Posts filtered by title, description, author, location
4. Results update instantly
5. Post count updates: "Showing X of Y posts for 'science'"

### Filter Feature

1. User clicks "Events" tab
2. activeFilter state changes to "event"
3. Posts filtered to show only events
4. Active tab highlighted in blue
5. Combines with search if active

### Load More Feature

1. Initial display: 6 posts
2. User scrolls down
3. Clicks "Load More Posts" button
4. Display count increases by 3
5. Button hides when all posts shown

### Mobile Menu

1. Screen < 1024px
2. Hamburger icon appears
3. User clicks hamburger
4. Menu slides down with animation
5. User clicks menu item
6. Menu closes automatically

## 🐛 Troubleshooting

### Issue: Search not working

**Solution:** Check that onSearch prop is passed from Navbar → HomePage → MainContent

### Issue: Featured posts not showing

**Solution:** Ensure posts have `featured: true` in constants/index.js

### Issue: Images not loading

**Solution:** Check image URLs are valid or use local images in assets/

### Issue: Menu dropdowns not working

**Solution:** Check hover states on desktop, click states on mobile

### Issue: Styles not applying

**Solution:** Ensure Tailwind CSS is properly configured and imported in main.jsx

## 📊 File Overview

**Key Files to Know:**

```
src/
├── pages/HomePage.jsx           # Main page component
├── components/public/
│   ├── Navbar.jsx              # Top navigation
│   ├── Hero.jsx                # Hero section
│   ├── FeaturedPosts.jsx       # Featured cards
│   ├── MainContent.jsx         # Posts grid
│   └── Footer.jsx              # Footer
├── constants/index.js          # Data source (HOMEPAGE_POSTS)
└── App.jsx                     # Routing config
```

## 🎓 Learning Resources

### Understanding the Code

1. **State Management**: See how search/filter states work in MainContent.jsx
2. **Responsive Design**: Study grid classes in components
3. **Animations**: Check hover and transition classes
4. **Routing**: Review App.jsx for route setup

### Next Steps

1. Replace mock data with real API
2. Add post detail pages
3. Implement newsletter subscription
4. Add more interactive features

## ✅ Success Checklist

You've successfully set up the homepage when:

- ✅ Dev server runs without errors
- ✅ Homepage loads at /
- ✅ Search filters content
- ✅ Filters work (Events, News, Announcements)
- ✅ Load more button shows more posts
- ✅ Mobile menu works
- ✅ All links are clickable
- ✅ No console errors
- ✅ Responsive on all devices
- ✅ Build succeeds (`npm run build`)

## 🎉 You're Ready!

The homepage is fully functional and ready for customization. Start by:

1. Updating the school name and branding
2. Adding your own posts and content
3. Customizing colors to match your brand
4. Connecting to your backend API

For detailed feature documentation, see [HOMEPAGE_FEATURES.md](./HOMEPAGE_FEATURES.md)

Happy coding! 🚀
