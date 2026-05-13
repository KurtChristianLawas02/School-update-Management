import { AppError } from "../middleware/errors.js";
import { organizationRepository } from "../repositories/organizationRepository.js";
import type { RequestUser } from "../types/auth.js";
import { sanitizePagination } from "../utils/http.js";

function toDto(org: any, stats?: any) {
  return {
    id: org.id,
    name: org.name,
    email: org.email,
    description: org.description,
    contactPerson: org.contact_person,
    phone: org.phone,
    address: org.address,
    website: org.website,
    industry: org.industry,
    employeeCount: org.employee_count,
    documentUrl: org.document_url ?? null,
    status: org.status,
    createdAt: org.created_at,
    updatedAt: org.updated_at,
    ...(stats ? { stats } : {}),
  };
}

export const organizationService = {
  async list(query: any) {
    const { page, limit, offset } = sanitizePagination(query.page, query.limit);
    const orgs = await organizationRepository.list(limit, offset, query.status, query.search);
    return {
      organizations: orgs.map((o) => toDto(o)),
      pagination: { page, limit, total: orgs.length },
    };
  },

  async pending(query: any) {
    return await this.list({ ...query, status: "pending" });
  },

  async approved(query: any) {
    return await this.list({ ...query, status: "approved" });
  },

  async search(searchTerm: string, query: any) {
    if (!searchTerm) throw new AppError("BAD_REQUEST", "Search term is required", 400);
    return await this.list({ ...query, search: searchTerm });
  },

  async getById(id: string) {
    const org = await organizationRepository.findById(id);
    if (!org) throw new AppError("NOT_FOUND", "Organization not found", 404);
    const stats = await organizationRepository.stats(id);
    return { organization: toDto(org, stats) };
  },

  async create(input: any) {
    const existing = await organizationRepository.findByEmail(input.email);
    if (existing) throw new AppError("CONFLICT", "Organization with this email already exists", 409);
    const org = await organizationRepository.create({
      name: input.name,
      email: input.email,
      description: input.description,
      contactPerson: input.contactPerson,
      phone: input.phone,
      address: input.address,
      website: input.website,
      industry: input.industry,
      employeeCount: input.employeeCount,
      status: "pending",
    });
    return { message: "Organization created successfully", organization: toDto(org) };
  },

  async update(actor: RequestUser, id: string, input: any) {
    const org = await organizationRepository.findById(id);
    if (!org) throw new AppError("NOT_FOUND", "Organization not found", 404);
    if (actor.organizationId !== id && actor.role !== "admin") {
      throw new AppError("FORBIDDEN", "You can only update your own organization", 403);
    }

    const updateData: any = {};
    if (input.name !== undefined) updateData.name = input.name;
    if (input.email !== undefined) updateData.email = input.email;
    if (input.description !== undefined) updateData.description = input.description;
    if (input.contactPerson !== undefined) updateData.contact_person = input.contactPerson;
    if (input.phone !== undefined) updateData.phone = input.phone;
    if (input.address !== undefined) updateData.address = input.address;
    if (input.website !== undefined) updateData.website = input.website;
    if (input.industry !== undefined) updateData.industry = input.industry;
    if (input.employeeCount !== undefined) updateData.employee_count = input.employeeCount;
    if (input.status !== undefined && actor.role === "admin") updateData.status = input.status;

    if (!Object.keys(updateData).length) throw new AppError("BAD_REQUEST", "No valid fields to update", 400);
    const updated = await organizationRepository.update(id, updateData);
    return { message: "Organization updated successfully", organization: toDto(updated!) };
  },

  async approve(id: string) {
    const updated = await organizationRepository.update(id, { status: "approved" });
    if (!updated) throw new AppError("NOT_FOUND", "Organization not found", 404);
    return { message: "Organization approved successfully", organization: toDto(updated) };
  },

  async reject(id: string) {
    const updated = await organizationRepository.update(id, { status: "rejected" });
    if (!updated) throw new AppError("NOT_FOUND", "Organization not found", 404);
    return { message: "Organization rejected successfully", organization: toDto(updated) };
  },

  async remove(actor: RequestUser, id: string) {
    const org = await organizationRepository.findById(id);
    if (!org) throw new AppError("NOT_FOUND", "Organization not found", 404);
    if (actor.organizationId !== id && actor.role !== "admin") {
      throw new AppError("FORBIDDEN", "You can only delete your own organization", 403);
    }
    await organizationRepository.delete(id);
    return { message: "Organization deleted successfully" };
  },

  async users(id: string, query: any) {
    const org = await organizationRepository.findById(id);
    if (!org) throw new AppError("NOT_FOUND", "Organization not found", 404);
    const { page, limit, offset } = sanitizePagination(query.page, query.limit);
    const users = await organizationRepository.orgUsers(id, limit, offset);
    return { users, pagination: { page, limit, total: users.length } };
  },

  async posts(id: string, query: any) {
    const org = await organizationRepository.findById(id);
    if (!org) throw new AppError("NOT_FOUND", "Organization not found", 404);
    const { page, limit, offset } = sanitizePagination(query.page, query.limit);
    let posts = await organizationRepository.orgPosts(id, limit, offset);
    if (query.status) posts = posts.filter((p: any) => p.status === query.status);
    return { posts, pagination: { page, limit, total: posts.length } };
  },

  async events(id: string, query: any) {
    const org = await organizationRepository.findById(id);
    if (!org) throw new AppError("NOT_FOUND", "Organization not found", 404);
    const { page, limit, offset } = sanitizePagination(query.page, query.limit);
    let events = await organizationRepository.orgEvents(id, limit, offset);
    if (query.status) events = events.filter((e: any) => e.status === query.status);
    return { events, pagination: { page, limit, total: events.length } };
  },

  async stats(id: string) {
    const org = await organizationRepository.findById(id);
    if (!org) throw new AppError("NOT_FOUND", "Organization not found", 404);
    const stats = await organizationRepository.stats(id);
    return { stats };
  },

  async bulkDelete(ids: string[]) {
    if (!Array.isArray(ids) || ids.length === 0) throw new AppError("BAD_REQUEST", "Organization IDs array is required", 400);
    const deletedCount = await organizationRepository.bulkDelete(ids);
    return { message: `${deletedCount} organizations deleted successfully`, deletedCount };
  },
};

