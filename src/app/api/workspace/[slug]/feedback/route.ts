import ApiError, { sendErrorResponse } from "@/lib/ApiError";
import { sendResponse } from "@/lib/ApiResponse";
import dbConnect from "@/lib/dbConnect";
import WorkspaceModel from "@/models/workspace.model";
import FeedbackModel from "@/models/feedback.model";
import FeedbackSummaryModel from "@/models/feedbackSummary.model";
import { feedbackValidation } from "@/schemas/feedbackSchema";
import { getClientIp, isRateLimited } from "@/lib/rateLimit";
import { getWorkspaceRole } from "@/lib/getWorkspaceRole";

/*
 * ANONYMITY DESIGN DECISION: POST (submit) deliberately requires NO auth.
 * Anyone with the workspace feedback link can submit. Because this route
 * never touches the session and the Feedback model has no sender field,
 * anonymity is structurally guaranteed — there is no identity to strip
 * or leak. Abuse is mitigated with IP-based rate limiting instead of
 * authentication. GET (list) is owner/admin only.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  await dbConnect();

  try {
    const ip = getClientIp(request);
    if (isRateLimited(`feedback:${slug}:${ip}`)) {
      throw new ApiError(429, "Too many submissions. Please try again later.");
    }

    const workspace = await WorkspaceModel.findOne({ slug });
    if (!workspace) {
      throw new ApiError(404, "Workspace not found");
    }

    if (!workspace.isAcceptingFeedback) {
      throw new ApiError(
        400,
        "This workspace is not accepting feedback right now",
      );
    }

    const body = await request.json();
    const parsed = feedbackValidation.safeParse(body);

    if (!parsed.success) {
      throw new ApiError(
        400,
        parsed.error.issues[0]?.message || "Invalid feedback",
      );
    }

    await FeedbackModel.create({
      workspaceId: workspace._id,
      content: parsed.data.content,
      category: parsed.data.category ?? "general",
    });

    return sendResponse(201, null, "Feedback submitted successfully");
  } catch (error) {
    console.error("error while submitting feedback");
    if (error instanceof ApiError) {
      return sendErrorResponse(error);
    }
    return sendErrorResponse(
      new ApiError(500, "error while submitting feedback"),
    );
  }
}

/* List feedback for a workspace — owner/admin only. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  await dbConnect();

  try {
    const { role } = await getWorkspaceRole(slug);

    if (role !== "owner" && role !== "admin") {
      throw new ApiError(403, "Only owners and admins can view feedback");
    }

    const workspace = await WorkspaceModel.findOne({ slug });
    if (!workspace) {
      throw new ApiError(404, "Workspace not found");
    }

    const feedback = await FeedbackModel.find({ workspaceId: workspace._id })
      .sort({ createdAt: -1 })
      .limit(500)
      .lean();

    const summary = await FeedbackSummaryModel.findOne({
      workspaceId: workspace._id,
    }).lean();

    return sendResponse(
      200,
      {
        // No sender data exists on Feedback at all — nothing to strip
        feedback: feedback.map((f) => ({
          _id: f._id,
          content: f.content,
          category: f.category,
          createdAt: f.createdAt,
        })),
        totalFeedback: feedback.length,
        summary: summary
          ? {
              themes: summary.themes,
              summaryText: summary.summaryText,
              generatedAt: summary.generatedAt,
              feedbackCountAtGeneration: summary.feedbackCountAtGeneration,
            }
          : null,
      },
      "Feedback retrieved successfully",
    );
  } catch (error) {
    console.error("Error while getting feedback:", error);
    if (error instanceof ApiError) {
      return sendErrorResponse(error);
    }
    return sendErrorResponse(new ApiError(500, "Error while getting feedback"));
  }
}
