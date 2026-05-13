import React, { useMemo, useState } from "react";
import {
  Users,
  GraduationCap,
  Award,
  BookOpen,
  Calendar,
  MapPin,
  ArrowRight,
  User,
} from "lucide-react";
import { usePostStore } from "../../store/postStore";
import PostDetailModal from "./PostDetailModal";

const Hero = () => {
  const { posts } = usePostStore();
  const [storyPost, setStoryPost] = useState(null);

  const latestPost = useMemo(() => {
    return [...posts]
      .filter((p) => p.status === "published")
      .sort(
        (a, b) =>
          new Date(b.date || b.createdAt) - new Date(a.date || a.createdAt),
      )[0];
  }, [posts]);

  return (
    <div className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 text-white pt-24 pb-14 sm:pt-28 sm:pb-16 md:pt-32 md:pb-20 overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        ></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10 lg:gap-12 items-center">
          {/* Welcome Message */}
          <div className="text-left min-w-0">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 leading-tight">
              News and Events
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-blue-100 mb-6 sm:mb-8 max-w-lg">
              Stay updated with the latest happenings, announcements, and
              upcoming activities at Cebu Eastern College.
            </p>
          </div>

          {/* Latest Post Highlight */}
          {latestPost ? (
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
              <div className="relative bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl overflow-hidden shadow-2xl">
                <div className="grid grid-cols-1 md:grid-cols-5 h-full">
                  <div className="md:col-span-2 h-48 md:h-full relative overflow-hidden">
                    <img
                      src={
                        latestPost.image ||
                        "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800"
                      }
                      alt={latestPost.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute top-4 left-4">
                      <span className="px-3 py-1 bg-blue-600 text-white text-[10px] font-bold rounded-full uppercase tracking-wider shadow-lg">
                        Latest News
                      </span>
                    </div>
                  </div>
                  <div className="md:col-span-3 p-4 sm:p-6 flex flex-col justify-between min-w-0">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-blue-200 text-xs mb-3">
                        <span className="flex items-center gap-1">
                          <Calendar size={12} />{" "}
                          {new Date(
                            latestPost.date || latestPost.createdAt,
                          ).toLocaleDateString()}
                        </span>
                        <span className="w-1 h-1 bg-white/30 rounded-full"></span>
                        <span className="flex items-center gap-1">
                          <User size={12} />{" "}
                          {latestPost.organization ||
                            latestPost.author ||
                            "CEC"}
                        </span>
                      </div>
                      <h2 className="text-xl sm:text-2xl font-bold text-white mb-3 line-clamp-2 leading-tight group-hover:text-blue-200 transition-colors">
                        {latestPost.title}
                      </h2>
                      <p className="text-blue-100/80 text-sm mb-6 line-clamp-3 leading-relaxed">
                        {latestPost.description ||
                          latestPost.content?.substring(0, 150) + "..."}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setStoryPost(latestPost);
                      }}
                      className="flex items-center gap-2 text-white font-bold text-sm group/btn hover:text-blue-200 transition-colors"
                    >
                      Read Full Story
                      <ArrowRight
                        size={16}
                        className="transition-transform group-hover/btn:translate-x-2"
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-12 text-center backdrop-blur-sm">
              <BookOpen className="w-16 h-16 text-blue-300/50 mx-auto mb-4" />
              <p className="text-blue-200 font-medium italic">
                New updates coming soon!
              </p>
            </div>
          )}
        </div>
      </div>

      {storyPost && (
        <PostDetailModal post={storyPost} onClose={() => setStoryPost(null)} />
      )}

      {/* Bottom Wave */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg
          viewBox="0 0 1440 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-auto"
        >
          <path
            d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
            fill="white"
          />
        </svg>
      </div>
    </div>
  );
};

export default Hero;
