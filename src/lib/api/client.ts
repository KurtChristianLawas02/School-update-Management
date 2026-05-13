/// <reference types="vite/client" />

/**
 * Typed API client for the Capstone v2 backend.
 *
 * Usage:
 *   import { authApi, eventsApi } from "@/lib/api/client";
 *   const { data } = await authApi.login({ email, password });
 */

import type {
  ApiSuccess,
  ApiResponse,
  Pagination,
  // Auth
  LoginRequest,
  RegisterRequest,
  UpdateMeRequest,
  ChangePasswordRequest,
  AuthLoginData,
  AuthRegisterAdminData,
  AuthRegisterOrgData,
  AuthMeData,
  // Events
  CreateEventRequest,
  UpdateEventRequest,
  ListEventsQuery,
  CalendarQuery,
  EventListData,
  EventData,
  EventStatsData,
  AttendData,
  // Posts
  CreatePostRequest,
  UpdatePostRequest,
  ListPostsQuery,
  PostListData,
  PostData,
  PostStatsData,
  UploadImageData,
  // Organizations
  CreateOrganizationRequest,
  UpdateOrganizationRequest,
  ListOrganizationsQuery,
  OrgListData,
  OrgData,
  // Users
  UpdateUserRequest,
  ListUsersQuery,
  UserListData,
  UserData,
  BulkDeleteRequest,
  BulkDeleteData,
  HealthData,
} from "./types";

// ─────────────────────────────────────────────────────────────────────────────
// Error
// ─────────────────────────────────────────────────────────────────────────────

export class ApiClientError extends Error {
  public readonly code: string;
  public readonly status: number;
  public readonly details?: unknown;

  constructor(code: string, message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiClientError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Core fetch wrapper
// ─────────────────────────────────────────────────────────────────────────────

const BASE_URL = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:5000/api";

function getToken(): string | null {
  try {
    const raw = localStorage.getItem("auth-storage");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { state?: { token?: string } };
    return parsed?.state?.token ?? null;
  } catch {
    return null;
  }
}

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: RequestInit["body"] | Record<string, unknown>;
  params?: Record<string, string | number | boolean | undefined | null>;
};

async function request<T>(
  path: string,
  opts: RequestOptions = {}
): Promise<ApiSuccess<T>> {
  const { body, params, headers: extraHeaders, ...rest } = opts;

  // Build URL with query params
  let url = `${BASE_URL}${path}`;
  if (params) {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
    }
    const s = qs.toString();
    if (s) url += `?${s}`;
  }

  const token = getToken();
  const isFormData = body instanceof FormData;

  const headers: HeadersInit = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(extraHeaders ?? {}),
  };

  const response = await fetch(url, {
    ...rest,
    headers,
    body: isFormData
      ? (body as FormData)
      : body !== undefined
      ? JSON.stringify(body)
      : undefined,
  });

  const json = (await response.json()) as ApiResponse<T>;

  if (!json.success) {
    throw new ApiClientError(
      json.error.code,
      json.error.message,
      response.status,
      json.error.details
    );
  }

  return json;
}

// Convenience shorthands
const get = <T>(path: string, params?: RequestOptions["params"]) =>
  request<T>(path, { method: "GET", params });

const post = <T>(path: string, body?: Record<string, unknown> | FormData) =>
  request<T>(path, { method: "POST", body: body as RequestOptions["body"] });

const put = <T>(path: string, body?: Record<string, unknown>) =>
  request<T>(path, { method: "PUT", body: body as RequestOptions["body"] });

const del = <T>(path: string) => request<T>(path, { method: "DELETE" });

// ─────────────────────────────────────────────────────────────────────────────
// Health
// ─────────────────────────────────────────────────────────────────────────────

/** Check backend liveness */
export const healthApi = {
  check: () =>
    fetch(`${BASE_URL.replace(/\/api$/, "")}/health`).then(
      (r) => r.json() as Promise<HealthData>
    ),
};

// ─────────────────────────────────────────────────────────────────────────────
// Auth
// ─────────────────────────────────────────────────────────────────────────────

export const authApi = {
  login: (body: LoginRequest) => post<AuthLoginData>("/auth/login", body as unknown as Record<string, unknown>),
  register: (body: RegisterRequest) => post<AuthRegisterAdminData | AuthRegisterOrgData>("/auth/register", body as unknown as Record<string, unknown>),
  me: () => get<AuthMeData>("/auth/me"),
  updateMe: (body: UpdateMeRequest) => put<{ user: AuthMeData["user"] }>("/auth/me", body as Record<string, unknown>),
  logout: () => post<{ message: string }>("/auth/logout"),
  changePassword: (body: ChangePasswordRequest) =>
    post<{ message: string }>("/auth/change-password", body as unknown as Record<string, unknown>),
  refreshToken: () => post<{ token: string }>("/auth/refresh-token"),
};

