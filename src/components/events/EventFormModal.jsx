import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Calendar,
  Clock,
  MapPin,
  Users,
  AlertCircle,
  Upload,
} from "lucide-react";
import { useEventStore } from "../../store/eventStore";
import { useAuthStore } from "../../store/authStore";
import { postsAPI } from "../../utils/api";
import { todayLocalYmd } from "../../utils/calendarDate";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];

const LOCATIONS = [
  { value: "upperGym", label: "Upper Gym", color: "#3B82F6" },
  { value: "lowerGym", label: "Lower Gym", color: "#EF4444" },
  { value: "auditorium", label: "Auditorium", color: "#10B981" },
  { value: "gaisanoBldg", label: "Gaisano Building", color: "#F59E0B" },
];

const CATEGORIES = [
  { value: "event", label: "Event", color: "#3B82F6" },
  { value: "deadline", label: "Deadline", color: "#EF4444" },
  { value: "activity", label: "Activity", color: "#10B981" },
];

/**
 * Shared event create/edit modal (same fields for Admin + Organization).
 * Organization submissions use API defaults: status pending until admin approves.
 */
const EventFormModal = ({
  isOpen,
  onClose,
  selectedDate = null,
  event = null,
  variant = "admin",
  onSaved,
}) => {
  const { user } = useAuthStore();
  const {
    createEvent,
    updateEvent,
    error: storeError,
    clearError,
  } = useEventStore();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: selectedDate || todayLocalYmd(),
    time: "",
    locationType: "upperGym",
    category: "event",
    attendees: "",
    image: null,
  });

  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [imagePreviewFailed, setImagePreviewFailed] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (event) {
      setFormData({
        title: event.title || "",
        description: event.description || "",
        date: (event.date || "").slice(0, 10) || todayLocalYmd(),
        time: event.time ? String(event.time).slice(0, 5) : "",
        locationType: event.locationType || event.location_type || "upperGym",
        category: event.category || "event",
        attendees:
          event.attendees !== undefined && event.attendees !== null
            ? String(event.attendees)
            : "",
        image: event.image || null,
      });
    } else {
      const today = todayLocalYmd();
      let dateStr = today;
      if (selectedDate) {
        if (
          typeof selectedDate === "string" &&
          /^\d{4}-\d{2}-\d{2}$/.test(selectedDate)
        ) {
          dateStr = selectedDate;
        } else if (
          selectedDate instanceof Date &&
          !Number.isNaN(selectedDate.getTime())
        ) {
          const y = selectedDate.getFullYear();
          const m = String(selectedDate.getMonth() + 1).padStart(2, "0");
          const d = String(selectedDate.getDate()).padStart(2, "0");
          dateStr = `${y}-${m}-${d}`;
        }
      }
      const minDay = todayLocalYmd();
      if (dateStr < minDay) dateStr = minDay;
      setFormData({
        title: "",
        description: "",
        date: dateStr,
        time: "",
        locationType: "upperGym",
        category: "event",
        attendees: "",
        image: null,
      });
    }
    setErrorMessage("");
    setUploadError(null);
    clearError();
    if (fileInputRef.current) fileInputRef.current.value = "";
    setImagePreviewFailed(false);
  }, [isOpen, selectedDate, event, clearError]);

  useEffect(() => {
    setImagePreviewFailed(false);
  }, [formData.image]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    clearError();
    setIsLoading(true);

    try {
      if (!event && !formData.image) {
        setErrorMessage("Please upload an event image.");
        setIsLoading(false);
        return;
      }

      if (!event) {
        const minDay = todayLocalYmd();
        if (!formData.date || formData.date < minDay) {
          setErrorMessage("Event date cannot be in the past.");
          setIsLoading(false);
          return;
        }
      }

      const locationMeta = LOCATIONS.find(
        (l) => l.value === formData.locationType,
      );
      const attendeesNum = Math.max(0, parseInt(formData.attendees, 10) || 0);

      const apiPayload = {
        title: formData.title.trim(),
        description: formData.description?.trim() || undefined,
        date: formData.date,
        time: formData.time?.trim() || undefined,
        location: locationMeta?.label,
        locationType: formData.locationType,
        category: formData.category,
        color: locationMeta?.color || "#3B82F6",
        isPublic: true,
        attendees: attendeesNum,
        ...(formData.image ? { imageUrl: formData.image } : {}),
      };

      const role =
        user?.role ?? (variant === "admin" ? "admin" : "organization");

      if (event) {
        await updateEvent(event.id, apiPayload, role);
      } else {
        await createEvent(apiPayload, role);
      }

      onSaved?.();

      setFormData({
        title: "",
        description: "",
        date: todayLocalYmd(),
        time: "",
        locationType: "upperGym",
        category: "event",
        attendees: "",
        image: null,
      });
      clearImage();
      onClose();
    } catch (error) {
      setErrorMessage(error.message || "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    if (!ALLOWED_TYPES.includes(file.type)) {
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
      if (err?.status === 401) {
        await useAuthStore.getState().logout();
        setUploadError(
          err.message ||
            "Session expired or your account is no longer in the database. Please sign in again.",
        );
      } else {
        setUploadError(err.message || "Upload failed. Try again.");
      }
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  const clearImage = () => {
    setFormData((prev) => ({ ...prev, image: null }));
    setUploadError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-0 sm:p-4 bg-black/50 overflow-y-auto overscroll-contain">
      <div className="bg-white rounded-t-2xl sm:rounded-lg max-w-md w-full max-h-[min(92dvh,100vh)] sm:max-h-[90vh] flex flex-col min-h-0 shadow-xl my-auto">
        <div className="flex items-center justify-between p-4 sm:p-6 border-b bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-2xl sm:rounded-t-lg shrink-0 gap-2">
          <h3 className="text-lg sm:text-xl font-bold pr-2">
            {event ? "Edit Event" : "Create New Event"}
          </h3>
          <button
            type="button"
            onClick={() => {
              onClose();
              setErrorMessage("");
              clearError();
            }}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center shrink-0"
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-4 sm:p-6 space-y-4 overflow-y-auto min-h-0 flex-1"
        >
          {variant === "organization" && !event && (
            <div className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3">
              Events you submit stay <strong>pending</strong> until an
              administrator approves them. They will not appear on the public
              calendar until approved.
            </div>
          )}

          {(errorMessage || storeError || uploadError) && (
            <div className="flex items-center gap-2 bg-red-100 text-red-700 border border-red-200 p-3 rounded-lg">
              <AlertCircle size={18} />
              <span className="text-sm">
                {errorMessage || storeError || uploadError}
              </span>
            </div>
          )}

          {event?.status && (
            <div className="text-xs font-medium text-gray-600">
              Status:{" "}
              <span
                className={
                  event.status === "approved"
                    ? "text-green-600"
                    : event.status === "pending"
                      ? "text-amber-600"
                      : "text-red-600"
                }
              >
                {event.status}
              </span>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Event Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => handleInputChange("title", e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter event title"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="Enter event description"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date *
              </label>
              <div className="relative">
                <Calendar
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={16}
                />
                <input
                  type="date"
                  value={formData.date}
                  min={!event ? todayLocalYmd() : undefined}
                  onChange={(e) => handleInputChange("date", e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Time
              </label>
              <div className="relative">
                <Clock
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={16}
                />
                <input
                  type="time"
                  value={formData.time}
                  onChange={(e) => handleInputChange("time", e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Location *
            </label>
            <div className="relative">
              <MapPin
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={16}
              />
              <select
                value={formData.locationType}
                onChange={(e) =>
                  handleInputChange("locationType", e.target.value)
                }
                className="w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              >
                {LOCATIONS.map((location) => (
                  <option key={location.value} value={location.value}>
                    {location.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Event image{!event ? " *" : ""}
            </label>
            {variant === "admin" && !event && (
              <p className="text-xs text-gray-600 mb-2">
                Upload a clear photo for the event cover. You will see a preview
                below before submitting.
              </p>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/gif,image/webp"
              onChange={handleImageSelect}
              className="hidden"
              id="event-form-image"
            />
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-3">
              <label
                htmlFor="event-form-image"
                className="flex items-center justify-center gap-2 p-2 cursor-pointer hover:bg-gray-50 rounded-lg transition-colors"
              >
                <Upload size={18} />
                <span className="text-sm">
                  {isUploading
                    ? "Uploading..."
                    : formData.image
                      ? "Change image"
                      : !event
                        ? "Upload image (required, max 5MB)"
                        : "Upload image (max 5MB)"}
                </span>
              </label>
              {formData.image && (
                <div className="mt-3 space-y-2">
                  <p className="text-xs font-medium text-gray-600">
                    {variant === "admin" && !event
                      ? "Cover preview (proof before submit)"
                      : "Image preview"}
                  </p>
                  <div className="rounded-lg border border-gray-200 bg-gray-50 overflow-hidden flex items-center justify-center min-h-[120px] max-h-64">
                    {!imagePreviewFailed ? (
                      <img
                        src={formData.image}
                        alt={`${formData.title?.trim() || "Event"} cover preview`}
                        className="w-full max-h-64 object-contain"
                        onError={() => setImagePreviewFailed(true)}
                      />
                    ) : (
                      <p className="text-sm text-amber-800 px-4 py-6 text-center">
                        Preview could not be loaded. The file may still save if
                        the URL is valid.
                      </p>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 p-2 bg-gray-50 rounded border border-gray-100">
                    <span className="text-xs text-gray-500 truncate flex-1" title={formData.image}>
                      {formData.image}
                    </span>
                    <button
                      type="button"
                      onClick={clearImage}
                      className="text-red-600 hover:text-red-800 p-1 shrink-0"
                      aria-label="Remove image"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </div>
              )}
            </div>
            {!event && (
              <p className="mt-1 text-xs text-amber-700">
                An image is required before you can create this event.
              </p>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => {
                onClose();
                setErrorMessage("");
                clearError();
              }}
              className="flex-1 px-4 py-2 border rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                isLoading ||
                isUploading ||
                !formData.title ||
                !formData.date ||
                (!event && !formData.image)
              }
              className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading || isUploading
                ? event
                  ? "Updating..."
                  : "Creating..."
                : event
                  ? "Update Event"
                  : "Create Event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventFormModal;
