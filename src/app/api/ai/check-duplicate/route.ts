import { requireUser, apiGuard } from "@/lib/auth/guards";
import { checkAiRateLimit } from "@/lib/rate-limit";
import { checkDuplicateComplaint } from "@/lib/ai/checkDuplicate";
import { checkDuplicateSchema } from "@/lib/validations/complaint.schema";
import { apiSuccess, apiError } from "@/lib/api/response";

/**
 * POST /api/ai/check-duplicate
 * Compares candidate complaint text and location against existing complaints.
 * Protected: requires authenticated user and limited to 20 requests/minute per user.
 */
export async function POST(request: Request) {
  try {
    const { profile } = await requireUser();

    // Enforce in-memory rate limit (20 req/min/user)
    const rateCheck = checkAiRateLimit(profile.id, 20);
    if (!rateCheck.allowed) {
      return apiError(
        "RATE_LIMIT_EXCEEDED",
        `Rate limit exceeded. Maximum 20 AI requests per minute. Please try again in ${rateCheck.retryAfterSeconds} seconds.`,
        429
      );
    }

    let json: unknown;
    try {
      json = await request.json();
    } catch {
      return apiError("INVALID_JSON", "Request body must be valid JSON.", 400);
    }

    const parseResult = checkDuplicateSchema.safeParse(json);
    if (!parseResult.success) {
      return apiError(
        "INVALID_INPUT",
        parseResult.error.issues[0]?.message || "Invalid input data.",
        400
      );
    }

    const result = await checkDuplicateComplaint(parseResult.data);
    return apiSuccess({
      isDuplicate: result.isDuplicate,
      similarity: result.similarity,
      existingComplaintId: result.existingComplaintId,
      matchedTitle: result.matchedTitle,
      reason: result.reason,
    });
  } catch (err) {
    const authError = apiGuard(err);
    if (authError) return authError;

    console.error("Unhandled error in POST /api/ai/check-duplicate:", err);
    // If check fails unexpectedly, do not block citizen submission
    return apiSuccess({
      isDuplicate: false,
      similarity: 0,
      existingComplaintId: null,
    });
  }
}
