"use client";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

import { FeedbackTheme } from "@/models/feedbackSummary.model";

import { Controller, useForm } from "react-hook-form";
import {
  Loader2,
  RefreshCcw,
  Copy,
  Sparkles,
  Trash2,
  Users,
  Link2,
  Send,
  Building2,
  MessageSquarePlus,
} from "lucide-react";

import axios, { AxiosError } from "axios";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ApiResponse } from "@/types/ApiResponse";
import { useParams } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";

type FeedbackItem = {
  _id: string;
  content: string;
  category: string;
  createdAt: string | Date;
};

type SummaryData = {
  themes: FeedbackTheme[];
  summaryText: string;
  generatedAt: string | Date;
  feedbackCountAtGeneration: number;
};

type Member = {
  username: string;
  role: string;
  joinedAt: string | Date;
};

const CATEGORIES = ["all", "general", "process", "culture", "tooling"];

const sentimentColor = (sentiment: string) => {
  switch (sentiment) {
    case "positive":
      return "bg-green-100 text-green-700";
    case "negative":
      return "bg-red-100 text-red-700";
    case "mixed":
      return "bg-amber-100 text-amber-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

const Page = () => {
  const { data: session, status } = useSession();
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [workspaceName, setWorkspaceName] = useState("");
  const [yourRole, setYourRole] = useState<string | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(false);
  const [switchLoading, setSwitchLoading] = useState(false);
  const [inviteUrl, setInviteUrl] = useState("");
  const [inviteLoading, setInviteLoading] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [summaryLoading, setSummaryLoading] = useState(false);

  const isManager = yourRole === "owner" || yourRole === "admin";

  const form = useForm({
    defaultValues: { acceptingFeedback: true },
  });
  const { control, setValue } = form;

  /* FETCH WORKSPACE DETAILS */
  const fetchWorkspace = useCallback(async () => {
    try {
      const res = await axios.get<ApiResponse>(`/api/workspace/${slug}`);
      const data = res.data.data;
      setWorkspaceName(data?.workspace?.name || "");
      setValue("acceptingFeedback", data?.workspace?.isAcceptingFeedback ?? true);
      setMembers(data?.members || []);
      setYourRole(data?.yourRole ?? null);
    } catch {
      toast.error("Failed to load workspace details");
    }
  }, [slug, setValue]);

  /* FETCH FEEDBACK + SUMMARY */
  const fetchFeedback = useCallback(async (showToast = false) => {
    try {
      setIsLoading(true);
      const res = await axios.get<ApiResponse>(
        `/api/workspace/${slug}/feedback`,
      );
      setFeedback(res.data.data?.feedback || []);
      setSummary(res.data.data?.summary || null);
      if (showToast) toast.success("Feedback refreshed");
    } catch {
      toast.error("Failed to fetch feedback");
    } finally {
      setIsLoading(false);
    }
  }, [slug]);

  /* FETCH INVITE LINK */
  const fetchInviteLink = useCallback(async () => {
    try {
      setInviteLoading(true);
      const res = await axios.post<ApiResponse>(
        `/api/workspace/${slug}/invite`,
        {},
      );
      setInviteUrl(res.data.data?.inviteUrl || "");
    } catch {
      toast.error("Failed to fetch invite link");
    } finally {
      setInviteLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    if (!session?.user) return;

    fetchWorkspace();
    fetchFeedback();
    fetchInviteLink();
  }, [session, fetchWorkspace, fetchFeedback, fetchInviteLink]);

  /* TOGGLE ACCEPTING FEEDBACK */
  const handleToggleAccepting = async (checked: boolean) => {
    try {
      setSwitchLoading(true);
      const res = await axios.patch<ApiResponse>(
        `/api/workspace/${slug}/accepting-feedback`,
        { isAcceptingFeedback: checked },
      );
      toast.success(res.data.message);
    } catch {
      toast.error("Failed to update setting");
      setValue("acceptingFeedback", !checked);
    } finally {
      setSwitchLoading(false);
    }
  };

  /* DELETE FEEDBACK */
  const handleDeleteFeedback = async (id: string) => {
    try {
      await axios.delete<ApiResponse>(
        `/api/workspace/${slug}/feedback/${id}`,
      );
      setFeedback((prev) => prev.filter((f) => String(f._id) !== id));
      toast.success("Feedback deleted successfully");
    } catch {
      toast.error("Failed to delete feedback");
    }
  };

  /* COPY INVITE LINK */
  const copyInviteLink = () => {
    navigator.clipboard.writeText(inviteUrl);
    toast.success("Invite link copied to clipboard!");
  };

  /* ROTATE INVITE LINK */
  const rotateInviteLink = async () => {
    try {
      setInviteLoading(true);
      const res = await axios.post<ApiResponse>(
        `/api/workspace/${slug}/invite`,
        { rotate: true },
      );
      setInviteUrl(res.data.data?.inviteUrl || "");
      toast.success("Invite link rotated. The old link no longer works.");
    } catch {
      toast.error("Failed to rotate invite link");
    } finally {
      setInviteLoading(false);
    }
  };

  /* SEND EMAIL INVITES */
  const sendEmailInvites = async () => {
    const emails = emailInput
      .split(/[,\s]+/)
      .map((e) => e.trim())
      .filter(Boolean);

    if (emails.length === 0) {
      toast.error("Enter at least one e-mail address");
      return;
    }

    try {
      setInviteLoading(true);
      const res = await axios.post<ApiResponse>(
        `/api/workspace/${slug}/invite`,
        { emails },
      );
      const results = res.data.data?.emailResults || [];
      const failed = results.filter((r) => !r.success).length;
      if (failed > 0) {
        toast.warning(`Sent ${results.length - failed} invite(s), ${failed} failed`);
      } else {
        toast.success(`Invitation(s) sent to ${results.length} teammate(s)`);
      }
      setEmailInput("");
    } catch {
      toast.error("Failed to send invitations");
    } finally {
      setInviteLoading(false);
    }
  };

  /* GENERATE AI SUMMARY */
  const generateSummary = async () => {
    try {
      setSummaryLoading(true);
      const res = await axios.post<ApiResponse>(
        `/api/workspace/${slug}/summarize`,
      );
      if (res.data.data?.summary) {
        setSummary(res.data.data.summary);
      }
      toast.success(res.data.message || "Summary generated");
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;
      toast.error(
        axiosError.response?.data.message || "Failed to generate summary",
      );
    } finally {
      setSummaryLoading(false);
    }
  };

  const filteredFeedback = useMemo(
    () =>
      categoryFilter === "all"
        ? feedback
        : feedback.filter((f) => f.category === categoryFilter),
    [feedback, categoryFilter],
  );

  const newSinceSummary =
    summary && summary.feedbackCountAtGeneration < feedback.length
      ? feedback.length - summary.feedbackCountAtGeneration
      : 0;

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
          <p className="mt-4 text-lg font-medium">Loading workspace...</p>
        </div>
      </div>
    );
  }

  if (status === "unauthenticated") {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md rounded-lg border p-6 text-center">
          <h2 className="mb-4 text-2xl font-bold">Access Required</h2>
          <p className="mb-6 text-muted-foreground">
            Please login to access this workspace
          </p>
          <Link href="/sign-in">
            <Button className="w-full sm:w-auto">Go to Login</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white p-4 sm:p-6 md:p-8">
      <div className="mx-auto w-full max-w-6xl">
        {/* Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:mb-8 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <Building2 className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
                {workspaceName || "Workspace"}
              </h1>
            </div>
            <p className="mt-2 text-sm capitalize text-gray-600 sm:text-base">
              Your role: <Badge variant="secondary">{yourRole || "..."}</Badge>
            </p>
          </div>
          <Link href={`/workspace/${slug}/give-feedback`}>
            <Button variant="outline" className="w-full sm:w-auto">
              <MessageSquarePlus className="mr-2 h-4 w-4" />
              Give Feedback
            </Button>
          </Link>
        </div>

        {!isManager ? (
          /* MEMBER VIEW */
          <div className="rounded-xl border bg-white p-8 text-center shadow-sm">
            <Users className="mx-auto mb-4 h-10 w-10 text-gray-400" />
            <h2 className="mb-2 text-xl font-semibold text-gray-800">
              You&apos;re a member of this workspace
            </h2>
            <p className="mx-auto max-w-md text-sm text-gray-600">
              Feedback is anonymous — only owners and admins can read
              submissions and summaries. Share honest thoughts anytime.
            </p>
            <Link href={`/workspace/${slug}/give-feedback`}>
              <Button className="mt-6">
                <MessageSquarePlus className="mr-2 h-4 w-4" />
                Submit Anonymous Feedback
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Left Column - Settings & Invites */}
            <div className="lg:col-span-1">
              {/* Invite Card */}
              <div className="rounded-xl border bg-white p-4 shadow-sm sm:p-5 md:p-6">
                <h2 className="mb-3 text-lg font-semibold text-gray-800 sm:text-xl">
                  Invite Teammates
                </h2>
                <p className="mb-4 text-sm text-gray-600">
                  Share this link — anyone who joins can submit anonymous
                  feedback
                </p>

                <div className="mb-4 flex items-center gap-2">
                  <input
                    value={inviteUrl}
                    disabled
                    readOnly
                    className="h-10 w-full rounded-lg border border-gray-300 bg-gray-50 px-3 text-xs font-mono text-gray-700"
                  />
                  <Button
                    onClick={copyInviteLink}
                    size="icon"
                    className="h-10 w-10 shrink-0"
                    aria-label="Copy invite link"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={rotateInviteLink}
                  disabled={inviteLoading}
                  className="w-full"
                >
                  {inviteLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Link2 className="mr-2 h-4 w-4" />
                  )}
                  Rotate Link
                </Button>

                <Separator className="my-5" />

                <p className="mb-2 text-sm font-medium text-gray-700">
                  Or invite by e-mail
                </p>
                <div className="flex gap-2">
                  <Input
                    placeholder="a@team.com, b@team.com"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="h-10 text-sm"
                  />
                  <Button
                    size="icon"
                    onClick={sendEmailInvites}
                    disabled={inviteLoading}
                    className="h-10 w-10 shrink-0"
                    aria-label="Send email invites"
                  >
                    {inviteLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>

                <Separator className="my-5" />

                {/* Members List */}
                <p className="mb-3 text-sm font-medium text-gray-700">
                  Members ({members.length})
                </p>
                <ul className="max-h-48 space-y-2 overflow-y-auto">
                  {members.map((m, i) => (
                    <li
                      key={`${m.username}-${i}`}
                      className="flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2"
                    >
                      <span className="truncate text-sm text-gray-700">
                        {m.username}
                      </span>
                      <Badge
                        variant={m.role === "member" ? "secondary" : "default"}
                        className="ml-2 shrink-0 text-xs capitalize"
                      >
                        {m.role}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Settings Card */}
              <div className="mt-6 rounded-xl border bg-white p-4 shadow-sm sm:p-5 md:p-6">
                <h2 className="mb-4 text-lg font-semibold text-gray-800 sm:text-xl">
                  Workspace Settings
                </h2>

                <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-4">
                  <div>
                    <p className="font-medium text-gray-800">
                      Accept Feedback
                    </p>
                    <p className="text-sm text-gray-600">
                      Allow new anonymous submissions
                    </p>
                  </div>
                  <Controller
                    name="acceptingFeedback"
                    control={control}
                    render={({ field }) => (
                      <Switch
                        checked={field.value}
                        disabled={switchLoading}
                        onCheckedChange={async (checked) => {
                          field.onChange(checked);
                          await handleToggleAccepting(checked);
                        }}
                      />
                    )}
                  />
                </div>
              </div>
            </div>

            {/* Right Column - Summary & Feedback */}
            <div className="lg:col-span-2 space-y-6">
              {/* AI Summary Panel */}
              <div className="rounded-xl border bg-white p-4 shadow-sm sm:p-5 md:p-6">
                <div className="mb-4 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="flex items-center gap-2 text-2xl font-bold text-gray-900 sm:text-3xl">
                      <Sparkles className="h-6 w-6 text-primary" />
                      AI Summary
                    </h2>
                    {summary && (
                      <p className="mt-1 text-sm text-gray-600">
                        Generated{" "}
                        {format(new Date(summary.generatedAt), "PPP 'at' p")}
                        {newSinceSummary > 0 && (
                          <span className="ml-1 font-medium text-amber-600">
                            · {newSinceSummary} new since last summary
                          </span>
                        )}
                      </p>
                    )}
                  </div>

                  <Button
                    onClick={generateSummary}
                    disabled={summaryLoading || feedback.length === 0}
                    className="w-full sm:w-auto"
                  >
                    {summaryLoading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="mr-2 h-4 w-4" />
                    )}
                    {summary ? "Regenerate Summary" : "Generate Summary"}
                  </Button>
                </div>

                <Separator className="mb-4" />

                {summaryLoading ? (
                  <div className="flex flex-col items-center justify-center py-8">
                    <Loader2 className="mb-4 h-8 w-8 animate-spin text-primary" />
                    <p className="text-gray-600">
                      Analyzing feedback with AI...
                    </p>
                  </div>
                ) : summary ? (
                  <div className="space-y-4">
                    <p className="rounded-lg bg-muted/40 p-4 text-sm leading-relaxed text-gray-700 sm:text-base">
                      {summary.summaryText}
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {summary.themes.map((t, i) => (
                        <div
                          key={`${t.theme}-${i}`}
                          className="rounded-lg border border-gray-200 p-4"
                        >
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <span className="font-semibold text-gray-800">
                              {t.theme}
                            </span>
                            <Badge
                              className={`text-xs capitalize ${sentimentColor(t.sentiment)}`}
                            >
                              {t.sentiment}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600">
                            {t.mentionCount} mention
                            {t.mentionCount !== 1 ? "s" : ""}
                          </p>
                          {t.exampleQuote && (
                            <p className="mt-2 border-l-2 border-gray-300 pl-3 text-xs italic text-gray-500">
                              &ldquo;{t.exampleQuote}&rdquo;
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 py-8 text-center">
                    <Sparkles className="mb-3 h-8 w-8 text-gray-400" />
                    <p className="max-w-md text-sm text-gray-500">
                      No summary yet. Collect some feedback and click
                      &ldquo;Generate Summary&rdquo; to see themes and
                      sentiment.
                    </p>
                  </div>
                )}
              </div>

              {/* Feedback List */}
              <div className="rounded-xl border bg-white p-4 shadow-sm sm:p-5 md:p-6">
                <div className="mb-4 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                      Feedback
                    </h2>
                    <p className="mt-1 text-sm text-gray-600">
                      {feedback.length} submission
                      {feedback.length !== 1 ? "s" : ""} received
                    </p>
                  </div>

                  <Button
                    variant="outline"
                    onClick={() => fetchFeedback(true)}
                    disabled={isLoading}
                    className="w-full sm:w-auto"
                  >
                    {isLoading ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <RefreshCcw className="mr-2 h-4 w-4" />
                    )}
                    Refresh
                  </Button>
                </div>

                {/* Category Filter */}
                <div className="mb-4 flex flex-wrap gap-2">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c}
                      onClick={() => setCategoryFilter(c)}
                      className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors ${
                        categoryFilter === c
                          ? "bg-primary text-primary-foreground"
                          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>

                <Separator className="mb-4" />

                {filteredFeedback.length > 0 ? (
                  <div className="space-y-4">
                    {filteredFeedback.map((f) => (
                      <div
                        key={String(f._id)}
                        className="rounded-lg border border-gray-200 p-4"
                      >
                        <div className="mb-2 flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="secondary" className="capitalize">
                              {f.category}
                            </Badge>
                            <span className="text-xs text-gray-400">
                              {format(new Date(f.createdAt), "PPP 'at' p")}
                            </span>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteFeedback(String(f._id))}
                            className="h-8 w-8 shrink-0 text-red-500 hover:bg-red-50 hover:text-red-600"
                            aria-label="Delete feedback"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700 sm:text-base">
                          {f.content}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 p-8 text-center sm:p-12">
                    <div className="mb-4 rounded-full bg-gray-100 p-4">
                      <RefreshCcw className="h-8 w-8 text-gray-400" />
                    </div>
                    <h3 className="mb-2 text-lg font-semibold text-gray-700">
                      No feedback yet
                    </h3>
                    <p className="max-w-md text-sm text-gray-500">
                      Share the invite link with your team to start collecting
                      anonymous feedback.
                    </p>
                    <Button
                      variant="outline"
                      className="mt-6"
                      onClick={copyInviteLink}
                    >
                      <Copy className="mr-2 h-4 w-4" />
                      Copy Invite Link
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Mobile Bottom Padding */}
        <div className="h-8 sm:h-12 lg:hidden"></div>
      </div>
    </div>
  );
};

export default Page;
