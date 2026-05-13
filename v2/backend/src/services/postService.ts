import { AppError } from "../middleware/errors.js";
import { postRepository, type PostRow } from "../repositories/postRepository.js";
import type { RequestUser } from "../types/auth.js";
import { sanitizePagination } from "../utils/http.js";

function jsonArray(value: unknown): unknown[] {
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return [];
    }
  }
  if (Array.isArray(value)) return value;
  return [];
}

function toDto(row: PostRow) {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    authorId: row.author_id,
    organizationId: row.organization_id,
    status: row.status,
    category: row.category,
    categories: jsonArray(row.categories),
    scheduledFor: row.scheduled_for,
    featured: row.featured,
    views: row.views,
    likes: row.likes,
    comments: row.comments,
    media: jsonArray(row.media),
    description: row.description,
    image: row.image,
    location: row.location,
    time: row.time,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    author: row.author_name,
    organization: row.organization_name,
  };
}

function assertOwnerOrAdmin(post: PostRow, actor: RequestUser) {
  if (post.author_id !== actor.id && actor.role !== "admin") {
    throw new AppError("FORBIDDEN", "You can only modify your own posts", 403);
  }
}

export const postService = {
  async listAll(query: any) {
    const { page, limit, offset } = sanitizePagination(query.page, query.limit);
    const { rows, total } = await postRepository.list({
      limit,
      offset,
      filters: {
        status: query.status,
        category: query.category,
        featured: query.featured,
        authorId: query.authorId,
        organizationId: query.organizationId,
        publicAudience: query.publicAudience === true,
      },
      search: query.search,
    });
    return {
      posts: rows.map(toDto),
      pagination: { page, limit, total },
    };
  },

  async listPublic(query: any) {
    return await this.listAll({ ...query, status: "published", publicAudience: true });
  },

  async featured(limit: number) {
    const { rows } = await postRepository.list({
      limit,
      offset: 0,
      filters: { status: "published", featured: true, publicAudience: true },
    });
    return { posts: rows.map(toDto) };
  },

  async stats() {
    const stats = await postRepository.stats();
    return { stats };
  },

  async getById(id: string) {
    const post = await postRepository.findById(id);
    if (!post) throw new AppError("NOT_FOUND", "Post not found", 404);
    if (post.status === "published") {
      await postRepository.incrementViews(id);
    }
    const updated = await postRepository.findById(id);
    return { post: toDto(updated!) };
  },

  async create(actor: RequestUser, input: any) {
    let organizationId: string | null = null;
    if (actor.role === "admin") {
      const raw =
        typeof input.organizationId === "string" ? input.organizationId.trim() : "";
      organizationId = raw.length > 0 ? raw : null;
    } else {
      organizationId = actor.organizationId;
      if (!organizationId) {
        throw new AppError("BAD_REQUEST", "No organization is associated with this account", 400);
      }
    }

    // Posts are always attributed to the signed-in user (admin/org). Client cannot set authorId.
    const post = await postRepository.create({
      title: input.title,
      content: input.content,
      authorId: actor.id,
      organizationId,
      status: input.status ?? "draft",
      category: input.category,
      categories: input.categories ?? [],
      scheduledFor: input.scheduledFor,
      featured: input.featured ?? false,
      description: input.description,
      image: input.image,
      media: Array.isArray(input.media) ? input.media : [],
      location: input.location,
      time: input.time,
    });
    return { message: "Post created successfully", post: toDto(post) };
  },

  async update(actor: RequestUser, id: string, input: any) {
    const post = await postRepository.findById(id);
    if (!post) throw new AppError("NOT_FOUND", "Post not found", 404);
    assertOwnerOrAdmin(post, actor);

    const updateData: any = {};
    if (input.title !== undefined) updateData.title = input.title;
    if (input.content !== undefined) updateData.content = input.content;
    if (input.status !== undefined) updateData.status = input.status;
    if (input.category !== undefined) updateData.category = input.category;
    if (input.categories !== undefined) updateData.categories = JSON.stringify(input.categories);
    if (input.scheduledFor !== undefined) updateData.scheduled_for = input.scheduledFor;
    if (input.featured !== undefined) updateData.featured = input.featured;
    if (input.description !== undefined) updateData.description = input.description;
    if (input.image !== undefined) updateData.image = input.image;
    if (input.location !== undefined) updateData.location = input.location;
    if (input.time !== undefined) updateData.time = input.time;
    if (input.media !== undefined) updateData.media = JSON.stringify(input.media);

    if (!Object.keys(updateData).length) throw new AppError("BAD_REQUEST", "No valid fields to update", 400);
    const updated = await postRepository.update(id, updateData);
    return { message: "Post updated successfully", post: toDto(updated!) };
  },

  async remove(actor: RequestUser, id: string) {
    const post = await postRepository.findById(id);
    if (!post) throw new AppError("NOT_FOUND", "Post not found", 404);
    assertOwnerOrAdmin(post, actor);
    await postRepository.delete(id);
    return { message: "Post deleted successfully" };
  },

  async publish(actor: RequestUser, id: string) {
    const post = await postRepository.findById(id);
    if (!post) throw new AppError("NOT_FOUND", "Post not found", 404);
    assertOwnerOrAdmin(post, actor);
    const updated = await postRepository.publish(id);
    return { message: "Post published successfully", post: toDto(updated!) };
  },

  async like(id: string) {
    const likes = await postRepository.incrementLikes(id);
    if (likes === null) throw new AppError("NOT_FOUND", "Post not found", 404);
    return { message: "Post liked successfully", likes };
  },

  async view(id: string) {
    const views = await postRepository.incrementViews(id);
    if (views === null) throw new AppError("NOT_FOUND", "Post not found", 404);
    return { message: "Post views incremented", views };
  },

  async bulkDelete(actor: RequestUser, postIds: string[]) {
    if (!Array.isArray(postIds) || postIds.length === 0) {
      throw new AppError("BAD_REQUEST", "Post IDs array is required", 400);
    }
    const deletedCount = await postRepository.bulkDelete({
      ids: postIds,
      actorId: actor.id,
      actorRole: actor.role,
    });
    return { message: `${deletedCount} posts deleted successfully`, deletedCount };
  },
};

