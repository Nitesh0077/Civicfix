import { User } from "./user.types";
import { Department } from "./department.types";

export type ComplaintStatus =
  | "submitted"
  | "under_review"
  | "assigned"
  | "in_progress"
  | "resolved"
  | "rejected"
  | "escalated";

export type ComplaintPriority = "low" | "medium" | "high" | "critical";

export type ComplaintCategory =
  | "roads_potholes"
  | "waste_garbage"
  | "water_supply"
  | "drainage_sewage"
  | "street_lighting"
  | "public_transport"
  | "encroachment"
  | "parks_recreation"
  | "air_noise_pollution"
  | "electricity"
  | "other";

export interface GeoLocation {
  lat: number;
  lng: number;
  address: string;
  landmark?: string;
  wardNumber?: number | string;
  city?: string;
  postalCode?: string;
}

export interface ComplaintAttachment {
  id: string;
  url: string;
  fileName: string;
  fileType: "image" | "video" | "document";
  sizeBytes: number;
  uploadedAt: string;
}

export interface ComplaintTimelineEvent {
  id: string;
  complaintId: string;
  previousStatus?: ComplaintStatus;
  newStatus: ComplaintStatus;
  title: string;
  description?: string;
  actor: {
    id: string;
    name: string;
    role: string;
  };
  attachments?: ComplaintAttachment[];
  timestamp: string;
}

export interface ComplaintComment {
  id: string;
  complaintId: string;
  author: {
    id: string;
    name: string;
    role: string;
    avatarUrl?: string;
  };
  content: string;
  isInternal: boolean; // internal admin notes vs public citizen replies
  createdAt: string;
}

export interface Complaint {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  location: GeoLocation;
  attachments: ComplaintAttachment[];
  citizenId: string;
  citizen?: Pick<User, "id" | "name" | "email" | "avatarUrl">;
  departmentId?: string;
  department?: Pick<Department, "id" | "name" | "code">;
  assignedOfficerId?: string;
  assignedOfficerName?: string;
  upvotesCount: number;
  hasUpvoted?: boolean;
  slaDeadline: string;
  isOverdue: boolean;
  resolutionSummary?: string;
  resolutionProofAttachments?: ComplaintAttachment[];
  timeline: ComplaintTimelineEvent[];
  commentsCount: number;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string | null;
}

export interface ComplaintFilterParams {
  category?: ComplaintCategory | "all";
  status?: ComplaintStatus | "all";
  priority?: ComplaintPriority | "all";
  departmentId?: string;
  wardNumber?: number | string;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: "createdAt" | "upvotesCount" | "priority" | "status";
  sortOrder?: "asc" | "desc";
}

// UI & Presentation Types
export type MockComplaintStatus = "pending" | "in_progress" | "resolved";
export type AdminComplaintStatus = "pending" | "reviewed" | "assigned" | "in_progress" | "resolved";
export type MockComplaintSeverity = "low" | "medium" | "high";
export type MockComplaintPriority = MockComplaintSeverity;

export interface MockTimelineStep {
  title: string;
  status: "completed" | "current" | "pending";
  date?: string;
  time?: string;
  timestamp?: string;
  description?: string;
}

export interface MockActivityHistoryItem {
  id: string;
  date: string;
  action: string;
  actor: string;
  details?: string;
}

export interface MockInternalNote {
  id: string;
  text: string;
  author: string;
  createdAt: string;
}

export interface MockCitizenReporter {
  name: string;
  email: string;
  phone?: string;
}

export interface MockComplaint {
  id: string; // Database UUID or identifier
  ticketId?: string; // Human-friendly display ID e.g. "CF-1025"
  category: string; // e.g. "Road & Potholes"
  issue: string; // e.g. "Road & Potholes"
  title: string;
  location: string; // e.g. "Main Road"
  fullAddress: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  status: MockComplaintStatus;
  adminStatus?: AdminComplaintStatus;
  severity: MockComplaintSeverity;
  priority: MockComplaintSeverity; // administrative priority
  department?: string;
  reportedBy?: MockCitizenReporter;
  date: string; // e.g. "04 Oct 2026"
  createdAt: string; // ISO date string for date filtering and sorting
  updatedAt: string;
  reportedDate: string;
  description: string;
  photos: string[];
  imageUrl?: string;
  additionalNotes?: string;
  timeline: MockTimelineStep[];
  assignedTo?: string;
  slaDeadline?: string;
  upvotes?: number;
  citizenVote?: boolean;
}

