import { Message } from "@/models/user.model";
import { FeedbackTheme } from "@/models/feedbackSummary.model";

export interface ApiResponse {
    success: boolean;
    message: string;
    data?: {
        isAcceptingMsg?: boolean;
        messages?: Array<Message>;
        isAcceptingFeedback?: boolean;
        workspaces?: Array<{
            name: string;
            slug: string;
            isAcceptingFeedback?: boolean;
            role?: string;
            joinedAt?: string | Date;
        }>;
        workspace?: {
            name: string;
            slug: string;
            isAcceptingFeedback: boolean;
            createdAt?: string | Date;
        };
        members?: Array<{
            username: string;
            role: string;
            joinedAt: string | Date;
        }>;
        yourRole?: string | null;
        inviteUrl?: string;
        inviteCode?: string;
        emailResults?: Array<{ email: string; success: boolean }>;
        slug?: string;
        feedback?: Array<{
            _id: string;
            content: string;
            category: string;
            createdAt: string | Date;
        }>;
        totalFeedback?: number;
        summary?: {
            themes: FeedbackTheme[];
            summaryText: string;
            generatedAt: string | Date;
            feedbackCountAtGeneration: number;
        } | null;
        [key: string]: unknown;
    };
}
