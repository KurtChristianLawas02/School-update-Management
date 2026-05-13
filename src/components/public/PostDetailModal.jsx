import React from "react";

/**
 * Centered overlay for full post story (same pattern as post cards in MainContent).
 */
const PostDetailModal = ({ post, onClose }) => {
  if (!post) return null;

  const orgLabel =
    post.organization || post.organizationName || post.author || "Unknown";
  const dateRaw = post.createdAt || post.date;
  const dateLabel = dateRaw
    ? new Date(dateRaw).toLocaleDateString()
    : "";
  const body = post.content?.trim()
    ? post.content
    : post.description || "";

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/50 overflow-y-auto overscroll-contain"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="bg-white rounded-t-2xl sm:rounded-xl shadow-2xl w-full max-w-2xl max-h-[min(92dvh,100vh)] sm:max-h-[90vh] flex flex-col min-h-0 relative animate-in fade-in zoom-in-95 my-auto"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="post-detail-title"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-10 text-gray-500 hover:text-gray-800 transition p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg hover:bg-gray-100"
          aria-label="Close"
        >
          ✕
        </button>

        <div className="p-4 sm:p-6 overflow-y-auto min-h-0">
          <h2
            id="post-detail-title"
            className="text-xl sm:text-2xl font-bold text-gray-800 mb-2 pr-10"
          >
            {post.title}
          </h2>

          <p className="text-sm text-gray-500 mb-4">
            {orgLabel}
            {dateLabel ? ` • ${dateLabel}` : ""}
          </p>

          {post.image && (
            <img
              src={post.image}
              alt={post.title}
              className="w-full max-h-64 sm:max-h-80 object-cover rounded-lg mb-4"
            />
          )}

          <p className="text-gray-700 leading-relaxed text-sm sm:text-base whitespace-pre-wrap break-words">
            {body || "No additional details."}
          </p>
        </div>
      </div>
    </div>
  );
};

export default PostDetailModal;
