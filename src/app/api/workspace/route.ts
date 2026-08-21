import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import mongoose from "mongoose";
import UserModel from "@/models/user.model";
import WorkspaceModel from "@/models/workspace.model";
import WorkspaceMemberModel from "@/models/workspaceMember.model";
import ApiError, { sendErrorResponse } from "@/lib/ApiError";
import { sendResponse } from "@/lib/ApiResponse";
import { workspaceValidation } from "@/schemas/workspaceSchema";
import { slugify, randomToken } from "@/lib/workspaceUtils";

/* Create a new workspace. The creator becomes its "owner". */
export async function POST(request: Request) {
  await dbConnect();

  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return sendErrorResponse(new ApiError(401, "Not Authenticated"));
  }

  const userId = (session.user as { _id?: string })._id;

  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    return sendErrorResponse(new ApiError(401, "Invalid session. Please sign in again."));
  }

  try {
    const body = await request.json();
    const parsed = workspaceValidation.safeParse(body);

    if (!parsed.success) {
      throw new ApiError(400, parsed.error.issues[0]?.message || "Invalid input");
    }

    const user = await UserModel.findById(userId);
    if (!user) {
      throw new ApiError(404, "User not found");
    }

    // Build a unique slug from the name
    const baseSlug = slugify(parsed.data.name) || "workspace";
    let slug = baseSlug;
    let attempts = 0;
    while (await WorkspaceModel.findOne({ slug })) {
      slug = `${baseSlug}-${randomToken(3).toLowerCase()}`;
      if (++attempts > 5) {
        slug = `${baseSlug}-${randomToken(6).toLowerCase()}`;
        break;
      }
    }

    const workspace = await WorkspaceModel.create({
      name: parsed.data.name,
      slug,
      ownerId: userId,
      inviteCode: randomToken(12),
      isAcceptingFeedback: true,
    });

    await WorkspaceMemberModel.create({
      workspaceId: workspace._id,
      userId,
      role: "owner",
    });

    return sendResponse(
      201,
      { workspace: { name: workspace.name, slug: workspace.slug } },
      "Workspace created successfully",
    );
  } catch (error) {
    console.error("Error while creating workspace:", error);
    if (error instanceof ApiError) {
      return sendErrorResponse(error);
    }
    return sendErrorResponse(new ApiError(500, "Error while creating workspace"));
  }
}

/* List the workspaces the current user belongs to (for the dashboard). */
export async function GET() {
  await dbConnect();

  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return sendErrorResponse(new ApiError(401, "Not Authenticated"));
  }

  const userId = (session.user as { _id?: string })._id;

  try {
    const memberships = await WorkspaceMemberModel.find({ userId })
      .populate("workspaceId", "name slug isAcceptingFeedback createdAt")
      .sort({ joinedAt: -1 })
      .lean();

    const workspaces = memberships.map((m) => ({
      // populate keeps only existing docs; filter defensively
      ...(m.workspaceId && typeof m.workspaceId === "object"
        ? {
            name: (m.workspaceId as unknown as { name: string }).name,
            slug: (m.workspaceId as unknown as { slug: string }).slug,
            isAcceptingFeedback: (m.workspaceId as unknown as { isAcceptingFeedback: boolean })
              .isAcceptingFeedback,
          }
        : {}),
      role: m.role,
      joinedAt: m.joinedAt,
    }));

    return sendResponse(200, { workspaces }, "Workspaces retrieved successfully");
  } catch (error) {
    console.error("Error while getting workspaces:", error);
    if (error instanceof ApiError) {
      return sendErrorResponse(error);
    }
    return sendErrorResponse(new ApiError(500, "Error while getting workspaces"));
  }
}
