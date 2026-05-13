// ─────────────────────────────────────────────────────────────────────────────
// Shared envelope types (mirrors v2/backend/src/types/api.ts)
// ─────────────────────────────────────────────────────────────────────────────

export type ApiSuccess<T> = { success: true; data: T };
export type ApiError = {
  success: false;
  error: { code: string; message: string; details?: unknown };
};
export type ApiResponse<T> = ApiSuccess<T> | ApiError;

export type Pagination = { page: number; limit: number; total: number };

// ─────────────────────────────────────────────────────────────────────────────
// Domain enums
// ─────────────────────────────────────────────────────────────────────────────

export type UserRole = "admin" | "organization";
export type OrgStatus = "pending" | "approved" | "rejected";
export type EventCategory = "event" | "deadline" | "activity";
export type LocationType = "upperGym" | "lowerGym" | "auditorium" | "gaisanoBldg";
export type EventStatus = "published" | "draft";
export type PostStatus = "draft" | "published" | "scheduled";

// ─────────────────────────────────────────────────────────────────────────────
// Resource DTOs (what the API returns)
// ─────────────────────────────────────────────────────────────────────────────

export interface UserDto {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  organizationId: string | null;
  createdAt: string;
  updatedAt: string;
  organization?: OrganizationDto | null;
}

export interface OrganizationDto {
  id: string;
  name: string;
  email: string;
  description: string | null;
  contactPerson: string | null;
  phone: string | null;
  address: string | null;
  website: string | null;
  industry: string | null;
  employeeCount: number;
  status: OrgStatus;
  createdAt: string;
  updatedAt: string;
  stats?: OrgStats;
}

export interface OrgStats {
  postCount: number;
  eventCount: number;
  memberCount: number;
}

export interface EventDto {
  id: string;
  title: string;
  description: string | null;
  date: string;
  time: string | null;
  location: string | null;
  locationType: LocationType | null;
  category: EventCategory;
  createdBy: string;
  organizationId: string | null;
  isPublic: boolean;
  status: EventStatus;
  color: string | null;
  attendees: number;
  createdAt: string;
  updatedAt: string;
  createdByName?: string;
  organizationName?: string | null;
}

export interface EventStats {
  totalEvents: number;
  publishedEvents: number;
  draftEvents: number;
  publicEvents: number;
  totalAttendees: number;
  upcomingEvents: number;
}

export interface PostDto {
  id: string;
  title: string;
  content: string;
  authorId: string;
  organizationId: string | null;
  status: PostStatus;
  category: string | null;
  categories: string[];
  scheduledFor: string | null;
  featured: boolean;
  views: number;
  likes: number;
  comments: number;
  media: string[];
  description: string | null;
  image: string | null;
  location: string | null;
  time: string | null;
  createdAt: string;
  updatedAt: string;
  author?: string;
  organization?: string | null;
}

export interface PostStats {
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  scheduledPosts: number;
  totalViews: number;
  totalLikes: number;
  featuredPosts: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Request / body types
// ─────────────────────────────────────────────────────────────────────────────

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  role: UserRole;
  organizationName?: string;
}

export interface UpdateMeRequest {
  name?: string;
  email?: string;
  password?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface CreateEventRequest {
  title: string;
  description?: string;
  date: string;          // YYYY-MM-DD
  time?: string;         // HH:mm
  location?: string;
  locationType?: LocationType;
  category: EventCategory;
  isPublic?: boolean;
  status?: EventStatus;
  color?: string;        // #RRGGBB
  attendees?: number;
}

export type UpdateEventRequest = Partial<CreateEventRequest>;

export interface ListEventsQuery {
  page?: number;
  limit?: number;
  status?: EventStatus;
  category?: EventCategory;
  locationType?: LocationType;
  createdBy?: string;
  organizationId?: string;
  isPublic?: boolean;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}

export interface CalendarQuery {
  startDate: string;
  endDate: string;
}

export interface CreatePostRequest {
  title: string;
  content: string;
  status?: PostStatus;
  category?: string;
  categories?: string[];
  scheduledFor?: string;
  featured?: boolean;
  description?: string;
  image?: string;
  media?: string[];
  location?: string;
  time?: string;
}

export type UpdatePostRequest = Partial<CreatePostRequest>;

export interface ListPostsQuery {
  page?: number;
  limit?: number;
  status?: PostStatus;
  category?: string;
  featured?: boolean;
  authorId?: string;
  organizationId?: string;
  search?: string;
}

export interface CreateOrganizationRequest {
  name: string;
  email: string;
  description?: string;
  contactPerson?: string;
  phone?: string;
  address?: string;
  website?: string;
  industry?: string;
  employeeCount?: number;
}

export type UpdateOrganizationRequest = Partial<CreateOrganizationRequest> & {
  status?: OrgStatus;
};

export interface ListOrganizationsQuery {
  page?: number;
  limit?: number;
  status?: OrgStatus;
  search?: string;
}

export interface ListUsersQuery {
  page?: number;
  limit?: number;
  role?: UserRole;
  search?: string;
}

export interface UpdateUserRequest {
  name?: string;
  email?: string;
  role?: UserRole;
  organizationId?: string | null;
}

export interface BulkDeleteRequest {
  ids: string[];
}

// ─────────────────────────────────────────────────────────────────────────────
// Typed API response shapes (what data contains for each endpoint)
// ─────────────────────────────────────────────────────────────────────────────

export interface AuthLoginData {
  user: UserDto;
  token: string;
}

export interface AuthRegisterAdminData {
  user: UserDto;
  token: string;
}

export interface AuthRegisterOrgData {
  user: UserDto;
  organization: OrganizationDto;
}

export interface AuthMeData {
  user: UserDto;
}

export interface EventListData {
  events: EventDto[];
  pagination: Pagination;
}

export interface EventData {
  event: EventDto;
}

export interface EventStatsData {
  stats: EventStats;
}

export interface AttendData {
  attendees: number;
  message: string;
}

export interface PostListData {
  posts: PostDto[];
  pagination: Pagination;
}

export interface PostData {
  post: PostDto;
}

export interface PostStatsData {
  stats: PostStats;
}

export interface OrgListData {
  organizations: OrganizationDto[];
  pagination: Pagination;
}

export interface OrgData {
  organization: OrganizationDto;
}

export interface UserListData {
  users: UserDto[];
  pagination: Pagination;
}

export interface UserData {
  user: UserDto;
}

export interface BulkDeleteData {
  deletedCount: number;
  message: string;
}

export interface HealthData {
  status: string;
  timestamp: string;
  uptime: number;
  environment: string;
}

export interface UploadImageData {
  filename: string;
  url: string;
}
