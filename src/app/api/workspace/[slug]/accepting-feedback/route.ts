import ApiError, { sendErrorResponse } from "@/lib/ApiError";
import { sendResponse } from "@/lib/ApiResponse";
import dbConnect from "@/lib/dbConnect";
import WorkspaceModel from "@/models/workspace.model";
import { acceptingFeedbackValidation } from "@/schemas/workspaceSchema";
import { getWorkspaceRole } from "@/lib/getWorkspaceRole";

/* Toggle whether the workspace is accepting new anonymous feedback.
   Mirrors the existing accept-message route pattern. */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  await dbConnect();

  try {
    const { role } = await getWorkspaceRole(slug);

    if (role !== "owner" && role !== "admin") {
      throw new ApiError(403, "Only owners and admins can update this setting");
    }

    const body = await request.json();
    const parsed = acceptingFeedbackValidation.safeParse(body);

    if (!parsed.success) {
      throw new ApiError(400, "isAcceptingFeedback must be a boolean");
    }

    const updatedWorkspace = await WorkspaceModel.findOneAndUpdate(
      { slug },
      { isAcceptingFeedback: parsed.data.isAcceptingFeedback },
      { new: true },
    );

    if (!updatedWorkspace) {
      throw new ApiError(404, "Workspace not found");
    }

    return sendResponse(
      200,
      { isAcceptingFeedback: updatedWorkspace.isAcceptingFeedback },
      "Feedback acceptance updated successfully",
    );
  } catch (error) {
    console.error("failed to update workspace feedback acceptance status");
    if (error instanceof ApiError) {
      return sendErrorResponse(error);
    }
    return sendErrorResponse(
      new ApiError(500, "failed to update workspace feedback acceptance status"),
    );
  }
}
