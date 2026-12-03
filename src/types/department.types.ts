export type DepartmentStatus = "active" | "inactive";

export interface Department {
  id: string;
  name: string;
  code?: string;
  description: string;
  headName?: string;
  contactEmail?: string;
  contactPhone?: string;
  status: DepartmentStatus;
  activeComplaintsCount?: number;
  resolvedComplaintsCount?: number;
  avgResolutionHours?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface DepartmentWithStats extends Department {
  totalComplaints: number;
  pendingCount: number;
  inProgressCount: number;
  resolvedCount: number;
  resolutionRate: number; // percentage (0 - 100)
  workloadPercentage: number; // relative to busiest department (0 - 100)
}

export interface DepartmentSummaryStats {
  totalDepartments: number;
  activeDepartments: number;
  assignedComplaints: number;
  unassignedComplaints: number;
}

export interface DepartmentOfficer {
  id: string;
  name: string;
  email: string;
  role: string;
  departmentId: string;
  assignedComplaintsCount: number;
  isActive: boolean;
}

