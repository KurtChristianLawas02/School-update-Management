import React, { useState, useMemo } from "react";
import {
  Search,
  Edit,
  Trash2,
  Eye,
  Heart,
  MessageCircle,
  Calendar,
  Tag,
  Image as ImageIcon,
} from "lucide-react";

const PostManagement = ({
  posts = [],
  onEdit,
  onDelete,
  onView,
  onCreate,
  onBulkDelete,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedPosts, setSelectedPosts] = useState([]);

  // Filter posts based on search and status
  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const title = post.title || "";
      const author = post.author || "";
      const content = post.content || "";
      const search = searchTerm || "";

      const matchesSearch =
        title.toLowerCase().includes(search.toLowerCase()) ||
        author.toLowerCase().includes(search.toLowerCase()) ||
        content.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        statusFilter === "all" || post.status === statusFilter;

      return matchesSearch && matchesFilter;
    });
  }, [posts, searchTerm, statusFilter]);

  const handleSelectPost = (postId) => {
    setSelectedPosts((prev) =>
      prev.includes(postId)
        ? prev.filter((id) => id !== postId)
        : [...prev, postId]
    );
  };

  // TODO: Implement select all functionality
  // const handleSelectAll = () => {
  //   if (selectedPosts.length === filteredPosts.length) {
  //     setSelectedPosts([]);
  //   } else {
  //     setSelectedPosts(filteredPosts.map((post) => post.id));
  //   }
  // };

  const handleBulkDelete = () => {
    if (selectedPosts.length === 0) return;
    onBulkDelete(selectedPosts);
    setSelectedPosts([]);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "published":
        return "bg-green-100 text-green-800";
      case "draft":
        return "bg-gray-100 text-gray-800";
      case "scheduled":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) {
      return "No date";
    }
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return "Invalid date";
    }
  };

  const formatEngagement = (number) => {
    if (number == null || isNaN(number)) {
      return "0";
    }
    if (number >= 1000) {
      return `${(number / 1000).toFixed(1)}k`;
    }
    return number.toString();
  };

  const PostCard = ({ post }) => (
    <div className="bg-white border rounded-lg shadow-sm hover:shadow-md transition-shadow">
      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={selectedPosts.includes(post.id)}
              onChange={() => handleSelectPost(post.id)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
              {post.author?.charAt(0) || "U"}
            </div>
            <div>
              <div className="font-medium text-gray-900">
                {post.author || "Unknown Author"}
              </div>
              <div className="text-sm text-gray-500 flex items-center gap-1">
                <Calendar size={12} />
                {formatDate(post.date)}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                post.status
              )}`}
            >
              {(post.status || "draft").charAt(0).toUpperCase() +
                (post.status || "draft").slice(1)}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => onEdit(post)}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
                title="Edit Post"
              >
                <Edit size={16} className="text-gray-600" />
              </button>
              <button
                onClick={() => onDelete(post.id)}
                className="p-1 hover:bg-red-100 rounded transition-colors"
                title="Delete Post"
              >
                <Trash2 size={16} className="text-red-600" />
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="mb-4">
          <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
            {post.title || "Untitled Post"}
          </h3>
          <p className="text-gray-600 text-sm line-clamp-3">
            {post.content || "No content available"}
          </p>
        </div>

        {/* Categories */}
        {post.categories && post.categories.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {post.categories.map((category, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full flex items-center gap-1"
              >
                <Tag size={10} />
                {category}
              </span>
            ))}
          </div>
        )}

        {/* Media Preview */}
        {post.media && (
          <div className="mb-4">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <ImageIcon size={16} />
              <span>{post.media?.length || 0} media file(s)</span>
            </div>
          </div>
        )}

        {/* Engagement Metrics */}
        <div className="flex items-center justify-between pt-3 border-t">
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <Eye size={14} />
              <span>{formatEngagement(post.views)}</span>
            </div>
            <div className="flex items-center gap-1">
              <Heart size={14} />
              <span>{formatEngagement(post.likes)}</span>
            </div>
            <div className="flex items-center gap-1">
              <MessageCircle size={14} />
              <span>{formatEngagement(post.comments)}</span>
            </div>
          </div>
          <button
            onClick={() => onView(post)}
            className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 transition-colors"
          >
            <Eye size={14} />
            View
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Post Management</h2>
      </div>

      {/* Search and Filter */}
      <div className="bg-white p-4 rounded-lg border">
        <div className="flex gap-4">
          <div className="relative flex-1">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={20}
            />
            <input
              type="text"
              placeholder="Search posts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="scheduled">Scheduled</option>
          </select>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">
              {filteredPosts.length} of {posts.length} posts
            </span>
          </div>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedPosts.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-blue-700">
              {selectedPosts.length} post(s) selected
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleBulkDelete}
                className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600 transition-colors flex items-center gap-1"
              >
                <Trash2 size={14} />
                Delete Selected
              </button>
              <button
                onClick={() => setSelectedPosts([])}
                className="px-3 py-1 text-sm border border-blue-300 rounded hover:bg-blue-100 transition-colors"
              >
                Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Posts Grid */}
      {filteredPosts.length === 0 ? (
        <div className="bg-white rounded-lg p-12 text-center border">
          <div className="text-gray-400 mb-4">
            <Edit size={48} className="mx-auto" />
          </div>
          <h3 className="text-lg font-semibold text-gray-600 mb-2">
            No posts found
          </h3>
          <p className="text-gray-500 mb-4">
            Create your first post to get started
          </p>
          <button
            onClick={onCreate}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
          >
            Create Post
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
};

export default PostManagement;