// ─────────────────────────────────────────────────────────────────────────────
// Events
// ─────────────────────────────────────────────────────────────────────────────

type EventParams = Record<string, string | number | boolean | undefined | null>;

function eventQueryParams(q: ListEventsQuery): EventParams {
  return {
    page: q.page,
    limit: q.limit,
    status: q.status,
    category: q.category,
    locationType: q.locationType,
    createdBy: q.createdBy,
    organizationId: q.organizationId,
    isPublic: q.isPublic,
    dateFrom: q.dateFrom,
    dateTo: q.dateTo,
    search: q.search,
  };
}

export const eventsApi = {
  /** Public paginated list */
  listPublic: (q?: Pick<ListEventsQuery, "page" | "limit" | "category" | "search">) =>
    get<EventListData>("/events/public", q as EventParams),

  /** Upcoming published public events */
  upcoming: (limit?: number) => get<{ events: EventListData["events"] }>("/events/upcoming", { limit }),

  /** Calendar slice (startDate / endDate required) */
  calendar: (q: CalendarQuery) => get<{ events: EventListData["events"] }>("/events/calendar", q as unknown as EventParams),

  /** Aggregate stats */
  stats: () => get<EventStatsData>("/events/stats"),

  /** Authenticated list with full filter + search */
  list: (q?: ListEventsQuery) => get<EventListData>("/events", eventQueryParams(q ?? {})),

  /** Bulk delete */
  bulkDelete: (eventIds: string[]) => post<BulkDeleteData>("/events/bulk-delete", { eventIds }),

  /** Events on a specific date */
  byDate: (date: string) => get<{ events: EventListData["events"] }>(`/events/date/${date}`),

  /** Events between two dates */
  byRange: (startDate: string, endDate: string) =>
    get<{ events: EventListData["events"] }>(`/events/range/${startDate}/${endDate}`),

  /** Events by category */
  byCategory: (category: string) => get<{ events: EventListData["events"] }>(`/events/category/${category}`),

  /** Events at a specific venue */
  byLocationType: (locationType: string) =>
    get<{ events: EventListData["events"] }>(`/events/location/${locationType}`),

  /** Events created by a user */
  byCreator: (userId: string) => get<{ events: EventListData["events"] }>(`/events/creator/${userId}`),

  /** Events owned by an org */
  byOrganization: (orgId: string) => get<{ events: EventListData["events"] }>(`/events/organization/${orgId}`),

  /** Get single event */
  getById: (id: string) => get<EventData>(`/events/${id}`),

  /** Create event (admin | organization role) */
  create: (body: CreateEventRequest) => post<EventData>("/events", body as unknown as Record<string, unknown>),

  /** Update event */
  update: (id: string, body: UpdateEventRequest) =>
    put<EventData>(`/events/${id}`, body as Record<string, unknown>),

  /** Delete event */
  remove: (id: string) => del<{ message: string }>(`/events/${id}`),

  /** Publish a draft event */
  publish: (id: string) => post<EventData>(`/events/${id}/publish`),

  /** Increment attendee count */
  attend: (id: string) => post<AttendData>(`/events/${id}/attend`),
};

// ─────────────────────────────────────────────────────────────────────────────
// Posts
// ─────────────────────────────────────────────────────────────────────────────

type PostParams = Record<string, string | number | boolean | undefined | null>;

function postQueryParams(q: ListPostsQuery): PostParams {
  return {
    page: q.page,
    limit: q.limit,
    status: q.status,
    category: q.category,
    featured: q.featured,
    authorId: q.authorId,
    organizationId: q.organizationId,
    search: q.search,
  };
}

