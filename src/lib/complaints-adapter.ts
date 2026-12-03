import { MockComplaint, MockComplaintStatus, MockComplaintSeverity } from "@/types/complaint.types";
import { MapIssue, MapIssueStatus, MapIssueSeverity } from "@/types/location";
import { formatDate } from "@/lib/date";

export interface DbComplaintRecord {
  id: string;
  category?: string | null;
  description?: string | null;
  status?: string | null;
  severity?: string | null;
  priority?: string | null;
  address?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  image_url?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  assigned_to?: string | null;
  suggested_department?: string | null;
  notes?: string | null;
  duplicate_of?: string | null;
  departments?: { name?: string | null; code?: string | null } | null;
  profiles?: { name?: string | null; email?: string | null; phone?: string | null } | null;
  [key: string]: unknown;
}

export function formatCategoryLabel(category?: string | null): string {
  if (!category) return "Other";
  const map: Record<string, string> = {
    road_potholes: "Road & Potholes",
    garbage: "Garbage / Waste",
    street_lights: "Street Lights",
    water: "Water Supply",
    drainage: "Drainage",
    other: "Other",
  };
  return map[category] || category;
}

export function mapDbComplaintToUi(c: DbComplaintRecord): MockComplaint {
  const categoryLabel = formatCategoryLabel(c.category);
  const deptName = c.departments?.name || c.suggested_department || "General";
  const shortId = typeof c.id === "string" && c.id.includes("-") 
    ? `CF-${c.id.slice(0, 6).toUpperCase()}` 
    : String(c.id);

  const status: MockComplaintStatus = 
    c.status === "in_progress" || c.status === "resolved" ? c.status : "pending";

  const rawSeverity = (c.severity || c.priority || "medium").toLowerCase();
  const severity: MockComplaintSeverity =
    rawSeverity === "critical" || rawSeverity === "high"
      ? "high"
      : rawSeverity === "low"
      ? "low"
      : "medium";
  const rawPriority = (c.priority || c.severity || "medium").toLowerCase();
  const priority: MockComplaintSeverity =
    rawPriority === "critical" || rawPriority === "high"
      ? "high"
      : rawPriority === "low"
      ? "low"
      : "medium";

  const reporterName = c.profiles?.name || "Citizen";
  const reporterEmail = c.profiles?.email || "";
  const reporterPhone = c.profiles?.phone || "";

  const dateStr = c.created_at ? formatDate(c.created_at) : formatDate(new Date());
  const latNum = c.latitude !== null && c.latitude !== undefined ? Number(c.latitude) : NaN;
  const lngNum = c.longitude !== null && c.longitude !== undefined ? Number(c.longitude) : NaN;
  const safeLat = Number.isFinite(latNum) ? latNum : 28.6139;
  const safeLng = Number.isFinite(lngNum) ? lngNum : 77.209;

  return {
    id: String(c.id),
    ticketId: shortId,
    category: categoryLabel,
    issue: categoryLabel,
    title: c.description ? (c.description.length > 60 ? c.description.slice(0, 60) + "..." : c.description) : categoryLabel,
    location: c.address || `${safeLat.toFixed(4)}, ${safeLng.toFixed(4)}`,
    fullAddress: c.address || `${safeLat.toFixed(4)}, ${safeLng.toFixed(4)}`,
    coordinates: {
      lat: safeLat,
      lng: safeLng,
    },
    status,
    adminStatus: status,
    severity,
    priority,
    department: deptName,
    reportedBy: {
      name: reporterName,
      email: reporterEmail,
      phone: reporterPhone,
    },
    date: dateStr,
    createdAt: c.created_at || new Date().toISOString(),
    updatedAt: c.updated_at || new Date().toISOString(),
    reportedDate: dateStr,
    description: c.description || "",
    photos: c.image_url ? [c.image_url] : [],
    imageUrl: c.image_url || undefined,
    timeline: [
      {
        title: "Report Submitted",
        status: "completed",
        date: dateStr,
        description: "Your complaint was registered and logged into the CivicFix portal.",
      },
      {
        title: "Complaint Under Review",
        status: status === "pending" ? "current" : "completed",
        date: dateStr,
        description: status === "pending" 
          ? "Your report is under review by municipal dispatchers." 
          : "Complaint has been verified.",
      },
      {
        title: "Assigned to Department",
        status: status === "pending" ? "pending" : "completed",
        description: `Assigned to ${deptName} Department.`,
      },
      {
        title: "Resolution",
        status: status === "resolved" ? "completed" : "pending",
        description: status === "resolved" 
          ? "Issue has been resolved and verified." 
          : "Work pending completion.",
      },
    ],
  };
}

export function mapDbComplaintToMapIssue(c: DbComplaintRecord): MapIssue {
  const categoryLabel = formatCategoryLabel(c.category);

  let status: MapIssueStatus = "Pending";
  if (c.status === "in_progress") status = "In Progress";
  if (c.status === "resolved") status = "Resolved";

  const rawSev = (c.severity || c.priority || "medium").toLowerCase();
  let severity: MapIssueSeverity = "Medium";
  if (rawSev === "high" || rawSev === "critical") severity = "High";
  if (rawSev === "low") severity = "Low";

  const dateStr = c.created_at ? formatDate(c.created_at) : "";
  const latNum = c.latitude !== null && c.latitude !== undefined ? Number(c.latitude) : NaN;
  const lngNum = c.longitude !== null && c.longitude !== undefined ? Number(c.longitude) : NaN;
  const safeLat = Number.isFinite(latNum) ? latNum : 28.6139;
  const safeLng = Number.isFinite(lngNum) ? lngNum : 77.209;

  return {
    id: String(c.id),
    category: categoryLabel,
    latitude: safeLat,
    longitude: safeLng,
    status,
    severity,
    title: c.description ? (c.description.length > 50 ? c.description.slice(0, 50) + "..." : c.description) : categoryLabel,
    location: c.address || `${safeLat.toFixed(4)}, ${safeLng.toFixed(4)}`,
    reportedAt: dateStr,
    mapX: 50,
    mapY: 50,
  };
}

