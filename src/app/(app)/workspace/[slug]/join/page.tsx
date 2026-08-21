"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";
import {
  Loader2,
  Building2,
  Users,
  Shield,
  LogIn,
  MessageSquare,
} from "lucide-react";
import axios, { AxiosError } from "axios";
import { ApiResponse } from "@/types/ApiResponse";
import { toast } from "sonner";
import { useSession } from "next-auth/react";
import Link from "next/link";

const Page = () => {
  const param = useParams<{ slug: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();

  const [workspaceName, setWorkspaceName] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [isJoining, setIsJoining] = useState(false);

  const code = searchParams.get("code") || "";

  useEffect(() => {
    if (!code) {
      setNotFound(true);
      return;
    }
    axios
      .get<ApiResponse>(
        `/api/workspace/${param.slug}/public?code=${encodeURIComponent(code)}`,
      )
      .then((res) => {
        setWorkspaceName(res.data.data?.workspace?.name || "");
      })
      .catch(() => setNotFound(true));
  }, [param.slug, code]);

  const handleJoin = async () => {
    setIsJoining(true);
    try {
      await axios.post<ApiResponse>(
        `/api/workspace/join/${encodeURIComponent(code)}`,
      );
      toast.success(`Welcome to ${workspaceName}!`);
      router.replace(`/workspace/${param.slug}/dashboard`);
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;
      toast.error(
        axiosError.response?.data.message || "Failed to join workspace",
      );
    } finally {
      setIsJoining(false);
    }
  };

  if (notFound) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md rounded-lg border p-6 text-center">
          <h2 className="mb-4 text-2xl font-bold">Invalid Invite Link</h2>
          <p className="mb-6 text-muted-foreground">
            This invite link is invalid or has been rotated. Ask the workspace
            owner for a fresh link.
          </p>
          <Link href="/">
            <Button variant="outline">Go Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-gray-50 to-white px-4 py-8">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mb-4 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 sm:h-20 sm:w-20">
              <Building2 className="h-8 w-8 text-primary sm:h-10 sm:w-10" />
            </div>
          </div>
          <p className="mb-2 text-sm font-medium uppercase tracking-wide text-gray-500">
            You&apos;ve been invited to join
          </p>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl md:text-4xl">
            {workspaceName || (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
                Loading workspace...
              </span>
            )}
          </h1>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 space-y-3">
            <div className="flex items-start gap-3 rounded-lg bg-gray-50 p-4">
              <MessageSquare className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="font-medium text-gray-800">
                  Share anonymous feedback
                </p>
                <p className="text-sm text-gray-600">
                  Submit honest thoughts on process, culture and tooling —
                  your identity is never shown.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-lg bg-gray-50 p-4">
              <Shield className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
              <div>
                <p className="font-medium text-gray-800">
                  Structurally anonymous
                </p>
                <p className="text-sm text-gray-600">
                  Feedback submissions carry no sender information at all —
                  not even in the database.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-lg bg-gray-50 p-4">
              <Users className="mt-0.5 h-5 w-5 shrink-0 text-purple-600" />
              <div>
                <p className="font-medium text-gray-800">AI-powered insights</p>
                <p className="text-sm text-gray-600">
                  Owners see aggregated themes and sentiment, never individual
                  identities.
                </p>
              </div>
            </div>
          </div>

          {sessionStatus === "loading" ? (
            <Button disabled className="h-12 w-full">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Checking session...
            </Button>
          ) : session ? (
            <Button
              onClick={handleJoin}
              disabled={isJoining}
              className="h-12 w-full text-base"
              size="lg"
            >
              {isJoining ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Joining...
                </>
              ) : (
                <>
                  <LogIn className="mr-2 h-5 w-5" />
                  Join Workspace
                </>
              )}
            </Button>
          ) : (
            <div className="space-y-3">
              <p className="text-center text-sm text-gray-600">
                You need an account to join this workspace
              </p>
              <Link href={`/sign-in?callbackUrl=/workspace/${param.slug}/join?code=${code}`}>
                <Button className="h-12 w-full" size="lg">
                  Log In to Join
                </Button>
              </Link>
              <p className="text-center text-xs text-gray-500">
                New here?{" "}
                <Link href="/sign-up" className="text-primary hover:underline">
                  Create an account
                </Link>{" "}
                first, then revisit this invite link.
              </p>
            </div>
          )}

          {session && (
            <p className="mt-4 text-center text-xs text-gray-500">
              Joining as{" "}
              <Badge variant="secondary" className="mx-1">
                {(session.user as { username?: string })?.username ||
                  (session.user as { email?: string })?.email}
              </Badge>
              — you&apos;ll join as a regular member
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Page;
