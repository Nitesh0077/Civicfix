import { z } from "zod";

export const complaintCategoryEnum = z.preprocess(
  (val) => {
    if (typeof val !== "string") return "other";
    const normalized = val.trim().toLowerCase().replace(/[\s-]+/g, "_");
    const mapping: Record<string, string> = {
      garbage: "garbage",
      garbage_waste: "garbage",
      waste: "garbage",
      sanitation: "garbage",
      trash: "garbage",
      road_potholes: "road_potholes",
      roads_potholes: "road_potholes",
      roads: "road_potholes",
      road: "road_potholes",
      potholes: "road_potholes",
      pothole: "road_potholes",
      street_lights: "street_lights",
      street_light: "street_lights",
      streetlights: "street_lights",
      electrical: "street_lights",
      water: "water",
      water_supply: "water",
      leakage: "water",
      drainage: "drainage",
      drain: "drainage",
      sewage: "drainage",
      parks_greenery: "other",
      encroachment: "other",
      other: "other",
    };
    return mapping[normalized] || "other";
  },
  z.enum([
    "road_potholes",
    "garbage",
    "street_lights",
    "water",
    "drainage",
    "other",
  ])
);

export const complaintStatusEnum = z.enum([
  "pending",
  "in_progress",
  "resolved",
]);

export const complaintPriorityEnum = z.enum([
  "low",
  "medium",
  "high",
  "critical",
]);

export const complaintCommentSchema = z.object({
  content: z.string().min(1, "Comment cannot be empty").max(1000),
  isInternal: z.boolean().default(false),
});

export type ComplaintCommentInput = z.infer<typeof complaintCommentSchema>;

export const createComplaintSchema = z.object({
  description: z
    .string()
    .min(1, "Complaint description is required")
    .max(3000, "Description cannot exceed 3000 characters"),
  category: complaintCategoryEnum.optional(),
  latitude: z.number().min(-90).max(90, "Latitude must be between -90 and 90"),
  longitude: z.number().min(-180).max(180, "Longitude must be between -180 and 180"),
  address: z.string().nullable().optional(),
  image_url: z.string().nullable().optional().or(z.literal("")),
  images: z.array(z.string()).max(3).optional(),
  severity: complaintPriorityEnum.optional(),
  additionalInformation: z.string().max(1000).nullable().optional(),
  duplicate_of: z.string().nullable().optional(),
});

export type CreateComplaintInput = z.infer<typeof createComplaintSchema>;

export const updateComplaintCitizenSchema = z.object({
  description: z.string().min(5).max(3000).optional(),
  address: z.string().optional(),
  category: complaintCategoryEnum.optional(),
});

export type UpdateComplaintCitizenInput = z.infer<typeof updateComplaintCitizenSchema>;

export const adminUpdateComplaintSchema = z.object({
  status: complaintStatusEnum.optional(),
  department_id: z.string().uuid("Invalid department UUID").nullable().optional(),
  resolution_note: z.string().max(1000).optional(),
});

export type AdminUpdateComplaintInput = z.infer<typeof adminUpdateComplaintSchema>;

export const aiClassifySchema = z.object({
  description: z
    .string()
    .min(1, "Description is required")
    .max(3000, "Description is too long"),
});

export const checkDuplicateSchema = z.object({
  description: z.string().min(1, "Description is required"),
  category: z.string().optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  address: z.string().optional(),
});
