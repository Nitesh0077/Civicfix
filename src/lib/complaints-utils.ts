import {
  MockComplaint,
  MockTimelineStep,
  MockActivityHistoryItem,
} from "@/types/complaint.types";
import { formatDate } from "@/lib/date";

export function getComplaintDepartment(category: string): string {
  const cat = (category || "").toLowerCase();
  if (cat.includes("road") || cat.includes("pothole")) return "Roads";
  if (cat.includes("garbage") || cat.includes("waste")) return "Sanitation";
  if (cat.includes("light") || cat.includes("electric")) return "Electrical";
  if (cat.includes("water")) return "Water";
  if (cat.includes("drain")) return "Drainage";
  if (cat.includes("park") || cat.includes("green")) return "Parks";
  return "Other";
}

export function getInitialActivityHistory(complaint: MockComplaint): MockActivityHistoryItem[] {
  const history: MockActivityHistoryItem[] = [
    {
      id: "act-1",
      date: complaint.date || "Today",
      action: "Complaint Submitted",
      actor: complaint.reportedBy?.name || "Citizen",
      details: "Complaint lodged via CivicFix web portal",
    },
  ];

  if (complaint.status !== "pending") {
    history.push({
      id: "act-2",
      date: complaint.date || "Today",
      action: "Triage & Review",
      actor: "Municipal Dispatcher",
      details: `Complaint reviewed and verified. Assigned to ${complaint.department || getComplaintDepartment(complaint.category)}.`,
    });
  }

  if (complaint.status === "in_progress" || complaint.status === "resolved") {
    history.push({
      id: "act-3",
      date: complaint.updatedAt ? formatDate(complaint.updatedAt) : "Recently",
      action: "Field Work Commenced",
      actor: complaint.assignedTo || "Maintenance Crew",
      details: "Field crew dispatched to address reported issue.",
    });
  }

  if (complaint.status === "resolved") {
    history.push({
      id: "act-4",
      date: complaint.updatedAt ? formatDate(complaint.updatedAt) : "Recently",
      action: "Resolution Verified",
      actor: "Quality Inspector",
      details: "Site work completed and inspection approved.",
    });
  }

  return history;
}

export function getComplaintTimeline(complaint: MockComplaint): MockTimelineStep[] {
  const isResolved = complaint.status === "resolved";
  const isInProgress = complaint.status === "in_progress";
  const isPending = complaint.status === "pending";

  const reportedDate = complaint.date || formatDate(new Date());
  const reportedTime = complaint.reportedDate?.split(", ")[1] || "09:30 AM";
  const updatedDate = complaint.updatedAt
    ? formatDate(complaint.updatedAt)
    : reportedDate;

  return [
    {
      title: "Report Submitted",
      status: "completed",
      date: reportedDate,
      time: reportedTime,
      description: "Your complaint was registered and logged into the CivicFix portal.",
    },
    {
      title: "Complaint Reviewed",
      status: isPending ? "current" : "completed",
      date: reportedDate,
      time: isPending ? undefined : "11:00 AM",
      description: isPending
        ? "Your report is under review by municipal dispatchers."
        : "Complaint has been verified by the district supervisor.",
    },
    {
      title: "Assigned to Department",
      status: isPending ? "pending" : "completed",
      date: isPending ? undefined : reportedDate,
      time: isPending ? undefined : "02:15 PM",
      description: isPending
        ? "Pending departmental assignment."
        : `Assigned to the ${complaint.category} Maintenance Division.`,
    },
    {
      title: "Work in Progress",
      status: isPending ? "pending" : isInProgress ? "current" : "completed",
      date: isPending ? undefined : updatedDate,
      time: isInProgress ? "10:00 AM" : isResolved ? "09:00 AM" : undefined,
      description: isPending
        ? "Work scheduled to begin after assignment."
        : isInProgress
        ? "Crew dispatched on-site. Active repair work is underway."
        : "Field work and site inspection completed successfully.",
    },
    {
      title: "Resolved",
      status: isResolved ? "completed" : "pending",
      date: isResolved ? updatedDate : "Pending",
      time: isResolved ? "04:00 PM" : undefined,
      description: isResolved
        ? "Issue has been resolved and quality inspection approved."
        : "Final verification and sign-off pending.",
    },
  ];
}

