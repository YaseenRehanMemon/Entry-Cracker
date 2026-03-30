import "next-auth";
import type { AcademicGoal, Role } from "./index";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role: Role;
      academicGoals: AcademicGoal[];
    };
  }

  interface User {
    id: string;
    role: Role;
    isActive: boolean;
    academicGoals: AcademicGoal[];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: Role;
    isActive: boolean;
    sessionToken: string;
    refreshedAt?: number;
    academicGoals: AcademicGoal[];
  }
}
