import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import WorkspaceModel from "@/models/workspace.model";
import WorkspaceMemberModel from "@/models/workspaceMember.model";
import ApiError, { sendErrorResponse } from "@/lib/ApiError";
import { sendResponse } from "@/lib/ApiResponse";

/* Join a workspace via its invite code. New members join as "member". */
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ inviteCode: string }> },
) {
  const { inviteCode } = await params;
  await dbConnect();

  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return sendErrorResponse(new ApiError(401, "Not Authenticated"));
  }

  const userId = (session.user as { _id?: string })._id;

  try {
    const workspace = await WorkspaceModel.findOne({ inviteCode });
    if (!workspace) {
      throw new ApiError(404, "Invalid or expired invite code");
    }

    const existingMembership = await WorkspaceMemberModel.findOne({
      workspaceId: workspace._id,
      userId,
    });

    if (existingMembership) {
      return sendResponse(
        200,
        { slug: workspace.slug },
        "You are already a member of this workspace",
      );
    }

    await WorkspaceMemberModel.create({
      workspaceId: workspace._id,
      userId,
      role: "member",
    });

    return sendResponse(
      201,
      { slug: workspace.slug },
      `Joined ${workspace.name} successfully`,
    );
  } catch (error) {
    console.error("Error while joining workspace:", error);
    if (error instanceof ApiError) {
      return sendErrorResponse(error);
    }
    return sendErrorResponse(new ApiError(500, "Error while joining workspace"));
  }
}
