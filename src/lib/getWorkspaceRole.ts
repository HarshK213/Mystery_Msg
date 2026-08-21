import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import mongoose from "mongoose";
import WorkspaceModel from "@/models/workspace.model";
import WorkspaceMemberModel, {
  WorkspaceRole,
} from "@/models/workspaceMember.model";

export type { WorkspaceRole };

/**
 * Resolves the current session user's role in a workspace, following the
 * same session-gating pattern used by the dashboard/message routes.
 * Returns null when unauthenticated or not a member.
 */
export const getWorkspaceRole = async (
  slug: string,
): Promise<{ role: WorkspaceRole | null; userId: string | null }> => {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return { role: null, userId: null };
  }

  const userId = (session.user as { _id?: string })._id;
  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    return { role: null, userId: null };
  }

  await dbConnect();

  const workspace = await WorkspaceModel.findOne({ slug }).select("_id");
  if (!workspace) {
    return { role: null, userId };
  }

  const membership = await WorkspaceMemberModel.findOne({
    workspaceId: workspace._id,
    userId,
  });

  return { role: membership?.role ?? null, userId };
};
