import ApiError, { sendErrorResponse } from "@/lib/ApiError";
import { sendResponse } from "@/lib/ApiResponse";
import dbConnect from "@/lib/dbConnect";
import WorkspaceModel from "@/models/workspace.model";
import WorkspaceMemberModel from "@/models/workspaceMember.model";
import { getWorkspaceRole } from "@/lib/getWorkspaceRole";

/* Workspace details — visible to members only. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  await dbConnect();

  try {
    const { role, userId } = await getWorkspaceRole(slug);

    if (!role) {
      throw new ApiError(403, "You do not have access to this workspace");
    }

    const workspace = await WorkspaceModel.findOne({ slug });
    if (!workspace) {
      throw new ApiError(404, "Workspace not found");
    }

    const members = await WorkspaceMemberModel.find({
      workspaceId: workspace._id,
    })
      .populate("userId", "username email")
      .sort({ joinedAt: 1 })
      .lean();

    return sendResponse(
      200,
      {
        workspace: {
          name: workspace.name,
          slug: workspace.slug,
          isAcceptingFeedback: workspace.isAcceptingFeedback,
          createdAt: workspace.createdAt,
        },
        members: members.map((m) => ({
          username:
            (m.userId as unknown as { username?: string })?.username ?? "member",
          role: m.role,
          joinedAt: m.joinedAt,
        })),
        yourRole: role,
        yourUserId: userId,
      },
      "Workspace retrieved successfully",
    );
  } catch (error) {
    console.error("Error while getting workspace:", error);
    if (error instanceof ApiError) {
      return sendErrorResponse(error);
    }
    return sendErrorResponse(new ApiError(500, "Error while getting workspace"));
  }
}
