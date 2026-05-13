# Photo Upload Audit & Fix Report

## 1️⃣ Photo Upload Debugging

### ❌ Problems Identified

| Issue | Location | Explanation |
|-------|----------|-------------|
| **No actual upload** | `CreateEditPostModal.jsx` | Media files were stored in state as `File` objects and passed to `onSubmit`. When sent as JSON (or persisted to localStorage), `File` objects do not serialize—images were never uploaded. |
| **Non-functional buttons** | `CreatePostModal.jsx` (lines 88–96) | "Upload Image" and "Attach File" had no `onClick`, no file input, and no API call. They were UI-only. |
| **Backend returned relative URL** | `backend/routes/posts.js` | Upload endpoint returned `url: \`/uploads/${filename}\``. Post validation used `Joi.string().uri()`, which requires a full URI (e.g. `http://...`), so create/update could fail validation. |
| **Upload route not role-protected** | `backend/routes/posts.js` | `/upload-image` was behind `authenticate` but not `adminOrOrganization`, unlike `POST /` for creating posts. |
| **Post create ignored `media`** | `postController.js`, `Post.js` | `createPost` did not read `media` from `req.body`; `Post.create()` INSERT did not include the `media` column, so multiple image URLs were never saved. |
| **Validation too strict for image** | `backend/middleware/validation.js` | `image: Joi.string().uri()` rejected relative paths; no `media` array in post/updatePost schemas. |

### ✅ Fixes Applied

- **Backend**
  - **Upload route** (`backend/routes/posts.js`): Added `adminOrOrganization`, return full URL: `url: \`${baseUrl}/uploads/${req.file.filename}\`` (using `API_BASE_URL` or `req.protocol` + host).
  - **Post create** (`postController.js`): Read `media` from `req.body`, normalize to array, pass to `Post.create`.
  - **Post model** (`backend/models/Post.js`): Include `media` in INSERT and in `create()` parameters.
  - **Validation** (`backend/middleware/validation.js`): `image` as `Joi.string().max(500).optional()`, add `media: Joi.array().items(Joi.string().max(500))` to post and updatePost schemas.

- **Frontend**
  - **CreateEditPostModal**: Before submit, upload each `File` in `formData.media` via `postsAPI.uploadImage(file)`, collect URLs, then call `onSubmit` with `image: firstUrl`, `media: [urls]`. Added client-side type/size checks (5MB, image types), loading/error state, and accessible labels/feedback.
  - **CreatePostModal**: Replaced dead buttons with a real file input: upload on select via `postsAPI.uploadImage`, store URL in `formData.image`, pass to `onSubmit`. Removed unused "Attach File" and `FileText` import.
  - **PostCard**: Show post image when `post.image` or `post.media[0]` exists (thumbnail with aspect ratio).

- **API** (`src/utils/api.js`): Already correct—`FormData` body removes `Content-Type` so browser sets multipart boundary; `postsAPI.uploadImage(file)` uses FormData and is used by both modals.

---

## 2️⃣ Code Removed / Simplified

### 🧹 Removed or Simplified

| Item | Location | Reason |
|------|----------|--------|
| Fake "Simulate API call" delay | `OrganizationDashboard.jsx` | `await new Promise((resolve) => setTimeout(resolve, 1000))` added 1s delay with no real API. Removed so create/update feels instant when using local store. |
| Non-functional "Upload Image" / "Attach File" buttons | `CreatePostModal.jsx` | Replaced with a single working image upload (file input + `postsAPI.uploadImage`). |
| Unused `FileText` and `Image as ImageIcon` imports | `CreatePostModal.jsx` | Buttons that used them were removed; only `Send`, `Upload`, `X` are used now. |
| Implicit submission of `File` objects | `CreateEditPostModal.jsx` | No longer sending `File` in payload; files are uploaded first, only URLs are submitted. |

### Redundant but Left in Place

- **postStore (Zustand)**  
  Create/update still go through the store when dashboards use local state. The modal now sends URLs, so the store persists valid `image`/`media` strings. No change needed for redundancy.
