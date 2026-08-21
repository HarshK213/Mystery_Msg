import mongoose, { Document, Schema } from "mongoose";

export interface Workspace extends Document {
  name: string;
  slug: string;
  ownerId: mongoose.Types.ObjectId;
  inviteCode: string;
  isAcceptingFeedback: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const workspaceSchema = new Schema<Workspace>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    inviteCode: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    isAcceptingFeedback: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

export default mongoose.models.Workspace ||
  mongoose.model<Workspace>("Workspace", workspaceSchema);
