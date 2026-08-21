import ApiError, { sendErrorResponse } from "@/lib/ApiError";
import { sendResponse } from "@/lib/ApiResponse";
import dbConnect from "@/lib/dbConnect";
import WorkspaceModel from "@/models/workspace.model";
import { getWorkspaceRole } from "@/lib/getWorkspaceRole";
import { summarizeWorkspaceFeedback } from "@/lib/summarizeFeedback";

/*
 * Generate/refresh the AI summary for a workspace — owner/admin only.
 * Cost control lives in summarizeWorkspaceFeedback: regeneration is
 * skipped when no new feedback exists since the last run.
 */
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  await dbConnect();

  try {
    const { role } = await getWorkspaceRole(slug);

    if (role !== "owner" && role !== "admin") {
      throw new ApiError(403, "Only owners and admins can generate summaries");
    }

    // summarizeWorkspaceFeedback needs the workspace's ObjectId, not the slug
    const workspace = await WorkspaceModel.findOne({ slug }).select("_id");
    if (!workspace) {
      throw new ApiError(404, "Workspace not found");
    }

    const result = await summarizeWorkspaceFeedback(
      workspace._id.toString(),
    );

    if (!result) {
      return sendResponse(
        200,
        { summary: null },
        "No feedback to summarize yet",
      );
    }

    if (!result.created) {
      return sendResponse(
        200,
        {
          summary: {
            themes: result.summary.themes,
            summaryText: result.summary.summaryText,
            generatedAt: result.summary.generatedAt,
            feedbackCountAtGeneration:
              result.summary.feedbackCountAtGeneration,
          },
        },
        "Summary is already up to date",
      );
    }

    return sendResponse(
      200,
      {
        summary: {
          themes: result.summary.themes,
          summaryText: result.summary.summaryText,
          generatedAt: result.summary.generatedAt,
          feedbackCountAtGeneration:
            result.summary.feedbackCountAtGeneration,
        },
      },
      "Summary generated successfully",
    );
  } catch (error) {
    console.error("Error while generating summary:", error);
    if (error instanceof ApiError) {
      return sendErrorResponse(error);
    }
    return sendErrorResponse(new ApiError(500, "Error while generating summary"));
  }
}
