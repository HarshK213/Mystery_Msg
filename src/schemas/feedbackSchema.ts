import { z } from "zod";

export const feedbackCategoryValues = [
  "general",
  "process",
  "culture",
  "tooling",
] as const;

export const feedbackValidation = z.object({
  content: z
    .string()
    .trim()
    .min(3, "Feedback should be at least 3 characters long")
    .max(1000, "Feedback should be no more than 1000 characters")
    // basic spam/empty-content guard, mirrors the personal message checks
    .refine((val) => !/^(.)\1+$/.test(val), {
      message: "Feedback content looks like spam",
    }),
  category: z.enum(feedbackCategoryValues).optional().default("general"),
});

export type FeedbackInput = z.infer<typeof feedbackValidation>;
