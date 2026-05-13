import React from "react";
import {
  MoreVertical,
  Edit,
  Trash2,
} from "lucide-react";

const PostCard = ({
  post,
  isSelected,
  onToggleSelection,
  onEdit,
  onDelete,
}) => {
  const getStatusColor = (status) => {
    switch (status) {
      case "published":
        return "bg-green-100 text-green-700";
      case "scheduled":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow">
      <div className="p-6">
        <div className="flex items-start gap-4">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={onToggleSelection}
            className="mt-1 rounded"
          />
          <div className="flex-1">
            {/* Post Header */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                    post.status
                  )}`}
                >
                  {post.status || "draft"}
                </span>
                <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">
                  {post.category || "General"}
                </span>
              </div>
              <button className="p-1 hover:bg-gray-100 rounded">
                <MoreVertical size={18} />
              </button>
            </div>

            {/* Post Content */}
            {(post.image || (post.media && post.media[0])) && (
              <div className="mb-3 rounded-lg overflow-hidden bg-gray-100 aspect-video max-h-40">
                <img
                  src={post.image || post.media[0]}
                  alt=""
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <h3 className="text-xl font-semibold mb-2">
              {post.title || "Untitled Post"}
            </h3>
            <p className="text-gray-600 mb-4 line-clamp-2">
              {post.content || "No content available"}
            </p>

            {/* Post Meta */}
            <div className="flex items-center gap-6 text-sm text-gray-500 mb-4">
              <span>By {post.author || "Unknown Author"}</span>
              <span>•</span>
              <span>{post.date || "No date"}</span>
              {post.scheduledFor && (
                <>
                  <span>•</span>
                  <span className="text-yellow-600">
                    Scheduled for {post.scheduledFor}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Post Actions */}
      <div className="bg-gray-50 px-6 py-3 border-t flex items-center justify-end gap-2">
        <button
          onClick={onEdit}
          className="px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded transition-colors flex items-center gap-1"
        >
          <Edit size={16} />
          Edit
        </button>
        <button
          onClick={onDelete}
          className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded transition-colors flex items-center gap-1"
        >
          <Trash2 size={16} />
          Delete
        </button>
      </div>
    </div>
  );
};

export default PostCard;
