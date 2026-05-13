import React, { useMemo } from "react";
import { Calendar, MapPin, ArrowRight } from "lucide-react";

const FeaturedPosts = ({ posts = [], isLoading = false }) => {
  const displayPosts = useMemo(() => {
    if (!posts?.length) return [];
    const published = posts.filter((p) => p.status === "published");
    const sorted = [...published].sort(
      (a, b) =>
        new Date(b.date || b.createdAt || 0) -
        new Date(a.date || a.createdAt || 0),
    );
    const featured = sorted.filter((p) => p.featured).slice(0, 3);
    if (featured.length > 0) return featured;
    return sorted.slice(0, 3);
  }, [posts]);

  const getCategoryColor = (category) => {
    const c = (category || "").toLowerCase();
    switch (c) {
      case "event":
        return "bg-blue-600";
      case "news":
        return "bg-green-600";
      case "announcement":
        return "bg-yellow-600";
      case "update":
        return "bg-indigo-600";
      default:
        return "bg-gray-600";
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 -mt-12 sm:-mt-16 md:-mt-20 relative z-20 mb-12 sm:mb-16 md:mb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-64 sm:h-72 md:h-80 rounded-2xl bg-gray-200 animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (!displayPosts.length) {
    return (
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 -mt-12 sm:-mt-16 md:-mt-20 relative z-20 mb-12 sm:mb-16 md:mb-20">
        <div className="rounded-2xl border border-dashed border-gray-200 bg-white/90 px-6 py-10 text-center text-gray-600">
          <p className="font-medium text-gray-800">Latest announcements</p>
          <p className="mt-1 text-sm">
            No published posts yet. Check back soon.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 -mt-12 sm:-mt-16 md:-mt-20 relative z-20 mb-12 sm:mb-16 md:mb-20">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {displayPosts.map((post) => (
          <div
            key={post.id}
            className="group relative overflow-hidden rounded-2xl shadow-2xl min-h-[17rem] h-64 sm:h-72 md:h-80 cursor-pointer sm:hover:scale-[1.02] transition-all duration-300"
          >
            <div className="absolute inset-0">
              <img
                src={
                  post.image ||
                  "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800"
                }
                alt={post.title}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
            </div>

            <div className="absolute inset-0 p-4 sm:p-6 flex flex-col justify-end min-w-0">
              <div className="mb-3">
                <span
                  className={`inline-block ${getCategoryColor(
                    post.category,
                  )} text-white text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide`}
                >
                  {post.category || "Post"}
                </span>
              </div>

              <h3 className="text-white text-lg sm:text-xl font-bold mb-2 line-clamp-2 group-hover:text-blue-300 transition-colors">
                {post.title}
              </h3>

              <div className="flex items-center text-white/80 text-sm gap-4 mb-3">
                {(post.date || post.createdAt) && (
                  <div className="flex items-center gap-1">
                    <Calendar size={14} />
                    <span>
                      {new Date(
                        post.date || post.createdAt,
                      ).toLocaleDateString()}
                    </span>
                  </div>
                )}
                {post.location && (
                  <div className="flex items-center gap-1 min-w-0">
                    <MapPin size={14} className="shrink-0" />
                    <span className="truncate">{post.location}</span>
                  </div>
                )}
              </div>

              <div className="flex items-center text-white font-semibold text-sm group-hover:text-blue-300 transition-colors">
                <span>Read More</span>
                <ArrowRight
                  size={16}
                  className="ml-2 group-hover:translate-x-2 transition-transform"
                />
              </div>
            </div>

            <div className="absolute inset-0 border-4 border-transparent group-hover:border-blue-400 rounded-2xl transition-colors pointer-events-none"></div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FeaturedPosts;
