import bcrypt from "bcryptjs";
import { AppError } from "../middleware/errors.js";
import {
  organizationRepository,
  type DbOrganization,
} from "../repositories/organizationRepository.js";
import type { DbUser } from "../repositories/userRepository.js";
import { userRepository } from "../repositories/userRepository.js";
import { signToken } from "../utils/jwt.js";

function toPublicUser(user: DbUser, organization: DbOrganization | null) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    username: user.username ?? undefined,
    role: user.role,
    organizationId: user.organization_id,
    avatarUrl: user.avatar_url ?? undefined,
    organizationName: organization?.name,
    organization,
    createdAt: user.created_at,
    updatedAt: user.updated_at,
  };
}

export const authService = {
  async register(input: {
    email: string;
    password: string;
    name: string;
    role: "admin" | "organization";
    organizationName?: string;
    documentUrl?: string;
    profileMimeType?: string;
  }) {
    const existingUser = await userRepository.findByEmail(input.email);
    if (existingUser) throw new AppError("CONFLICT", "User with this email already exists", 409);

    const passwordHash = await bcrypt.hash(input.password, 12);

    if (input.role === "organization") {
      if (!input.documentUrl) {
        throw new AppError(
          "BAD_REQUEST",
          "Proof document upload is required for organization registration",
          400,
        );
      }
      const existingOrg = await organizationRepository.findByEmail(input.email);
      if (existingOrg) throw new AppError("CONFLICT", "Organization with this email already exists", 409);

      const organization = await organizationRepository.create({
        name: input.organizationName!,
        email: input.email,
        description: "",
        contactPerson: input.name,
        status: "pending",
        documentUrl: input.documentUrl,
      });

      const usernameNorm = input.name.trim().toLowerCase();
      if (!usernameNorm) {
        throw new AppError("BAD_REQUEST", "Username is required", 400);
      }
      const usernameTaken = await userRepository.findByUsername(usernameNorm);
      if (usernameTaken) {
        throw new AppError("CONFLICT", "This username is already taken", 409);
      }

      const avatarUrl =
        input.documentUrl && input.profileMimeType?.startsWith("image/")
          ? input.documentUrl
          : null;

      const user = await userRepository.create({
        email: input.email,
        passwordHash,
        name: input.name,
        role: input.role,
        organizationId: organization.id,
        username: usernameNorm,
        avatarUrl,
      });

      return {
        message:
          "Organization registration submitted for admin approval. You will be notified once approved.",
        data: {
          user: toPublicUser(user, organization),
          organization,
        },
      };
    }

    const user = await userRepository.create({
      email: input.email,
      passwordHash,
      name: input.name,
      role: input.role,
      organizationId: null,
    });

    const token = signToken({ userId: user.id, role: user.role });

    return {
      message: "Admin account created successfully",
      data: {
        user: toPublicUser(user, null),
        token,
      },
    };
  },

  async login(input: { identifier: string; password: string }) {
    const raw = input.identifier.trim();
    const user = raw.includes("@")
      ? await userRepository.findByEmail(raw)
      : await userRepository.findByUsername(raw);
    if (!user) {
      if (process.env.NODE_ENV === "development") {
        // eslint-disable-next-line no-console
        console.warn("[auth] login: no user for identifier", raw.toLowerCase());
      }
      throw new AppError("UNAUTHORIZED", "Invalid email or password", 401);
    }

    const row = user as unknown as { password?: string };
    const storedHash = user.password_hash || row.password;
    if (!storedHash) {
      if (process.env.NODE_ENV === "development") {
        // eslint-disable-next-line no-console
        console.warn("[auth] login: user row missing password_hash", user.id);
      }
      throw new AppError("UNAUTHORIZED", "Invalid email or password", 401);
    }

    const isValidPassword = await bcrypt.compare(input.password, storedHash);
    if (!isValidPassword) {
      if (process.env.NODE_ENV === "development") {
        // eslint-disable-next-line no-console
        console.warn("[auth] login: password mismatch for user", user.id);
      }
      throw new AppError("UNAUTHORIZED", "Invalid email or password", 401);
    }

    if (user.role === "organization") {
      if (!user.organization_id) {
        throw new AppError("FORBIDDEN", "Your organization registration is still pending admin approval. Please wait for approval before logging in.", 403);
      }
      const organization = await organizationRepository.findById(user.organization_id);
      if (!organization || organization.status !== "approved") {
        const message =
          organization?.status === "rejected"
            ? "Your organization account has been rejected. Contact admin."
            : "Your organization registration is still pending admin approval. Please wait for approval before logging in.";
        throw new AppError("FORBIDDEN", message, 403);
      }
    }

    const token = signToken({ userId: user.id, role: user.role });
    const organization = user.organization_id
      ? await organizationRepository.findById(user.organization_id)
      : null;

    return {
      message: "Login successful",
      data: {
        user: toPublicUser(user, organization),
        token,
      },
    };
  },

  async getMe(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) throw new AppError("NOT_FOUND", "User not found", 404);
    const organization = user.organization_id
      ? await organizationRepository.findById(user.organization_id)
      : null;
    return {
      user: toPublicUser(user, organization),
    };
  },

  async updateMe(userId: string, updates: {
    name?: string;
    email?: string;
    password?: string;
    avatarUrl?: string;
  }) {
    const user = await userRepository.findById(userId);
    if (!user) throw new AppError("NOT_FOUND", "User not found", 404);

    const updateData: Record<string, unknown> = {};
    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.email !== undefined) updateData.email = updates.email;
    if (updates.password !== undefined) {
      updateData.password_hash = await bcrypt.hash(updates.password, 12);
    }
    if (updates.avatarUrl !== undefined) {
      updateData.avatar_url = updates.avatarUrl;
    }
    if (!Object.keys(updateData).length) {
      throw new AppError("BAD_REQUEST", "No valid fields to update", 400);
    }

    const updated = await userRepository.update(userId, updateData as any);
    if (!updated) throw new AppError("NOT_FOUND", "User not found", 404);
    const organization = updated.organization_id
      ? await organizationRepository.findById(updated.organization_id)
      : null;
    return {
      message: "Profile updated successfully",
      user: toPublicUser(updated, organization),
    };
  },

  async changePassword(userId: string, input: { currentPassword: string; newPassword: string }) {
    const user = await userRepository.findById(userId);
    if (!user) throw new AppError("NOT_FOUND", "User not found", 404);

    const isValidPassword = await bcrypt.compare(input.currentPassword, user.password_hash);
    if (!isValidPassword) throw new AppError("UNAUTHORIZED", "Current password is incorrect", 401);

    const newHash = await bcrypt.hash(input.newPassword, 12);
    await userRepository.update(userId, { password_hash: newHash });
    return { message: "Password changed successfully" };
  },

  async refreshToken(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) throw new AppError("NOT_FOUND", "User not found", 404);
    const token = signToken({ userId: user.id, role: user.role });
    return { token };
  },
};

