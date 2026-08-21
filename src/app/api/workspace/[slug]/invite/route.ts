import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import WorkspaceModel from "@/models/workspace.model";
import ApiError, { sendErrorResponse } from "@/lib/ApiError";
import { sendResponse } from "@/lib/ApiResponse";
import { inviteValidation } from "@/schemas/workspaceSchema";
import { randomToken } from "@/lib/workspaceUtils";
import { getWorkspaceRole } from "@/lib/getWorkspaceRole";
import { sendWorkspaceInviteEmail } from "@/helpers/sendWorkspaceInviteEmail";

/*
 * Invite management for a workspace:
 * - Returns the current invite link (GET-style behavior via POST body flag)
 * - Rotates the invite code when `rotate: true`
 * - Sends e-mail invites when `emails` is provided (reuses Resend setup)
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  await dbConnect();

  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return sendErrorResponse(new ApiError(401, "Not Authenticated"));
  }

  try {
    const { role } = await getWorkspaceRole(slug);

    if (role !== "owner" && role !== "admin") {
      throw new ApiError(403, "Only owners and admins can manage invites");
    }

    const workspace = await WorkspaceModel.findOne({ slug });
    if (!workspace) {
      throw new ApiError(404, "Workspace not found");
    }

    let body: { rotate?: boolean; emails?: string[] } = {};
    try {
      body = await request.json();
    } catch {
      // empty body is fine — just return the current invite link
    }

    const parsed = inviteValidation.safeParse(body);
    if (!parsed.success) {
      throw new ApiError(
        400,
        parsed.error.issues[0]?.message || "Invalid input",
      );
    }

    if (body.rotate) {
      workspace.inviteCode = randomToken(12);
      await workspace.save();
    }

    const inviteUrl = `${process.env.NEXTAUTH_URL || process.env.APP_URL || ""}/workspace/${workspace.slug}/join?code=${workspace.inviteCode}`;

    // Optional e-mail invites via existing Resend setup
    const emailResults: Array<{ email: string; success: boolean }> = [];
    if (parsed.data.emails && parsed.data.emails.length > 0) {
      const inviterName =
        (session.user as { username?: string }).username || "A teammate";
      for (const email of parsed.data.emails) {
        const res = await sendWorkspaceInviteEmail(
          email,
          inviterName,
          workspace.name,
          inviteUrl,
        );
        emailResults.push({ email, success: res.success });
      }
    }

    return sendResponse(
      200,
      { inviteUrl, inviteCode: workspace.inviteCode, emailResults },
      "Invite link retrieved successfully",
    );
  } catch (error) {
    console.error("Error while managing invite:", error);
    if (error instanceof ApiError) {
      return sendErrorResponse(error);
    }
    return sendErrorResponse(new ApiError(500, "Error while managing invite"));
  }
}
