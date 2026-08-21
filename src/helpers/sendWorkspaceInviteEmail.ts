import { resend } from "@/lib/resend";
import WorkspaceInviteEmail from "@/emails/workspaceInviteEmail";
import { ApiResponse } from "@/types/ApiResponse";

const sendWorkspaceInviteEmail = async (
  email: string,
  inviterName: string,
  workspaceName: string,
  inviteUrl: string,
): Promise<ApiResponse> => {
  try {
    await resend.emails.send({
      from: "MysteryMsg <no-reply@verify.harshk.online>",
      to: email,
      subject: `Anonymous Feedback | You've been invited to ${workspaceName}`,
      react: WorkspaceInviteEmail({ inviterName, workspaceName, inviteUrl }),
    });
    return {
      success: true,
      message: "Workspace invitation email sent successfully",
    };
  } catch (error) {
    console.log("Error while sending workspace invite email : ", error);
    return {
      success: false,
      message: "Failed to send workspace invitation email",
    };
  }
};

export { sendWorkspaceInviteEmail };
