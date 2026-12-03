import { requireUser, apiGuard } from "@/lib/auth/guards";
import { checkAiRateLimit } from "@/lib/rate-limit";
import { classifyComplaint } from "@/lib/ai/classifyComplaint";
import { aiClassifySchema } from "@/lib/validations/complaint.schema";
import { apiSuccess, apiError } from "@/lib/api/response";

/**
 * POST /api/ai/classify
 * Server-side AI classification for municipal complaint descriptions.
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

    const parseResult = aiClassifySchema.safeParse(json);
    if (!parseResult.success) {
      return apiError(
        "INVALID_INPUT",
        parseResult.error.issues[0]?.message || "Description is required.",
        400
      );
    }

    const result = await classifyComplaint(parseResult.data.description);
    return apiSuccess(result);
  } catch (err) {
    const authError = apiGuard(err);
    if (authError) return authError;

    console.error("Unhandled error in POST /api/ai/classify:", err);
    // Graceful fallback for AI provider outages
    return apiSuccess({
      category: "other",
      confidence: 0,
      suggestedDepartment: "Other",
    });
  }
}
