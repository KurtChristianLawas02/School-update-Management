import { create } from "zustand";
import { postsAPI } from "../utils/api";

const mapPost = (post) => ({
  ...post,
  createdAt: post.created_at || post.createdAt || new Date().toISOString(),
  updatedAt: post.updated_at || post.updatedAt,
  authorId: post.author_id || post.authorId,
  organizationId: post.organization_id || post.organizationId,
  organizationName: post.organization_name || post.organizationName || post.organization || "An Organization",
  organization: post.organization_name || post.organizationName || post.organization || "An Organization",
  authorName: post.author_name || post.authorName || post.author,
  author: post.author_name || post.authorName || post.author,
  category: post.category || "General",
  date: post.date || post.created_at || post.createdAt || new Date().toISOString(),
  image: post.image && post.image !== "" ? post.image : null,
  scheduledFor: post.scheduled_for || post.scheduledFor,
  tags: post.tags || [],
  categories: post.categories || [],
  media: post.media || []
});

export const usePostStore = create((set, get) => ({
  posts: [],
  error: null,
  isLoading: false,

  // Synchronous Getters (rely on state)
  getPosts: () => get().posts,
  getPostsByStatus: (status) => get().posts.filter((post) => post.status === status),
  getPostsByAuthor: (authorId) => get().posts.filter((post) => post.authorId === authorId),
  getPublicPosts: () => get().posts.filter((post) => post.status === "published"),
  getFeaturedPosts: () => get().posts.filter((post) => post.featured && post.status === "published"),
  getPostsByCategory: (category) => get().posts.filter((post) => post.category === category),

  // Initialize/Fetch Posts
  fetchPosts: async (params = {}) => {
    try {
      set({ isLoading: true, error: null });
      const response = await postsAPI.getAll(params);
      const items = response?.data?.posts || response?.data?.rows || response?.data || response?.posts || [];
      const mapped = Array.isArray(items) ? items.map(mapPost) : [];
      set({ posts: mapped, isLoading: false, error: null });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  fetchPublicPosts: async (params = {}) => {
    try {
      set({ isLoading: true, error: null });
      const response = await postsAPI.getPublic(params);
      const items = response?.data?.posts || response?.data?.rows || response?.data || response?.posts || [];
      const mapped = Array.isArray(items) ? items.map(mapPost) : [];
      set({ posts: mapped, isLoading: false, error: null });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  // This replaces initializePosts for legacy support, but triggers a fetch
  initializePosts: async () => {
    if (get().posts.length === 0) {
      await get().fetchPosts();
    }
  },

  initializePublicPosts: async () => {
    if (get().posts.length === 0) {
      await get().fetchPublicPosts();
    }
  },

  createPost: async (postData) => {
    try {
      set({ isLoading: true, error: null });
      
      // Handle image upload if there's a raw file object instead of URL string
      let payload = { ...postData };
      if (payload.image && typeof payload.image === "object") {
        const uploadRes = await postsAPI.uploadImage(payload.image);
        const url = uploadRes?.data?.url;
        if (url) payload.image = url;
      }

      const response = await postsAPI.create(payload);
      const newPost =
        response?.data?.post ?? response?.data ?? response?.post ?? response;
      const mappedNewPost = mapPost(newPost);
      
      set((state) => ({
        posts: [mappedNewPost, ...state.posts],
        isLoading: false,
        error: null,
      }));
      return mappedNewPost;
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  updatePost: async (postId, updates) => {
    try {
      set({ isLoading: true, error: null });
      
      let payload = { ...updates };
      if (payload.image && typeof payload.image === "object") {
        const uploadRes = await postsAPI.uploadImage(payload.image);
        const url = uploadRes?.data?.url;
        if (url) payload.image = url;
      }

      const response = await postsAPI.update(postId, payload);
      const updatedPost =
        response?.data?.post ?? response?.data ?? response?.post ?? response;
      const mappedUpdatedPost = mapPost(updatedPost);
      set((state) => ({
        posts: state.posts.map((post) =>
          post.id === postId ? mappedUpdatedPost : post
        ),
        isLoading: false,
        error: null,
      }));
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  deletePost: async (postId) => {
    try {
      set({ isLoading: true, error: null });
      await postsAPI.delete(postId);
      set((state) => ({
        posts: state.posts.filter((post) => post.id !== postId),
        isLoading: false,
        error: null,
      }));
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  bulkDeletePosts: async (postIds) => {
    try {
      set({ isLoading: true, error: null });
      await postsAPI.bulkDelete(postIds);
      set((state) => ({
        posts: state.posts.filter((post) => !postIds.includes(post.id)),
        isLoading: false,
        error: null,
      }));
    } catch (error) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  publishPost: async (postId) => {
    try {
      await postsAPI.publish(postId);
      set((state) => ({
        posts: state.posts.map((post) =>
          post.id === postId ? { ...post, status: "published" } : post
        ),
      }));
    } catch (error) {
      console.error("Failed to publish post:", error);
    }
  },

  incrementViews: async (postId) => {
    try {
      await postsAPI.incrementViews(postId);
      set((state) => ({
        posts: state.posts.map((post) =>
          post.id === postId ? { ...post, views: post.views + 1 } : post
        ),
      }));
    } catch(err) {}
  },

  toggleLike: async (postId) => {
    try {
      await postsAPI.like(postId);
      set((state) => ({
        posts: state.posts.map((post) =>
          post.id === postId ? { ...post, likes: post.likes + 1 } : post
        ),
      }));
    } catch(err) {}
  },

  searchPosts: (query) => {
    const lowerQuery = query.toLowerCase();
    return get().posts.filter(
      (post) =>
        (post.title || "").toLowerCase().includes(lowerQuery) ||
        (post.content || "").toLowerCase().includes(lowerQuery) ||
        (post.author || "").toLowerCase().includes(lowerQuery) ||
        (post.category || "").toLowerCase().includes(lowerQuery)
    );
  },

  clearError: () => set({ error: null }),
  clearAllPosts: () => set({ posts: [], error: null }),
}));
