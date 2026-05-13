export type Role = "admin" | "organization";

export type RequestUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
  organizationId: string | null;
};

declare global {
  namespace Express {
    interface Request {
      user?: RequestUser;
    }
  }
}

