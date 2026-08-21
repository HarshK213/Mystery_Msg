import ApiError, { sendErrorResponse } from "@/lib/ApiError";
import { sendResponse } from "@/lib/ApiResponse";
import dbConnect from "@/lib/dbConnect";
import WorkspaceModel from "@/models/workspace.model";
import { getWorkspaceRole } from "@/lib/getWorkspaceRole";

/*
 * Minimal public workspace info for the give-feedback / join pages.
 * Only exposes the name + accepting status — never member data.
 * Accessible to members, or to anyone presenting a valid invite code.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  await dbConnect();

  try {
    const workspace = await WorkspaceModel.findOne({ slug });
    if (!workspace) {
      throw new ApiError(404, "Workspace not found");
    }

    const { role } = await getWorkspaceRole(slug);
    const code = new URL(request.url).searchParams.get("code");

    const allowed =
      role !== null || (code !== null && code === workspace.inviteCode);

    if (!allowed) {
      throw new ApiError(403, "You do not have access to this workspace");
    }

    return sendResponse(
      200,
      {
        workspace: {
          name: workspace.name,
          slug: workspace.slug,
          isAcceptingFeedback: workspace.isAcceptingFeedback,
        },
      },
      "Workspace found",
    );
  } catch (error) {
    console.error("Error checking workspace:", error);
    if (error instanceof ApiError) {
      return sendErrorResponse(error);
    }
    return sendErrorResponse(new ApiError(500, "Error checking workspace"));
  }
}