- **Backend `uploadMultiple` / `uploadFields`**  
  Not used by current post routes (only `uploadSingle("image")` is). Kept for possible future multi-file or field-specific uploads.

---

## 3️⃣ Design & UX

### 🎨 Improvements Made

- **CreateEditPostModal**
  - File input: `accept="image/jpeg,image/png,image/gif,image/webp"` (no generic `image/*` or video).
  - Client validation: type and 5MB limit with clear error messages.
  - Upload state: "Uploading images..." and disabled submit while uploading.
  - Error feedback: red alert with icon for upload or validation errors.
  - Accessibility: `aria-describedby`, `aria-label` on remove, `role="alert"` for errors.
  - Display of existing media: show filename for both `File` and URL (e.g. `url.split("/").pop()`).

- **CreatePostModal**
  - Single cover image: optional, with "Upload image" / "Change image" and remove.
  - Same type/size validation and error display.
  - Disabled submit during upload; hint text for max size and types.

- **PostCard**
  - Optional thumbnail when `post.image` or `post.media[0]` exists (aspect ratio, max height, object-cover).

### 🎨 Further Suggestions

- **Success toast**  
  After successful create/update, show a short “Post saved” (or “Image uploaded”) toast instead of only closing the modal.
- **Upload progress**  
  For multiple images in CreateEditPostModal, show “Uploading 2/5…” or a progress bar if the backend supports progress later.
- **Preview before submit**  
  In CreateEditPostModal, show small image previews (object URLs) for selected files before upload.
- **Mobile**  
  Ensure file input and buttons have min touch target (e.g. 44px); current padding and layout are already responsive.
- **Contrast**  
  Error text uses `text-red-600`/`bg-red-50`; ensure contrast meets WCAG AA where used.

---

## 4️⃣ Security & Performance

### 🔐 Security

- **Upload route**  
  Now protected with `adminOrOrganization` (same as post create).
- **File type**  
  Backend multer `fileFilter` allows only specific MIME types; frontend restricts to image types and 5MB.
- **Filename**  
  Backend uses `file.fieldname + "-" + uniqueSuffix + ext` (no user-controlled filename in path).
- **Validation**  
  Post create/update validate `image` and `media` as strings/arrays of strings (no raw file data in body).

**Recommendations**

- Consider validating file magic bytes (e.g. `file-type` or similar) on the server in addition to MIME.
- If uploads are user-facing, consider scanning for malware or restricting to a CDN/storage with checks.
- Ensure `UPLOAD_PATH` is outside public web root or that only intended filenames are served; current `express.static("uploads")` is fine if upload dir contains only server-generated names.

### ⚡ Performance

- **Single upload per request**  
  Current design: one image per `POST /posts/upload-image`. Multiple images = multiple requests before create. Acceptable for moderate use; for many images, consider a multi-file endpoint or batch upload.
- **Body parser**  
  Backend uses `express.json({ limit: "10mb" })`; multer limit is 5MB per file. Kept as-is.
- **Static files**  
  `app.use("/uploads", express.static(...))` is efficient for serving uploaded files; for high traffic, consider a CDN or object storage later.

---

## File Change Summary

| File | Changes |
|------|---------|
| `backend/routes/posts.js` | Upload route: `adminOrOrganization`, return full URL. |
| `backend/controllers/postController.js` | `createPost`: read and pass `media`. |
| `backend/models/Post.js` | `create()`: add `media` to INSERT. |
| `backend/middleware/validation.js` | Post/updatePost: `image` string max 500, add `media` array. |
| `src/components/organization/CreateEditPostModal.jsx` | Upload files via API before submit; validation; errors; a11y. |
| `src/components/organization/CreatePostModal.jsx` | Working image upload; remove dead buttons/imports. |
| `src/components/organization/PostCard.jsx` | Show image/thumbnail when `post.image` or `post.media[0]`. |
| `src/pages/OrganizationDashboard.jsx` | Removed fake 1s delay in create/update post. |

No changes to `backend/middleware/upload.js` logic (error handling already returns correctly). No changes to `src/utils/api.js` (FormData handling already correct).
