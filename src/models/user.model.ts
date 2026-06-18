import mongoose, { Document, Schema } from "mongoose";

export interface Message {
    _id: string;
  content: string;
  createdAt: Date;
}

export interface User extends Document {
  username: string;
  email: string;
  password?: string;
  verifyCode?: string;
  verifyCodeExp?: Date;
  isVerified: boolean;
  isAcceptingMsg: boolean;
  messages: Message[];
  providers?: string[];
  providerIds?: Map<string,string>;
}

const userSchema = new Schema<User>(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
    },
    verifyCode: {
      type: String,
    },
    verifyCodeExp: {
      type: Date,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isAcceptingMsg: {
      type: Boolean,
      default: true,
    },
    messages: [
      {
        content: {
          type: String,
          required: true,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    providers: {
       type: [String],
       enum: ["credentials", "google", "github"],
       default: ["credentials"], // Default to credentials if created via email/password
     },
     providerIds: {
       type: Map,
       of: String,
       default: new Map(),
     },
  },
  { timestamps: true },
);

export default mongoose.models.User || mongoose.model<User>("User", userSchema);
