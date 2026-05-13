# Excellence Academy - School Management System

A comprehensive school management system with a modern, responsive public-facing homepage and powerful admin/organization dashboards.

## 🚀 Features

### Public Homepage

- **Modern Landing Page**: Professional homepage with hero section, featured posts, and news/events
- **Smart Navigation**: Multi-level menu with dropdown support and mobile-responsive hamburger menu
- **Real-time Search**: Integrated search functionality that filters content instantly
- **Dynamic Content**: Events, news, and announcements with category filtering
- **Responsive Design**: Fully responsive across all devices (mobile, tablet, desktop)
- **SEO Optimized**: Clean URLs and semantic HTML structure

### Admin Dashboard

- **Organization Management**: Approve/manage school organizations
- **Analytics Dashboard**: View key metrics and statistics
- **Calendar Integration**: Manage events and activities
- **User Management**: Handle admin and organization accounts

### Organization Dashboard

- **Post Management**: Create, edit, and publish content
- **Event Calendar**: Schedule and manage events
- **Media Upload**: Support for images and documents
- **Real-time Updates**: Live post status and engagement metrics

## 📦 Tech Stack

- **Frontend Framework**: React 19.1.1
- **Routing**: React Router DOM 7.9.3
- **Styling**: Tailwind CSS 4.1.14
- **Icons**: Lucide React
- **State Management**: Zustand 5.0.8
- **Build Tool**: Vite 7.1.7
- **Code Quality**: ESLint

## 🛠️ Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd capstone1.1
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start development server**

   ```bash
   npm run dev
   ```

4. **Build for production**

   ```bash
   npm run build
   ```

5. **Preview production build**
   ```bash
   npm run preview
   ```

## 🔐 Authentication

### Demo Credentials

**Admin Account:**

- Email: `admin@gmail.com`
- Password: `admin123`

**Organization Account:**

- Email: `org@gmail.com`
- Password: `org123`

## 📂 Project Structure

```
capstone1.1/
├── src/
│   ├── components/
│   │   ├── admin/           # Admin dashboard components
│   │   ├── organization/    # Organization dashboard components
│   │   ├── public/          # Public homepage components
│   │   │   ├── Navbar.jsx
│   │   │   ├── Hero.jsx
│   │   │   ├── FeaturedPosts.jsx
│   │   │   ├── MainContent.jsx
│   │   │   └── Footer.jsx
│   │   ├── layout/          # Shared layout components
│   │   └── ...              # Shared components
│   ├── pages/
│   │   ├── HomePage.jsx     # Public landing page
│   │   ├── SignInPage.jsx
│   │   ├── AdminDashboard.jsx
│   │   └── OrganizationDashboard.jsx
│   ├── store/               # State management
│   ├── constants/           # Mock data and constants
│   ├── utils/               # Utility functions
│   └── assets/              # Images and static files
├── dist/                    # Production build
└── public/                  # Public assets
```

## 🎨 Key Features Documentation

### Homepage Features

For detailed documentation on all homepage features, see [HOMEPAGE_FEATURES.md](./HOMEPAGE_FEATURES.md)

**Highlights:**

- Sticky navigation with scroll effects
- Hero section with statistics
- Featured posts carousel
- Category-based filtering (Events, News, Announcements)
- Progressive loading (Load More)
- Real-time search integration
- Professional footer with social links

### Routing Structure

```javascript
/                    → Public Homepage
/home               → Public Homepage (alias)
/login              → Sign In Page
/admin              → Admin Dashboard (protected)
/organization       → Organization Dashboard (protected)
/unauthorized       → 403 Error Page
/*                  → 404 Error Page
```

## 🎯 Usage

### For Visitors (Public)

1. Visit the homepage at `/`
2. Browse events, news, and announcements
3. Use search to find specific content
4. Filter by category (All, Events, News, Announcements)
5. Click "Portal Login" to access the system

### For Admin Users

1. Login with admin credentials
2. Access admin dashboard
3. Manage organizations and view analytics
4. Monitor system activity

### For Organization Users

1. Login with organization credentials
2. Access organization dashboard
3. Create and manage posts
4. Schedule events and announcements
5. Track engagement metrics

## 🔧 Development

### Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

### Code Quality

The project uses ESLint for code quality. Run linting with:

```bash
npm run lint
```

All code is linted and follows React best practices.

## 🎨 Customization

### Branding

1. Replace logo in `src/assets/`
2. Update school name in `Navbar.jsx` and `Footer.jsx`
3. Modify color scheme in component files (Tailwind classes)

### Content

1. Update `src/constants/index.js` for homepage posts
2. Add new menu items in `Navbar.jsx`
3. Modify hero statistics in `Hero.jsx`

### Styling

All styling uses Tailwind CSS. Modify classes directly in components or update `src/index.css` for global styles.

## 📱 Responsive Design

The application is fully responsive with breakpoints:

- **Mobile**: < 640px
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

All components adapt seamlessly to different screen sizes.

## 🚢 Deployment

### Build Steps

1. Run `npm run build`
2. Deploy the `dist/` folder to your hosting service
3. Configure routing for SPA (Single Page Application)

### Recommended Hosting

- Vercel
- Netlify
- GitHub Pages
- AWS S3 + CloudFront

## 🐛 Troubleshooting

### Common Issues

**Build fails:**

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Linting errors:**

```bash
# Run linter to see errors
npm run lint
```

**Port already in use:**

```bash
# Vite will automatically use next available port
# Or specify port: vite --port 3000
```

## 📄 License

This project is created for educational purposes.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📞 Support

For issues and questions:

- Check [HOMEPAGE_FEATURES.md](./HOMEPAGE_FEATURES.md) for feature documentation
- Review the code comments
- Check the console for error messages

## 🙏 Acknowledgments

- React Team for the amazing framework
- Tailwind CSS for the utility-first CSS
- Lucide for beautiful icons
- Vite for blazing fast build tool

---

**Version:** 1.0.0  
**Last Updated:** October 2025  
**Status:** Production Ready ✅
