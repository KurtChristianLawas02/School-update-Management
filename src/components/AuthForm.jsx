import React, { useState, useCallback, useRef } from "react";
import { Eye, EyeOff, Upload, X } from "lucide-react";
import { useAuthStore } from "../store/authStore";
import { validateForm, hasErrors } from "../utils/validation";
import LoadingSpinner from "./LoadingSpinner";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];

const validatePasswordRules = (pass) => ({
  length: pass.length >= 12,
  upper: /[A-Z]/.test(pass),
  lower: /[a-z]/.test(pass),
  number: /[0-9]/.test(pass),
  special: /[^A-Za-z0-9]/.test(pass),
});

const getPasswordStrength = (rules) => {
  const score = Object.values(rules).filter(Boolean).length;
  if (score === 0) return { label: "", color: "bg-gray-200", width: "w-0" };
  if (score <= 2) return { label: "Weak", color: "bg-red-500", width: "w-1/3" };
  if (score <= 4)
    return { label: "Medium", color: "bg-yellow-500", width: "w-2/3" };
  return { label: "Strong", color: "bg-green-500", width: "w-full" };
};

const AuthForm = ({ isSignUp, onToggleMode }) => {
  const { login, signup, isLoading, error, clearError } = useAuthStore();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "organization",
    organizationName: "",
    profileImage: null,

  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const handleChange = useCallback(
    (e) => {
      const { name, value, type, files } = e.target;

      const fieldValue = type === "file" ? files[0] : value;

      setFormData((prev) => ({
        ...prev,
        [name]: fieldValue,
      }));

      // ✅ Clear field-specific error safely
      setErrors((prev) => {
        if (!prev[name]) return prev;
        return { ...prev, [name]: "" };
      });

      // ✅ Clear global auth error ONLY if exists
      if (error) clearError();

      // ✅ Clear success message only if exists
      if (successMessage) setSuccessMessage("");
    },
    [clearError, error, successMessage],
  );



  const clearImage = useCallback(() => {
    setFormData((prev) => ({ ...prev, profileImage: null }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();

      const validationErrors = validateForm(formData, isSignUp);

      setErrors(validationErrors);

      if (hasErrors(validationErrors)) {
        return;
      }

      try {
        if (isSignUp) {
          // ✅ REQUIRE IMAGE
          if (!formData.profileImage) {
            setErrors((prev) => ({
              ...prev,
              profileImage: "Organization document is required",
            }));
            return;
          }

          const result = await signup({
            username: formData.username,
            email: formData.email,
            password: formData.password,
            confirmPassword: formData.confirmPassword,
            role: "organization", // ✅ FORCE VALUE
            organizationName: formData.organizationName,
            profileImage: formData.profileImage,
          });

          // Show success message for organization signup
          if (result && result.message) {
            setSuccessMessage(result.message);
            // Clear form after successful signup
            setFormData({
              username: "",
              email: "",
              password: "",
              confirmPassword: "",
              role: "organization",
              organizationName: "",
              profileImage: null,
            });
            clearImage();
          }
        } else {
          await login({
            identifier: formData.email.trim(),
            password: formData.password,
          });
        }
      } catch (err) {
        // Error is handled by the store
        console.error("Auth error:", err);
      }
    },
    [formData, isSignUp, login, signup, clearImage],
  );

  const handleKeyPress = useCallback(
    (e) => {
      if (e.key === "Enter") {
        handleSubmit(e);
      }
    },
    [handleSubmit],
  );

  return (
    <div className="space-y-3 sm:space-y-4 min-w-0 max-w-full" onKeyPress={handleKeyPress}>
      {isSignUp && (
        <div>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            placeholder="Username"
            className={`w-full min-w-0 max-w-full px-3 sm:px-4 py-3 sm:py-3.5 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-base ${
              errors.username ? "ring-2 ring-red-500" : ""
            }`}
            aria-label="Username"
            aria-invalid={errors.username ? "true" : "false"}
          />
          {errors.username && (
            <p className="text-red-500 text-sm mt-1">{errors.username}</p>
          )}
        </div>
      )}

      {isSignUp && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
              Organization Name
            </label>
            <input
              type="text"
              name="organizationName"
              value={formData.organizationName}
              onChange={handleChange}
              placeholder="Enter organization name"
              className={`w-full min-w-0 max-w-full px-3 sm:px-4 py-3 sm:py-3.5 bg-gray-100 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.organizationName ? "ring-2 ring-red-500" : ""
              }`}
            />
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 sm:mb-2">
              Organization Document (Required)
            </label>

            <input
              ref={fileInputRef}
              type="file"
              name="profileImage"
              accept="image/jpeg,image/png,image/gif,image/webp,application/pdf"
              onChange={handleChange}
              className="hidden"
              id="organization-document"
            />

            <div className="border-2 border-dashed border-gray-300 rounded-lg p-3 sm:p-4 min-w-0">
              <label
                htmlFor="organization-document"
                className="flex flex-col sm:flex-row items-center justify-center gap-2 p-3 cursor-pointer hover:bg-gray-50 rounded-lg transition-colors text-center sm:text-left"
              >
                <Upload size={18} className="shrink-0 text-gray-500" />
                <span className="text-xs sm:text-sm text-gray-700 break-words max-w-full">
                  {formData.profileImage
                    ? "Change document"
                    : "Upload document (Image/PDF, max 5MB)"}
                </span>
              </label>

              {formData.profileImage && (
                <div className="mt-3 flex items-center justify-between p-2 bg-gray-50 rounded">
                  <span className="text-sm truncate flex-1">
                    {formData.profileImage.name}
                  </span>
                  <button
                    type="button"
                    onClick={clearImage}
                    className="text-red-600 hover:text-red-800 p-1"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}

              {/* ✅ REQUIRED ERROR */}
              {errors.profileImage && (
                <p className="text-red-500 text-sm mt-2">
                  {errors.profileImage}
                </p>
              )}
            </div>

            <p className="mt-1 text-xs text-gray-500">
              Upload scanned form (JPEG, PNG, or PDF). Max 5MB.
            </p>
          </div>
        </>
      )}

      <div>
        <input
          type={isSignUp ? "email" : "text"}
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder={
            isSignUp ? "example@gmail.com" : "Email or username"
          }
          autoComplete={isSignUp ? "email" : "username"}
          className={`w-full min-w-0 max-w-full px-3 sm:px-4 py-3 sm:py-3.5 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-base ${
            errors.email ? "ring-2 ring-red-500" : ""
          }`}
          aria-label={isSignUp ? "Email address" : "Email or username"}
          aria-invalid={errors.email ? "true" : "false"}
        />
        {errors.email && (
          <p className="text-red-500 text-sm mt-1">{errors.email}</p>
        )}
      </div>

      <div className="relative">
        <input
          type={showPassword ? "text" : "password"}
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Password"
          className={`w-full min-w-0 max-w-full px-3 sm:px-4 py-3 sm:py-3.5 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all pr-12 sm:pr-14 text-base ${
            errors.password ? "ring-2 ring-red-500" : ""
          }`}
          aria-label="Password"
          aria-invalid={errors.password ? "true" : "false"}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors p-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
        {errors.password && (
          <p className="text-red-500 text-sm mt-1">{errors.password}</p>
        )}
      </div>

      {isSignUp && formData.password && (
        <div className="mt-2 text-sm bg-white p-3 sm:p-4 rounded-lg border border-gray-200 min-w-0 overflow-hidden">
          {(() => {
            const rules = validatePasswordRules(formData.password);
            const strength = getPasswordStrength(rules);
            return (
              <>
                <div className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:items-center mb-2">
                  <span className="text-gray-600 font-medium text-xs sm:text-sm">
                    Password strength
                  </span>
                  <span
                    className={`font-semibold text-xs sm:text-sm shrink-0 ${strength.color.replace("bg-", "text-")}`}
                  >
                    {strength.label}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mb-3 min-w-0">
                  <div
                    className={`${strength.color} ${strength.width} h-2 rounded-full transition-all duration-300 max-w-full`}
                  ></div>
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-gray-600 text-[11px] sm:text-xs">
                  <li className="flex items-start gap-2 min-w-0">
                    {rules.length ? (
                      <span className="text-green-500">✔</span>
                    ) : (
                      <span className="text-gray-300">✖</span>
                    )}
                    Min 12 characters
                  </li>
                  <li className="flex items-start gap-2 min-w-0">
                    {rules.upper ? (
                      <span className="text-green-500">✔</span>
                    ) : (
                      <span className="text-gray-300">✖</span>
                    )}
                    One uppercase letter
                  </li>
                  <li className="flex items-start gap-2 min-w-0">
                    {rules.lower ? (
                      <span className="text-green-500">✔</span>
                    ) : (
                      <span className="text-gray-300">✖</span>
                    )}
                    One lowercase letter
                  </li>
                  <li className="flex items-start gap-2 min-w-0">
                    {rules.number ? (
                      <span className="text-green-500">✔</span>
                    ) : (
                      <span className="text-gray-300">✖</span>
                    )}
                    One number
                  </li>
                  <li className="flex items-start gap-2 min-w-0">
                    {rules.special ? (
                      <span className="text-green-500">✔</span>
                    ) : (
                      <span className="text-gray-300">✖</span>
                    )}
                    One special character
                  </li>
                </ul>
              </>
            );
          })()}
        </div>
      )}

      {isSignUp && (
        <div className="relative">
          <input
            type={showConfirmPassword ? "text" : "password"}
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Confirm Password"
            className={`w-full min-w-0 max-w-full px-3 sm:px-4 py-3 sm:py-3.5 bg-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all pr-12 sm:pr-14 text-base ${
              errors.confirmPassword ? "ring-2 ring-red-500" : ""
            }`}
            aria-label="Confirm password"
            aria-invalid={errors.confirmPassword ? "true" : "false"}
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors p-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label={showConfirmPassword ? "Hide password" : "Show password"}
          >
            {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
          {errors.confirmPassword && (
            <p className="text-red-500 text-sm mt-1">
              {errors.confirmPassword}
            </p>
          )}
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg min-w-0">
          <p className="text-red-600 text-sm break-words">{error}</p>
        </div>
      )}

      {successMessage && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg min-w-0">
          <p className="text-green-600 text-sm break-words">{successMessage}</p>
        </div>
      )}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={isLoading}
        className="w-full min-w-0 bg-blue-500 text-white py-3 sm:py-3.5 rounded-lg font-semibold hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-base min-h-[48px] sm:min-h-[44px]"
        aria-label={isSignUp ? "Sign up" : "Sign in"}
      >
        {isLoading ? (
          <span className="flex items-center justify-center">
            <LoadingSpinner size="sm" className="mr-2" />
            "Processing..."
          </span>
        ) : isSignUp ? (
          "Sign-up"
        ) : (
          "Log-in"
        )}
      </button>

      <div className="text-center mt-5 sm:mt-6 px-1">
        <p className="text-sm text-gray-600 break-words">
          {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
          <button
            type="button"
            onClick={() => {
              onToggleMode();
              clearError();
              setErrors({});
            }}
            className="underline text-blue-600 hover:text-blue-800 transition-colors font-semibold text-base inline py-1 min-h-[44px] sm:min-h-0"
          >
            {isSignUp ? "Log-in" : "Sign-up"}
          </button>
        </p>
      </div>
    </div>
  );
};

export default AuthForm;
