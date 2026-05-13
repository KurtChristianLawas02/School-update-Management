import { AppError } from "../middleware/errors.js";
import { organizationRepository } from "../repositories/organizationRepository.js";
import { userRepository } from "../repositories/userRepository.js";
import type { RequestUser } from "../types/auth.js";
import { sanitizePagination } from "../utils/http.js";

export const userService = {
  async list(query: any) {
    const { page, limit, offset } = sanitizePagination(query.page, query.limit);
    let users = await userRepository.list(limit, offset, query.role);
    if (query.search) {
      const s = String(query.search).toLowerCase();
      users = users.filter((u) => u.name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s));
    }
    return {
      users: users.map((u) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role,
        organizationId: u.organization_id,
        createdAt: u.created_at,
        updatedAt: u.updated_at,
      })),
      pagination: { page, limit, total: users.length },
    };
  },

  async getById(id: string) {
    const user = await userRepository.findById(id);
    if (!user) throw new AppError("NOT_FOUND", "User not found", 404);
    const organization = user.organization_id ? await organizationRepository.findById(user.organization_id) : null;
    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        organizationId: user.organization_id,
        createdAt: user.created_at,
        updatedAt: user.updated_at,
        organization,
      },
    };
  },

  async update(admin: RequestUser, id: string, input: any) {
    if (admin.id === id) {
      // preserve existing guard for deletes only; updates allowed
    }
    const existing = await userRepository.findById(id);
    if (!existing) throw new AppError("NOT_FOUND", "User not found", 404);

    const updateData: any = {};
    if (input.name !== undefined) updateData.name = input.name;
    if (input.email !== undefined) updateData.email = input.email;
    if (input.role !== undefined) updateData.role = input.role;
    if (input.organizationId !== undefined) updateData.organization_id = input.organizationId;

    if (!Object.keys(updateData).length) throw new AppError("BAD_REQUEST", "No valid fields to update", 400);
    const updated = await userRepository.update(id, updateData);
    return {
      message: "User updated successfully",
      user: {
        id: updated!.id,
        email: updated!.email,
        name: updated!.name,
        role: updated!.role,
        organizationId: updated!.organization_id,
        createdAt: updated!.created_at,
        updatedAt: updated!.updated_at,
      },
    };
  },

  async remove(admin: RequestUser, id: string) {
    if (admin.id === id) throw new AppError("BAD_REQUEST", "You cannot delete your own account", 400);
    const existing = await userRepository.findById(id);
    if (!existing) throw new AppError("NOT_FOUND", "User not found", 404);
    await userRepository.delete(id);
    return { message: "User deleted successfully" };
  },

  async userPosts(id: string, query: any) {
    const user = await userRepository.findById(id);
    if (!user) throw new AppError("NOT_FOUND", "User not found", 404);
    const { page, limit, offset } = sanitizePagination(query.page, query.limit);
    const posts = await userRepository.userPosts(id, limit, offset);
    const filtered = query.status ? posts.filter((p: any) => p.status === query.status) : posts;
    return { posts: filtered, pagination: { page, limit, total: filtered.length } };
  },

  async userEvents(id: string, query: any) {
    const user = await userRepository.findById(id);
    if (!user) throw new AppError("NOT_FOUND", "User not found", 404);
    const { page, limit, offset } = sanitizePagination(query.page, query.limit);
    const events = await userRepository.userEvents(id, limit, offset);
    const filtered = query.status ? events.filter((e: any) => e.status === query.status) : events;
    return { events: filtered, pagination: { page, limit, total: filtered.length } };
  },

  async stats(id: string) {
    const user = await userRepository.findById(id);
    if (!user) throw new AppError("NOT_FOUND", "User not found", 404);
    const posts = await userRepository.userPosts(id, 1000, 0);
    const events = await userRepository.userEvents(id, 1000, 0);
    const stats = {
      totalPosts: posts.length,
      publishedPosts: posts.filter((p: any) => p.status === "published").length,
      draftPosts: posts.filter((p: any) => p.status === "draft").length,
      totalEvents: events.length,
      publishedEvents: events.filter((e: any) => e.status === "published").length,
      draftEvents: events.filter((e: any) => e.status === "draft").length,
      totalViews: posts.reduce((sum: number, p: any) => sum + (p.views || 0), 0),
      totalLikes: posts.reduce((sum: number, p: any) => sum + (p.likes || 0), 0),
      totalAttendees: events.reduce((sum: number, e: any) => sum + (e.attendees || 0), 0),
    };
    return { stats };
  },

  async bulkDelete(admin: RequestUser, userIds: string[]) {
    if (!Array.isArray(userIds) || userIds.length === 0) {
      throw new AppError("BAD_REQUEST", "User IDs array is required", 400);
    }
    if (userIds.includes(admin.id)) throw new AppError("BAD_REQUEST", "You cannot delete your own account", 400);
    const deletedCount = await userRepository.bulkDelete(userIds);
    return { message: `${deletedCount} users deleted successfully`, deletedCount };
  },
};

