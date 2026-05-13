import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { useEventStore } from "../store/eventStore";
import { useOrganizationStore } from "../store/organizationStore";
import { usePostStore } from "../store/postStore";
import EnhancedCalendar from "../components/organization/EnhancedCalendar";
import AdminEventModal from "../components/admin/AdminEventModal";
import PostModal from "../components/posts/PostModal";
import {
  Home,
  Calendar,
  Users,
  Settings,
  FileText,
  Bell,
  LogOut,
  Menu,
  X,
} from "lucide-react";

export default function AdminDashboard() {
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  // Event store
  const {
    events,
    fetchEvents,
    approveEvent,
    rejectEvent,
    deleteEvent,
    bulkDeleteEvents,
  } = useEventStore();

  const { posts, initializePosts, createPost, updatePost, deletePost } =
    usePostStore();

  const {
    organizations,
    initializeOrganizations,
    approveOrganization,
    rejectOrganization,
  } = useOrganizationStore();

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: Home },
    { id: "calendar", label: "Calendar", icon: Calendar },
    { id: "organizations", label: "Organizations", icon: Users },
    { id: "posts", label: "Posts", icon: FileText },
  ];

  // Initialize stores from API
  useEffect(() => {
    initializePosts();
    fetchEvents();
    initializeOrganizations();
  }, [initializePosts, fetchEvents, initializeOrganizations]);

  const pendingOrganizations = useMemo(
    () => organizations.filter((org) => org.status === "pending"),
    [organizations],
  );

  const pendingEvents = useMemo(
    () => events.filter((event) => event.status === "pending"),
    [events],
  );

  const stats = useMemo(
    () => [
      {
        label: "Total Organizations",
        value: organizations.length.toString(),
        icon: Users,
        color: "blue",
      },
      {
        label: "Total Posts",
        value: posts.length.toString(),
        icon: FileText,
        color: "green",
      },
      {
        label: "Pending Org Approvals",
        value: pendingOrganizations.length.toString(),
        icon: Bell,
        color: "yellow",
      },
      {
        label: "Pending Event Approvals",
        value: pendingEvents.length.toString(),
        icon: Calendar,
        color: "purple",
      },
    ],
    [
      organizations.length,
      posts.length,
      pendingOrganizations.length,
      pendingEvents.length,
    ],
  );

  const recentOrgs = useMemo(
    () =>
      [...organizations]
        .sort(
          (a, b) =>
            new Date(b.createdAt || "").getTime() -
            new Date(a.createdAt || "").getTime(),
        )
        .slice(0, 5),
    [organizations],
  );

  // Event modal state
  const [showEventModal, setShowEventModal] = useState(false);
  const [selectedEventDate, setSelectedEventDate] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);

  // Post modal state
  const [showPostModal, setShowPostModal] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [isSavingPost, setIsSavingPost] = useState(false);

  const handleLogout = useCallback(async () => {
    const confirmed = window.confirm("Are you sure you want to logout?");
    if (!confirmed) return;

    await logout();
    navigate("/login", { replace: true });
  }, [logout, navigate]);

  const getPageTitle = () => {
    switch (activeMenu) {
      case "calendar":
        return "Calendar of Events";
      case "organizations":
        return "Organization Management";
      case "posts":
        return "Post Management";
      default:
        return "Dashboard";
    }
  };

  const getPageSubtitle = () => {
    switch (activeMenu) {
      case "calendar":
        return "View and manage upcoming events and activities.";
      case "organizations":
        return "Review and manage registered organizations.";
      case "posts":
        return "Create and manage announcements and posts.";
      default:
        return "Welcome back! Here's what's happening.";
    }
  };

  const handleCreatePost = useCallback(
    async (postData) => {
      try {
        setIsSavingPost(true);
        await createPost(postData);
        setShowPostModal(false);
        setSelectedPost(null);
      } catch (error) {
        console.error("Error creating post:", error);
      } finally {
        setIsSavingPost(false);
      }
    },
    [createPost],
  );

  const handleUpdatePost = useCallback(
    async (postData) => {
      if (!selectedPost) return;
      try {
        setIsSavingPost(true);
        await updatePost(selectedPost.id, postData);
        setShowPostModal(false);
        setSelectedPost(null);
      } catch (error) {
        console.error("Error updating post:", error);
      } finally {
        setIsSavingPost(false);
      }
    },
    [selectedPost, updatePost],
  );

  const displayName = user?.name?.trim() || "Admin";
  const displayEmail = user?.email || "";
  const avatarLetter =
    displayName.split(/\s+/).filter(Boolean)[0]?.[0]?.toUpperCase() || "A";

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
        fixed top-0 left-0 w-72 max-w-[85vw] h-screen max-h-dvh overflow-y-auto bg-gradient-to-b from-blue-600 to-blue-700 text-white z-50
        transform transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0 lg:static lg:h-auto lg:max-h-none lg:max-w-none
      `}
      >
        {/* Logo & Header */}
        <div className="p-6 border-b border-blue-500">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center flex-shrink-0">
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                  AP
                </div>
              </div>
              <h1 className="text-xl font-bold">Admin Panel</h1>
            </div>
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="lg:hidden p-2 hover:bg-white/0 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveMenu(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all font-medium ${
                  isActive ? "bg-white/20 shadow-lg" : "hover:bg-white/0"
                }`}
              >
                <Icon size={20} className="flex-shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-blue-500">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/0 transition-all font-medium"
          >
            <LogOut size={20} className="flex-shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="bg-white shadow-sm px-4 sm:px-6 lg:px-8 py-4 sticky top-0 z-30">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
              >
                <Menu size={24} className="text-gray-600" />
              </button>
              <div className="min-w-0">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-800 truncate">
                  {getPageTitle()}
                </h2>
                <p className="text-gray-500 text-xs sm:text-sm hidden sm:block">
                  {getPageSubtitle()}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
              <div className="hidden sm:flex items-center gap-3">
                <div className="text-right">
                  <p className="font-semibold text-gray-800 text-sm">
                    {displayName}
                  </p>
                  {displayEmail ? (
                    <p className="text-xs text-gray-500 truncate max-w-[200px]">
                      {displayEmail}
                    </p>
                  ) : null}
                </div>
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                  {avatarLetter}
                </div>
              </div>
              <div className="sm:hidden w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                {avatarLetter}
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {/* DASHBOARD VIEW */}
          {activeMenu === "dashboard" && (
            <>
              {/* Stats Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
                {stats.map((stat, index) => {
                  const Icon = stat.icon;
                  const colorClasses = {
                    blue: "bg-blue-50 text-blue-600",
                    green: "bg-green-50 text-green-600",
                    yellow: "bg-yellow-50 text-yellow-600",
                    purple: "bg-purple-50 text-purple-600",
                  };
                  return (
                    <div
                      key={index}
                      className="bg-white rounded-xl shadow-sm p-5 sm:p-6 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div
                          className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                            colorClasses[stat.color]
                          }`}
                        >
                          <Icon size={24} />
                        </div>
                      </div>
                      <p className="text-gray-500 text-sm mb-1">{stat.label}</p>
                      <p className="text-3xl font-bold text-gray-800">
                        {stat.value}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Content Sections */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                {/* Recent Organizations */}
                <div className="bg-white rounded-xl shadow-sm p-5 sm:p-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">
                    Recent Organizations
                  </h3>
                  <div className="space-y-3">
                    {recentOrgs.map((org, i) => (
                      <div
                        key={i}
                        className="flex items-start sm:items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors"
                      >
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <Users size={20} className="text-blue-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-800 truncate">
                            {org.name}
                          </p>
                          <p className="text-xs text-gray-500 truncate">
                            {org.email}
                          </p>
                        </div>
                        <span className="px-3 py-1 bg-green-100 text-green-700 text-xs rounded-full font-medium whitespace-nowrap">
                          {org.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Posts */}
                <div className="bg-white rounded-xl shadow-sm p-5 sm:p-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">
                    Posts
                  </h3>
                  <div className="space-y-3">
                    {posts.map((post, i) => (
                      <div
                        key={i}
                        className="p-3 hover:bg-gray-50 rounded-lg transition-colors"
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <FileText size={20} className="text-green-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-800 truncate">
                              {post.title}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* CALENDAR VIEW */}
          {activeMenu === "calendar" && (
            <section className="space-y-6">
              {/* Event Moderation Section */}
              <div className="bg-white rounded-xl shadow-sm p-5 sm:p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Calendar size={20} className="text-blue-600" />
                  Pending Event Approvals
                </h3>
                {pendingEvents.length === 0 ? (
                  <p className="text-gray-500 text-sm">
                    No events pending approval.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {pendingEvents.map((event) => (
                      <div
                        key={event.id}
                        className="border border-gray-100 rounded-lg p-4 bg-gray-50/50 flex flex-col"
                      >
                        {(event.image ||
                          event.imageUrl ||
                          event.image_url) && (
                          <div className="mb-3 rounded-lg border border-gray-200 overflow-hidden bg-gray-100">
                            <p className="text-[10px] font-semibold text-gray-600 px-2 py-1 bg-gray-200/80">
                              Submitted cover / proof photo
                            </p>
                            <img
                              src={
                                event.image ||
                                event.imageUrl ||
                                event.image_url
                              }
                              alt=""
                              className="w-full h-36 object-cover"
                              loading="lazy"
                            />
                          </div>
                        )}
                        <div className="flex justify-between items-start mb-2 gap-2">
                          <h4 className="font-bold text-gray-800">
                            {event.title}
                          </h4>
                          <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-[10px] rounded-full font-bold uppercase shrink-0">
                            Pending
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 mb-3 line-clamp-2">
                          {event.description}
                        </p>
                        <div className="flex flex-wrap gap-x-4 gap-y-2 text-[11px] text-gray-500 mb-4">
                          <span className="flex items-center gap-1">
                            <Calendar size={12} /> {event.date}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users size={12} />{" "}
                            {event.organizationName || "Unknown"}
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => approveEvent(event.id)}
                            className="flex-1 py-1.5 bg-green-600 text-white text-xs rounded hover:bg-green-700 transition-colors"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => rejectEvent(event.id)}
                            className="flex-1 py-1.5 bg-red-600 text-white text-xs rounded hover:bg-red-700 transition-colors"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <EnhancedCalendar
                events={events}
                onEventClick={(e) => {
                  setSelectedEvent(e);
                  setShowEventModal(true);
                }}
                onCreateEvent={(date) => {
                  setSelectedEventDate(date);
                  setSelectedEvent(null);
                  setShowEventModal(true);
                }}
                canCreateEvent={true}
                canManageEvents={true}
                onEditEvent={(e) => {
                  setSelectedEvent(e);
                  setShowEventModal(true);
                }}
                onDeleteEvent={(id) => deleteEvent(id, "admin")}
                onBulkDeleteEvents={(ids) => bulkDeleteEvents(ids, "admin")}
                onApproveEvent={(id) => approveEvent(id)}
                onRejectEvent={(id) => rejectEvent(id)}
              />
            </section>
          )}

          {/* ORGANIZATIONS VIEW */}
          {activeMenu === "organizations" && (
            <section className="space-y-4">
              <div className="bg-white rounded-xl shadow-sm p-5 sm:p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">
                  Organizations
                </h3>
                <div className="space-y-3">
                  {organizations.map((org) => (
                    <div
                      key={org.id}
                      className="flex items-start sm:items-center gap-3 p-3 hover:bg-gray-50 rounded-lg transition-colors"
                    >
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <Users size={20} className="text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-800 truncate">
                          {org.name}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                          {org.email}
                        </p>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                        <span
                          className={`px-3 py-1 text-xs rounded-full font-medium whitespace-nowrap ${
                            org.status === "approved"
                              ? "bg-green-100 text-green-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {org.status}
                        </span>
                        {org.documentUrl && (
                          <a
                            href={org.documentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1 text-xs bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors inline-block"
                          >
                            View Proof
                          </a>
                        )}
                        {org.status === "pending" && (
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => approveOrganization(org.id)}
                              className="px-3 py-1 text-xs bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => rejectOrganization(org.id)}
                              className="px-3 py-1 text-xs bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* POSTS VIEW */}
          {activeMenu === "posts" && (
            <section className="space-y-4">
              <div className="bg-white rounded-xl shadow-sm p-5 sm:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-800">
                    Posts Overview
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPost(null);
                      setShowPostModal(true);
                    }}
                    className="w-full sm:w-auto px-4 py-2.5 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors min-h-[44px] shrink-0"
                  >
                    New Post
                  </button>
                </div>
                <div className="space-y-3">
                  {posts.map((post) => (
                    <div
                      key={post.id}
                      className="p-3 hover:bg-gray-50 rounded-lg transition-colors border border-gray-100"
                    >
                      <div className="flex items-start gap-3 mb-2">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <FileText size={20} className="text-green-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-800 truncate">
                            {post.title}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            By {post.author} • {post.date}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPost(post);
                              setShowPostModal(true);
                            }}
                            className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (
                                window.confirm(
                                  "Are you sure you want to delete this post?",
                                )
                              ) {
                                deletePost(post.id);
                              }
                            }}
                            className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* SETTINGS VIEW */}
          {activeMenu === "settings" && (
            <section className="max-w-3xl mx-auto">
              <div className="bg-white rounded-xl shadow-sm p-6 sm:p-8 space-y-4">
                <h3 className="text-lg font-semibold text-gray-800">
                  Admin Settings
                </h3>
                <p className="text-sm text-gray-600">
                  Configure your admin preferences here. You can later replace
                  this placeholder with your actual settings form.
                </p>
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Event Modal for creating/updating events */}
      <AdminEventModal
        isOpen={showEventModal}
        onClose={() => {
          setShowEventModal(false);
          setSelectedEventDate(null);
          setSelectedEvent(null);
        }}
        selectedDate={selectedEventDate}
        event={selectedEvent}
        onSaved={() => fetchEvents()}
      />

      {/* Post Modal */}
      <PostModal
        isOpen={showPostModal}
        onClose={() => {
          setShowPostModal(false);
          setSelectedPost(null);
        }}
        onSubmit={selectedPost ? handleUpdatePost : handleCreatePost}
        post={selectedPost}
        userRole="admin"
        organizations={organizations.filter((o) => o.status === "approved")}
        isLoading={isSavingPost}
      />
    </div>
  );
}
