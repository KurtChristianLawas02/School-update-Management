import React, { useState, useMemo } from "react";
import { Calendar, MapPin, Clock, User } from "lucide-react";
import PostDetailModal from "./PostDetailModal";

const MainContent = ({ posts = [], searchQuery = "" }) => {
  const [activeFilter, setActiveFilter] = useState("all");
  const [displayCount, setDisplayCount] = useState(6);
  const [selectedPost, setSelectedPost] = useState(null);

  const filters = [
    { id: "all", label: "All Posts" },
    { id: "update", label: "Updates" },
    { id: "news", label: "News" },
    { id: "announcement", label: "Announcements" },
  ];

  const getCategoryColor = (category) => {
    const cat = category || "";
    switch (cat.toLowerCase()) {
      case "update":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "news":
        return "bg-green-100 text-green-800 border-green-200";
      case "announcement":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const filteredPosts = useMemo(() => {
    let filtered = [...posts];

    // Filter only published posts for public view
    filtered = filtered.filter((post) => post.status === "published");

    // Apply category filter
    if (activeFilter !== "all") {
      filtered = filtered.filter(
        (post) =>
          (post.category || "").toLowerCase() === activeFilter.toLowerCase(),
      );
    }

    // Apply search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (post) =>
          (post.title || "").toLowerCase().includes(query) ||
          (post.description || "").toLowerCase().includes(query) ||
          (post.author || "").toLowerCase().includes(query),
      );
    }

    return filtered;
  }, [posts, activeFilter, searchQuery]);

  const displayedPosts = filteredPosts.slice(0, displayCount);
  const hasMore = displayCount < filteredPosts.length;

  const handleLoadMore = () => {
    setDisplayCount((prev) => prev + 3);
  };

  return (
    <div className="w-full min-w-0 max-w-7xl mx-auto px-0 sm:px-2 lg:px-4 py-6 sm:py-10 lg:py-12">
      {/* Filter Tabs */}
      <div className="mb-6 sm:mb-8">
        <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-3 sm:pb-4">
          {filters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => {
                setActiveFilter(filter.id);
                setDisplayCount(6);
              }}
              className={`px-3 sm:px-5 py-2 sm:py-2.5 rounded-lg text-sm sm:text-base font-medium transition-all min-h-[44px] ${
                activeFilter === filter.id
                  ? "bg-blue-600 text-white shadow-md sm:shadow-lg sm:scale-[1.02]"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <div className="mt-4 text-sm text-gray-600">
          Showing {displayedPosts.length} of {filteredPosts.length} posts
          {searchQuery && ` for "${searchQuery}"`}
        </div>
      </div>

      {/* Content Cards */}
      {displayedPosts.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-gray-400 mb-4">
            <svg
              className="mx-auto h-24 w-24"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            No posts found
          </h3>
          <p className="text-gray-500">
            {searchQuery
              ? "Try adjusting your search or filters"
              : "No posts available at the moment"}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {displayedPosts.map((post) => (
              <div
                key={post.id}
                onClick={() => setSelectedPost(post)} // ✅ ADD THIS LINE
                className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group cursor-pointer sm:hover:-translate-y-1"
              >
                {/* Image */}
                {post.image && (
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={post.image}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute top-4 right-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold border ${getCategoryColor(
                          post.category,
                        )}`}
                      >
                        {post.category}
                      </span>
                    </div>
                  </div>
                )}

                {/* Content */}
                <div className="p-3 sm:p-4">
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="text-gray-600 mb-4 line-clamp-3">
                    {post.description}
                  </p>
                </div>

                {/* Meta Information */}
                <div className="p-3 sm:p-4 border-t border-gray-100 space-y-1">
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-500 min-w-0">
                    <User size={14} className="shrink-0" />
                    <span className="truncate">
                      {post.organization || post.author || "Unknown"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-500">
                    <Calendar size={14} className="shrink-0" />
                    <span>{new Date(post.date).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-500 min-w-0">
                    <MapPin size={14} className="shrink-0" />
                    <span className="truncate">
                      {post.location || "No location"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {selectedPost && (
            <PostDetailModal
              post={selectedPost}
              onClose={() => setSelectedPost(null)}
            />
          )}

          {/* Load More Button */}
          {hasMore && (
            <div className="text-center mt-12">
              <button
                onClick={handleLoadMore}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-all transform hover:scale-105 shadow-lg"
              >
                Load More Posts
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MainContent;
