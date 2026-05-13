import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Upload,
  Send,
  Save,
  AlertCircle,
  Bold,
  Italic,
  List,
} from "lucide-react";
import { postsAPI } from "../../utils/api";
import LoadingSpinner from "../LoadingSpinner";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
];

const PostForm = ({
  initialData = null,
  onSubmit,
  onCancel,
  userRole = "organization",
  organizations = [],
  isLoading = false,
}) => {
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    description: "",
    status: "draft",
    category: "Announcement",
    categories: [],
    scheduledFor: "",
    image: null,
    organizationId: "",
    featured: false,
  });

  const [uploadError, setUploadError] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || "",
        content: initialData.content || "",
        description: initialData.description || "",
        status: initialData.status || "draft",
        category: initialData.category || "Announcement",
        categories: Array.isArray(initialData.categories)
          ? [...initialData.categories]
          : [],
        scheduledFor: initialData.scheduledFor
          ? initialData.scheduledFor.split("T")[0]
          : "",
        image: initialData.image || null,
        organizationId: initialData.organizationId || "",
        featured: initialData.featured || false,
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setUploadError("Please use JPEG, PNG, GIF, or WebP.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setUploadError("Image must be under 5MB.");
      return;
    }

    setIsUploading(true);
    try {
      const res = await postsAPI.uploadImage(file);
      if (res?.data?.url) {
        setFormData((prev) => ({ ...prev, image: res.data.url }));
      }
    } catch (err) {
      setUploadError(err.message || "Upload failed. Try again.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim()) {
      alert("Please fill in both title and content");
      return;
    }

    const submitData = {
      ...formData,
      categories: Array.isArray(formData.categories) ? formData.categories : [],
      scheduledFor: formData.scheduledFor
        ? new Date(formData.scheduledFor).toISOString()
        : null,
    };

    await Promise.resolve(onSubmit(submitData));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6 min-w-0 max-w-full">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 min-w-0">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-3 sm:space-y-4 min-w-0">
          <div className="min-w-0">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter a catchy title..."
              className="w-full min-w-0 max-w-full px-3 sm:px-4 py-2.5 sm:py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-base"
              required
            />
          </div>

          <div className="min-w-0">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Short Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Brief summary of the post..."
              rows={2}
              className="w-full min-w-0 max-w-full px-3 sm:px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-y min-h-[4.5rem] text-base"
            />
          </div>

          <div className="min-w-0">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-1">
              <label className="block text-sm font-medium text-gray-700">
                Content
              </label>
              <div className="flex gap-1 sm:gap-2 shrink-0">
                <button
                  type="button"
                  className="p-2 min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 sm:p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 flex items-center justify-center"
                  aria-label="Bold"
                >
                  <Bold size={16} />
                </button>
                <button
                  type="button"
                  className="p-2 min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 sm:p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 flex items-center justify-center"
                  aria-label="Italic"
                >
                  <Italic size={16} />
                </button>
                <button
                  type="button"
                  className="p-2 min-h-[40px] min-w-[40px] sm:min-h-0 sm:min-w-0 sm:p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 flex items-center justify-center"
                  aria-label="List"
                >
                  <List size={16} />
                </button>
              </div>
            </div>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleChange}
              placeholder="Write your main content here..."
              rows={10}
              className="w-full min-w-0 max-w-full px-3 sm:px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-y min-h-[200px] sm:min-h-[280px] text-base leading-relaxed"
              required
            />
          </div>
        </div>

        {/* Sidebar Settings Area */}
        <div className="space-y-4 sm:space-y-6 min-w-0 lg:max-h-[calc(90vh-8rem)] lg:overflow-y-auto lg:pr-1">
          {/* Status & Featured */}
          <div className="bg-gray-50 p-3 sm:p-4 rounded-xl space-y-3 sm:space-y-4 border border-gray-100 min-w-0">
            <div className="min-w-0">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full min-w-0 max-w-full px-3 py-2.5 sm:py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-base"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="scheduled">Scheduled</option>
              </select>
            </div>

            {userRole === "admin" && (
              <div className="flex items-start sm:items-center gap-3 min-w-0 py-1">
                <input
                  type="checkbox"
                  name="featured"
                  id="featured"
                  checked={formData.featured}
                  onChange={handleChange}
                  className="w-5 h-5 sm:w-4 sm:h-4 mt-0.5 sm:mt-0 text-blue-600 rounded focus:ring-blue-500 shrink-0"
                />
                <label
                  htmlFor="featured"
                  className="text-sm font-medium text-gray-700 leading-snug"
                >
                  Feature on Homepage
                </label>
              </div>
            )}

            {userRole === "admin" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Organization (optional)
                </label>
                <select
                  name="organizationId"
                  value={formData.organizationId}
                  onChange={handleChange}
                  className="w-full min-w-0 max-w-full px-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-base"
                >
                  <option value="">
                    {organizations.length > 0
                      ? "School-wide (not tied to an organization)"
                      : "No approved organizations — school-wide post"}
                  </option>
                  {organizations.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Leave as school-wide unless this post is for a specific
                  organization.
                </p>
              </div>
            )}
          </div>

          {/* Image Upload */}
          <div className="bg-gray-50 p-3 sm:p-4 rounded-xl border border-gray-100 min-w-0">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Featured Image
            </label>
            <div className="relative group aspect-[4/3] sm:aspect-video max-h-56 sm:max-h-none bg-white rounded-lg border-2 border-dashed border-gray-300 overflow-hidden flex flex-col items-center justify-center text-center p-3 sm:p-4 min-w-0">
              {formData.image ? (
                <>
                  <img
                    src={formData.image}
                    alt="Preview"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((p) => ({ ...p, image: null }))
                      }
                      className="p-2.5 sm:p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 flex items-center justify-center"
                      aria-label="Remove image"
                    >
                      <X size={18} />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <Upload className="mx-auto h-10 w-10 text-gray-400 mb-2" />
                  <div className="flex text-sm text-gray-600">
                    <label className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none">
                      <span>Upload a file</span>
                      <input
                        ref={fileInputRef}
                        type="file"
                        className="sr-only"
                        accept="image/*"
                        onChange={handleImageSelect}
                        disabled={isUploading}
                      />
                    </label>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    PNG, JPG, GIF up to 5MB
                  </p>
                </>
              )}
              {isUploading && (
                <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                  <LoadingSpinner size="sm" />
                </div>
              )}
            </div>
            {uploadError && (
              <p className="text-xs text-red-500 mt-2 flex items-start gap-1.5 break-words">
                <AlertCircle size={12} className="shrink-0 mt-0.5" />{" "}
                <span>{uploadError}</span>
              </p>
            )}
          </div>

          {/* Metadata */}
          <div className="bg-gray-50 p-3 sm:p-4 rounded-xl border border-gray-100 space-y-3 sm:space-y-4 min-w-0">
            <div className="min-w-0">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Primary Category
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full min-w-0 max-w-full px-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-base"
              >
                <option value="Announcement">Announcement</option>
                <option value="News">News</option>
                <option value="Update">Update</option>
                {initialData?.category === "Event" ? (
                  <option value="Event">Event</option>
                ) : null}
              </select>
            </div>

            {formData.status === "scheduled" && (
              <div className="min-w-0">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Schedule For
                </label>
                <input
                  type="date"
                  name="scheduledFor"
                  value={formData.scheduledFor}
                  onChange={handleChange}
                  className="w-full min-w-0 max-w-full px-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-base"
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 sm:gap-3 pt-4 sm:pt-6 border-t border-gray-200 min-w-0">
        <button
          type="button"
          onClick={onCancel}
          className="w-full sm:w-auto px-4 sm:px-6 py-2.5 sm:py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium transition-colors min-h-[44px] sm:min-h-0"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading || isUploading}
          className="w-full sm:w-auto px-6 sm:px-8 py-2.5 sm:py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-bold transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 disabled:opacity-50 min-h-[48px] sm:min-h-0"
        >
          {isLoading ? (
            <LoadingSpinner size="sm" />
          ) : initialData ? (
            <Save size={18} />
          ) : (
            <Send size={18} />
          )}
          {initialData ? "Save Changes" : "Publish Post"}
        </button>
      </div>
    </form>
  );
};

export default PostForm;
