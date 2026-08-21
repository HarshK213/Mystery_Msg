import ApiError, { sendErrorResponse } from "@/lib/ApiError";
import { sendResponse } from "@/lib/ApiResponse";
import dbConnect from "@/lib/dbConnect";
import WorkspaceModel from "@/models/workspace.model";
import FeedbackModel from "@/models/feedback.model";
import { getWorkspaceRole } from "@/lib/getWorkspaceRole";

/* Delete a feedback item — owner/admin only. */
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ slug: string; id: string }> },
) {
  const { slug, id } = await params;
  await dbConnect();

  try {
    const { role } = await getWorkspaceRole(slug);

    if (role !== "owner" && role !== "admin") {
      throw new ApiError(403, "Only owners and admins can delete feedback");
    }

    const workspace = await WorkspaceModel.findOne({ slug });
    if (!workspace) {
      throw new ApiError(404, "Workspace not found");
    }

    const deleted = await FeedbackModel.findOneAndDelete({
      _id: id,
      workspaceId: workspace._id,
    });

    if (!deleted) {
      throw new ApiError(404, "Feedback not found or already deleted");
    }

    return sendResponse(200, null, "Feedback deleted successfully");
  } catch (error) {
    console.error("Error in deleting feedback");
    if (error instanceof ApiError) {
      return sendErrorResponse(error);
    }
    return sendErrorResponse(new ApiError(500, "Error in deleting feedback"));
  }
}
