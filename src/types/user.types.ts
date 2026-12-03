export type UserRole = "citizen" | "official" | "department_admin" | "super_admin";

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  avatarUrl?: string;
  departmentId?: string;
  wardNumber?: number | string;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserSession {
  user: User;
  token: string;
  expiresAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  complaintsCount: number;
  resolvedCount: number;
  avatarText?: string;
  address?: string;
  city?: string;
  joinedDate?: string;
  notificationPreferences: {
    complaintStatusUpdates: boolean;
    systemNotifications: boolean;
  };
}
