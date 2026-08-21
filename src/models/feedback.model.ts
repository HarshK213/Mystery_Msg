import mongoose, { Document, Schema } from "mongoose";

// ANONYMITY GUARANTEE: this model intentionally has NO sender field of any
// kind (no userId, no IP, no session snapshot). Anonymity is structural —
// there is simply nothing stored that could identify who submitted a piece
// of feedback. Do not add identifying fields "just in case".
export interface Feedback extends Document {
  workspaceId: mongoose.Types.ObjectId;
  content: string;
  category: "general" | "process" | "culture" | "tooling";
  createdAt: Date;
}

const feedbackSchema = new Schema<Feedback>({
  workspaceId: {
    type: Schema.Types.ObjectId,
    ref: "Workspace",
    required: true,
    index: true,
  },
  content: {
    type: String,
    required: true,
    trim: true,
  },
  category: {
    type: String,
    enum: ["general", "process", "culture", "tooling"],
    default: "general",
  },
  createdAt: {
    type: Date,
    default: Date.now,
    required: true,
  },
});

// Newest-first reads are the common dashboard query
feedbackSchema.index({ workspaceId: 1, createdAt: -1 });

export default mongoose.models.Feedback ||
  mongoose.model<Feedback>("Feedback", feedbackSchema);
