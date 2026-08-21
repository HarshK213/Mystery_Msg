import { z } from "zod";

// url-safe slug: lowercase letters, numbers and hyphens only
const slugValidation = z
  .string()
  .min(3, "Slug should be at least 3 characters")
  .max(60, "Slug should be no more than 60 characters")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug can only contain lowercase letters, numbers and hyphens",
  );

export const workspaceValidation = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Workspace name should be at least 3 characters")
    .max(50, "Workspace name should be no more than 50 characters"),
});

export const inviteValidation = z.object({
  emails: z
    .array(z.string().email("Invalid e-mail address"))
    .max(20, "You can invite up to 20 people at once")
    .optional(),
});

export const acceptingFeedbackValidation = z.object({
  isAcceptingFeedback: z.boolean(),
});

export { slugValidation };