export const postsApi = {
  listPublic: (q?: Pick<ListPostsQuery, "page" | "limit" | "category" | "search">) =>
    get<PostListData>("/posts/public", q as PostParams),

  featured: (limit?: number) => get<{ posts: PostListData["posts"] }>("/posts/featured", { limit }),

  stats: () => get<PostStatsData>("/posts/stats"),

  list: (q?: ListPostsQuery) => get<PostListData>("/posts", postQueryParams(q ?? {})),

  getById: (id: string) => get<PostData>(`/posts/${id}`),

  create: (body: CreatePostRequest) => post<PostData>("/posts", body as unknown as Record<string, unknown>),

  update: (id: string, body: UpdatePostRequest) =>
    put<PostData>(`/posts/${id}`, body as Record<string, unknown>),

  remove: (id: string) => del<{ message: string }>(`/posts/${id}`),

  publish: (id: string) => post<PostData>(`/posts/${id}/publish`),

  like: (id: string) => post<{ likes: number; message: string }>(`/posts/${id}/like`),

  view: (id: string) => post<{ views: number; message: string }>(`/posts/${id}/view`),

  bulkDelete: (postIds: string[]) => post<BulkDeleteData>("/posts/bulk-delete", { postIds }),

  uploadImage: (file: File) => {
    const formData = new FormData();
    formData.append("image", file);
    return post<UploadImageData>("/posts/upload-image", formData as unknown as Record<string, unknown>);
  },

  byAuthor: (authorId: string, q?: Pick<ListPostsQuery, "page" | "limit">) =>
    get<PostListData>(`/posts/author/${authorId}`, q as PostParams),

  byOrganization: (orgId: string, q?: Pick<ListPostsQuery, "page" | "limit">) =>
    get<PostListData>(`/posts/organization/${orgId}`, q as PostParams),
};

// ─────────────────────────────────────────────────────────────────────────────
// Organizations
// ─────────────────────────────────────────────────────────────────────────────

type OrgParams = Record<string, string | number | undefined | null>;

export const organizationsApi = {
  search: (q: string, params?: { page?: number; limit?: number }) =>
    get<OrgListData>("/organizations/search", { q, ...params } as OrgParams),

  list: (query?: ListOrganizationsQuery) =>
    get<OrgListData>("/organizations", query as OrgParams),

  pending: (query?: { page?: number; limit?: number }) =>
    get<OrgListData>("/organizations/pending", query as OrgParams),

  approved: (query?: { page?: number; limit?: number }) =>
    get<OrgListData>("/organizations/approved", query as OrgParams),

  getById: (id: string) => get<OrgData>(`/organizations/${id}`),

  create: (body: CreateOrganizationRequest) =>
    post<OrgData>("/organizations", body as unknown as Record<string, unknown>),

  update: (id: string, body: UpdateOrganizationRequest) =>
    put<OrgData>(`/organizations/${id}`, body as Record<string, unknown>),

  approve: (id: string) => put<OrgData>(`/organizations/${id}/approve`),

  reject: (id: string) => put<OrgData>(`/organizations/${id}/reject`),

  remove: (id: string) => del<{ message: string }>(`/organizations/${id}`),

  bulkDelete: (organizationIds: string[]) =>
    post<BulkDeleteData>("/organizations/bulk-delete", { organizationIds }),

  users: (id: string, q?: { page?: number; limit?: number }) =>
    get<{ users: UserListData["users"]; pagination: Pagination }>(
      `/organizations/${id}/users`,
      q as OrgParams
    ),

  posts: (id: string, q?: { page?: number; limit?: number }) =>
    get<PostListData>(`/organizations/${id}/posts`, q as OrgParams),

  events: (id: string, q?: { page?: number; limit?: number }) =>
    get<EventListData>(`/organizations/${id}/events`, q as OrgParams),

  stats: (id: string) => get<{ stats: Record<string, number> }>(`/organizations/${id}/stats`),
};

// ─────────────────────────────────────────────────────────────────────────────
// Users
// ─────────────────────────────────────────────────────────────────────────────

type UserParams = Record<string, string | number | undefined | null>;

export const usersApi = {
  list: (q?: ListUsersQuery) => get<UserListData>("/users", q as UserParams),

  getById: (id: string) => get<UserData>(`/users/${id}`),

  update: (id: string, body: UpdateUserRequest) =>
    put<UserData>(`/users/${id}`, body as Record<string, unknown>),

  remove: (id: string) => del<{ message: string }>(`/users/${id}`),

  bulkDelete: (userIds: string[]) =>
    post<BulkDeleteData>("/users/bulk-delete", { userIds }),

  posts: (id: string, q?: { page?: number; limit?: number }) =>
    get<PostListData>(`/users/${id}/posts`, q as UserParams),

  events: (id: string, q?: { page?: number; limit?: number }) =>
    get<EventListData>(`/users/${id}/events`, q as UserParams),

  stats: (id: string) => get<{ stats: Record<string, number> }>(`/users/${id}/stats`),
};

// ─────────────────────────────────────────────────────────────────────────────
// Barrel re-export
// ─────────────────────────────────────────────────────────────────────────────

export { type ApiResponse, type Pagination };
export type { BulkDeleteRequest };
