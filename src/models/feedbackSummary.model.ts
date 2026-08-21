import mongoose, { Document, Schema } from "mongoose";

export interface FeedbackTheme {
  theme: string;
  mentionCount: number;
  sentiment: "positive" | "neutral" | "negative" | "mixed";
  exampleQuote?: string;
}

export interface FeedbackSummary extends Document {
  workspaceId: mongoose.Types.ObjectId;
  themes: FeedbackTheme[];
  summaryText: string;
  generatedAt: Date;
  // Number of feedback items that existed when this summary was generated,
  // so the UI can show "N new since last summary"
  feedbackCountAtGeneration: number;
}

const feedbackThemeSchema = new Schema<FeedbackTheme>(
  {
    theme: { type: String, required: true },
    mentionCount: { type: Number, required: true },
    sentiment: {
      type: String,
      enum: ["positive", "neutral", "negative", "mixed"],
      required: true,
    },
    exampleQuote: { type: String },
  },
  { _id: false },
);

const feedbackSummarySchema = new Schema<FeedbackSummary>({
  workspaceId: {
    type: Schema.Types.ObjectId,
    ref: "Workspace",
    required: true,
  },
  themes: {
    type: [feedbackThemeSchema],
    default: [],
  },
  summaryText: {
    type: String,
    required: true,
  },
  generatedAt: {
    type: Date,
    default: Date.now,
    required: true,
  },
  feedbackCountAtGeneration: {
    type: Number,
    required: true,
    default: 0,
  },
});

// Only keep the latest summary per workspace
feedbackSummarySchema.index({ workspaceId: 1 }, { unique: true });

export default mongoose.models.FeedbackSummary ||
  mongoose.model<FeedbackSummary>("FeedbackSummary", feedbackSummarySchema);
