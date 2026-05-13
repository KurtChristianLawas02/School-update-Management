import React, {
  useState,
  useCallback,
  useMemo,
  useRef,
  useEffect,
} from "react";
import { useAuthStore } from "../store/authStore";
import { usePostStore } from "../store/postStore";
import { useEventStore } from "../store/eventStore";
import {
  Plus,
  Search,
  FileText,
  Edit,
  Calendar as CalendarIcon,
  CalendarDays,
} from "lucide-react";
import PostCard from "../components/organization/PostCard";
import PostModal from "../components/posts/PostModal";
import DashboardLayout from "../components/layouts/DashboardLayout";
import { postsAPI } from "../utils/api";
import EnhancedCalendar from "../components/organization/EnhancedCalendar";
import EventFormModal from "../components/events/EventFormModal";
import LoadingSpinner from "../components/LoadingSpinner";

const OrganizationDashboard = () => {
  const { user, logout, updateProfile } = useAuthStore();
  const {
    posts,
    createPost: createPostInStore,
    updatePost: updatePostInStore,
    deletePost: deletePostFromStore,
    bulkDeletePosts,
    initializePosts,
  } = usePostStore();
  const { events, fetchEvents } = useEventStore();
  const [selectedPosts, setSelectedPosts] = useState([]);

  // Initialize posts and events from API
  useEffect(() => {
    initializePosts();
    fetchEvents();
  }, [initializePosts, fetchEvents]);

  const [showPostModal, setShowPostModal] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeMenu, setActiveMenu] = useState("posts");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarUploadError, setAvatarUploadError] = useState(null);
  const scrollContainerRef = useRef(null);

  const handleAvatarFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setAvatarUploadError("Please choose an image file.");
      return;
    }
    setAvatarUploadError(null);
    setAvatarUploading(true);
    try {
      const res = await postsAPI.uploadImage(file);
      const url = res?.data?.url;
      if (!url) {
        throw new Error("Upload did not return an image URL.");
      }
      await updateProfile({ avatarUrl: url });
    } catch (err) {
      setAvatarUploadError(
        err?.message || "Could not update profile photo. Try again.",
      );
    } finally {
      setAvatarUploading(false);
    }
  };

  // Filter posts
  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const title = post.title || "";
      const content = post.content || "";
      const search = searchTerm || "";

      const matchesSearch =
        title.toLowerCase().includes(search.toLowerCase()) ||
        content.toLowerCase().includes(search.toLowerCase());

      // ✅ Sidebar-based filtering
      let matchesView = true;

      if (activeMenu === "drafts") {
        matchesView = post.status === "draft";
      } else if (activeMenu === "scheduled") {
        matchesView = post.status === "scheduled";
      } else if (activeMenu === "posts") {
        matchesView = true; // show all posts
      }

      return matchesSearch && matchesView;
    });
  }, [posts, searchTerm, activeMenu]);

  // Post Selection
  const togglePostSelection = useCallback((id) => {
    setSelectedPosts((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  }, []);

  // Create/Edit Post
  const handleCreatePost = useCallback(
    async (postData) => {
      setIsLoading(true);
      try {
        if (selectedPost) {
          await updatePostInStore(selectedPost.id, postData);
        } else {
          await createPostInStore(postData);
        }
        setShowPostModal(false);
        setSelectedPost(null);
      } catch (error) {
        console.error("Error saving post:", error);
      } finally {
        setIsLoading(false);
      }
    },
    [selectedPost, createPostInStore, updatePostInStore],
  );

  // Delete Post
  const initiateDelete = useCallback((postId) => {
    setDeleteTarget(postId);
    setShowDeleteConfirm(true);
  }, []);

  const confirmDelete = useCallback(() => {
    if (deleteTarget) {
      deletePostFromStore(deleteTarget);
    }
    setShowDeleteConfirm(false);
    setDeleteTarget(null);
  }, [deleteTarget, deletePostFromStore]);

  const handleBulkDeletePosts = useCallback(() => {
    if (window.confirm(`Delete ${selectedPosts.length} selected posts?`)) {
      bulkDeletePosts(selectedPosts);
      setSelectedPosts([]);
    }
  }, [selectedPosts, bulkDeletePosts]);

  const handleEditPost = useCallback((post) => {
    setSelectedPost(post);
    setShowPostModal(true);
  }, []);

  const handleEventClick = useCallback((event) => {
    setSelectedEvent(event);
    setShowEventModal(true);
  }, []);

  const handleCalendarEventCreate = useCallback((date) => {
    setSelectedDate(date);
    setSelectedEvent(null);
    setShowEventModal(true);
  }, []);

  // Logout
  const handleLogout = useCallback(() => {
    if (window.confirm("Are you sure you want to logout?")) {
      logout();
    }
  }, [logout]);

  // Simulate infinite scroll
  useEffect(() => {
    const handleScroll = () => {
      const container = scrollContainerRef.current;
      if (!container) return;

      const scrollHeight = container.scrollHeight;
      const scrollTop = container.scrollTop;
      const clientHeight = container.clientHeight;

      if (scrollHeight - scrollTop <= clientHeight + 100) {
        // Load more posts if needed
      }
    };

    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener("scroll", handleScroll);
      return () => container.removeEventListener("scroll", handleScroll);
    }
  }, []);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const menuItems = [
    { id: "posts", label: "Posts", icon: FileText },
    { id: "drafts", label: "Drafts", icon: Edit },
    { id: "scheduled", label: "Scheduled", icon: CalendarIcon },
    { id: "events", label: "Events", icon: CalendarDays },
  ];

  return (
    <DashboardLayout
      user={user}
      menuItems={menuItems}
      activeMenu={activeMenu}
      setActiveMenu={setActiveMenu}
      onLogout={handleLogout}
      title={activeMenu}
      subtitle="Manage your organization content"
      avatarUploadEnabled
      avatarUploading={avatarUploading}
      onAvatarFileChange={handleAvatarFileChange}
      avatarUploadError={avatarUploadError}
    >
      {/* ✅ ONLY PAGE CONTENT HERE */}
      <div className="max-w-6xl mx-auto py-4 sm:py-6 px-3 sm:px-4 min-w-0">
        {/* Content Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between mb-4 sm:mb-6 min-w-0">
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-bold capitalize">
              {activeMenu === "events" ? "Events Calendar" : "Your Posts"}
            </h2>
            <p className="text-sm sm:text-base text-gray-500">
              Manage your organization content
            </p>
          </div>

          {activeMenu === "events" ? (
            <button
              type="button"
              onClick={() => {
                setSelectedDate(null);
                setSelectedEvent(null);
                setShowEventModal(true);
              }}
              className="w-full sm:w-auto shrink-0 bg-blue-500 text-white px-4 py-2.5 rounded-lg hover:bg-blue-600 flex items-center justify-center gap-2 min-h-[44px] text-sm sm:text-base"
            >
              <Plus size={20} />
              New Event
            </button>
          ) : (
            <div className="flex flex-col sm:flex-row flex-wrap gap-2 w-full sm:w-auto sm:justify-end">
              {selectedPosts.length > 0 && (
                <button
                  type="button"
                  onClick={handleBulkDeletePosts}
                  className="w-full sm:w-auto bg-red-500 text-white px-4 py-2.5 rounded-lg hover:bg-red-600 flex items-center justify-center gap-2 text-sm min-h-[44px]"
                >
                  Delete Selected ({selectedPosts.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSelectedPost(null);
                  setShowPostModal(true);
                }}
                className="w-full sm:w-auto bg-blue-500 text-white px-4 py-2.5 rounded-lg hover:bg-blue-600 flex items-center justify-center gap-2 text-sm min-h-[44px]"
              >
                <Plus size={20} />
                New Post
              </button>
            </div>
          )}
        </div>

        {/* CONTENT */}
        {activeMenu === "events" ? (
          <div className="bg-white rounded-xl shadow-sm p-3 sm:p-4 lg:p-6 min-w-0 overflow-x-auto">
            <EnhancedCalendar
              events={events}
              onEventClick={handleEventClick}
              onCreateEvent={handleCalendarEventCreate}
              selectedDate={selectedDate}
              canCreateEvent={true}
            />
          </div>
        ) : (
          <>
            {/* Search */}
            <div className="flex gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search posts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Posts */}
            <div className="space-y-4">
              {filteredPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  isSelected={selectedPosts.includes(post.id)}
                  onToggleSelection={() => togglePostSelection(post.id)}
                  onDelete={() => initiateDelete(post.id)}
                  onEdit={() => handleEditPost(post)}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Post Modal (Create/Edit) */}
      <PostModal
        isOpen={showPostModal}
        onClose={() => {
          setShowPostModal(false);
          setSelectedPost(null);
        }}
        onSubmit={handleCreatePost}
        post={selectedPost}
        isLoading={isLoading}
        userRole="organization"
      />

      <EventFormModal
        variant="organization"
        isOpen={showEventModal}
        onClose={() => {
          setShowEventModal(false);
          setSelectedEvent(null);
          setSelectedDate(null);
        }}
        selectedDate={selectedDate}
        event={selectedEvent}
        onSaved={() => fetchEvents()}
      />

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-xl font-bold mb-4">Confirm Delete</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this post? This action cannot be
              undone.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                Delete Post
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default OrganizationDashboard;
