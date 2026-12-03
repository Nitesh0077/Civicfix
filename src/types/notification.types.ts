export type NotificationType =
  | "complaint_submitted"
  | "complaint_reviewed"
  | "complaint_assigned"
  | "status_updated"
  | "complaint_resolved";

export interface CivicNotification {
  id: string;
  type: NotificationType;
  title: string;
  body: string;
  message?: string;
  complaint_id?: string | null;
  complaintId?: string;
  created_at?: string;
  createdAt: string;
  read: boolean;
  // Backward compatibility alias for legacy components
  isRead?: boolean;
}

export type MockNotification = CivicNotification;

