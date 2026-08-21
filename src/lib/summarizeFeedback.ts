import { generateObject } from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";
import FeedbackModel from "@/models/feedback.model";
import FeedbackSummaryModel, {
  FeedbackTheme,
} from "@/models/feedbackSummary.model";

// Cost control: never feed more than this many items to the model
const MAX_FEEDBACK_ITEMS = 200;

const summarySchema = z.object({
  summaryText: z
    .string()
    .describe(
      "A short overall narrative of team sentiment, 2-4 sentences, neutral tone",
    ),
  themes: z
    .array(
      z.object({
        theme: z.string().describe("Short label for the theme, e.g. 'Meeting overload'"),
        mentionCount: z
          .number()
          .int()
          .describe("How many feedback items relate to this theme"),
        sentiment: z
          .enum(["positive", "neutral", "negative", "mixed"])
          .describe("Rough sentiment of the mentions for this theme"),
        exampleQuote: z
          .string()
          .optional()
          .describe(
            "One short anonymized quote illustrating the theme. Must not contain names or identifying details",
          ),
      }),
    )
    .max(8)
    .describe("The main recurring themes across the feedback, most mentioned first"),
});

export type WorkspaceSummary = z.infer<typeof summarySchema>;

/**
 * Generates (or refreshes) an AI summary of a workspace's anonymous feedback.
 * Returns null when there is nothing new to summarize.
 */
export const summarizeWorkspaceFeedback = async (
  workspaceId: string,
): Promise<{ created: boolean; summary: typeof FeedbackSummaryModel.prototype } | null> => {
  const totalFeedback = await FeedbackModel.countDocuments({ workspaceId });

  const existingSummary = await FeedbackSummaryModel.findOne({ workspaceId });

  // Cost control: skip regeneration when no new feedback exists since the
  // last run (deletions can lower the count; treat that as newsworthy too)
  if (
    existingSummary &&
    existingSummary.feedbackCountAtGeneration === totalFeedback
  ) {
    return { created: false, summary: existingSummary };
  }

  if (totalFeedback === 0) {
    return null;
  }

  const recentFeedback = await FeedbackModel.find({ workspaceId })
    .sort({ createdAt: -1 })
    .limit(MAX_FEEDBACK_ITEMS)
    .select("content category createdAt")
    .lean();

  const formattedFeedback = recentFeedback
    .map((f, i) => `[${i + 1}] (${f.category}) ${f.content}`)
    .join("\n---\n");

  const { object } = await generateObject({
    model: google("gemini-2.5-flash"),
    schema: summarySchema,
    prompt: `You are an assistant helping a team lead understand anonymous employee feedback.

Below are ${recentFeedback.length} anonymous feedback submissions from a workspace. Cluster them into recurring themes. For each theme give a short label, how many submissions relate to it, rough sentiment, and at most one short anonymized example quote (strip any names or details that could identify the author).

Feedback submissions:
${formattedFeedback}`,
  });

  const themes: FeedbackTheme[] = object.themes.map((t) => ({
    theme: t.theme,
    mentionCount: t.mentionCount,
    sentiment: t.sentiment,
    ...(t.exampleQuote ? { exampleQuote: t.exampleQuote } : {}),
  }));

  const summary = await FeedbackSummaryModel.findOneAndUpdate(
    { workspaceId },
    {
      workspaceId,
      themes,
      summaryText: object.summaryText,
      generatedAt: new Date(),
      feedbackCountAtGeneration: totalFeedback,
    },
    { upsert: true, new: true },
  );

  return { created: true, summary };
};
