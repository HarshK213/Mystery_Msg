"use client";

import { useParams, useSearchParams } from "next/navigation";
import { Field, FieldGroup, FieldLabel, FieldSet } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import {
  Loader2,
  Send,
  Building2,
  MessageSquare,
  Shield,
} from "lucide-react";
import axios, { AxiosError } from "axios";
import { ApiResponse } from "@/types/ApiResponse";
import { toast } from "sonner";

const CATEGORIES = [
  { value: "general", label: "General" },
  { value: "process", label: "Process" },
  { value: "culture", label: "Culture" },
  { value: "tooling", label: "Tooling" },
];

const Page = () => {
  const param = useParams<{ slug: string }>();
  const searchParams = useSearchParams();

  const [workspaceName, setWorkspaceName] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [category, setCategory] = useState("general");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notAccepting, setNotAccepting] = useState(false);

  useEffect(() => {
    const code = searchParams.get("code") || "";
    axios
      .get<ApiResponse>(
        `/api/workspace/${param.slug}/public${code ? `?code=${code}` : ""}`,
      )
      .then((res) => {
        setWorkspaceName(res.data.data?.workspace?.name || "");
        if (res.data.data?.workspace?.isAcceptingFeedback === false) {
          setNotAccepting(true);
        }
      })
      .catch(() => setNotFound(true));
  }, [param.slug, searchParams]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!message.trim()) {
      toast.error("Please write your feedback before sending");
      return;
    }

    if (message.trim().length < 3) {
      toast.error("Feedback should be at least 3 characters long");
      return;
    }

    setIsSubmitting(true);
    setNotAccepting(false);

    try {
      await axios.post(`/api/workspace/${param.slug}/feedback`, {
        content: message,
        category,
      });

      toast.success("Your feedback has been sent anonymously!", {
        description: "Thank you for helping the team improve",
      });
      setMessage("");
    } catch (error) {
      console.error("Error sending feedback:", error);
      const axiosError = error as AxiosError<ApiResponse>;
      const msg = axiosError.response?.data.message || "";
      if (msg.includes("not accepting")) {
        setNotAccepting(true);
        toast.error("This workspace is not accepting feedback right now");
      } else if (msg.includes("Too many")) {
        toast.error("Too many submissions. Please try again later.");
      } else {
        toast.error(msg || "Failed to send feedback. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const remainingChars = 1000 - message.length;
  const isMessageTooLong = message.length > 1000;

  if (notFound) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md rounded-lg border p-6 text-center">
          <h2 className="mb-4 text-2xl font-bold">Workspace Not Found</h2>
          <p className="text-muted-foreground">
            Check the link you were given and try again.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white px-4 py-6 sm:py-8 md:py-12">
      <div className="mx-auto w-full max-w-2xl">
        {/* Header Section */}
        <div className="mb-6 text-center sm:mb-8">
          <div className="mb-4 flex justify-center sm:mb-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 sm:h-20 sm:w-20">
              {workspaceName ? (
                <Building2 className="h-8 w-8 text-primary sm:h-10 sm:w-10" />
              ) : (
                <MessageSquare className="h-8 w-8 text-primary sm:h-10 sm:w-10" />
              )}
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Give Anonymous Feedback
          </h1>
          <div className="mt-3 flex items-center justify-center gap-2 text-gray-600">
            <Building2 className="h-4 w-4" />
            <p className="text-sm sm:text-base">
              To:{" "}
              <span className="font-semibold text-primary">
                {workspaceName || "workspace"}
              </span>
            </p>
          </div>
        </div>

        {/* Main Form Card */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6 md:p-8">
          <form onSubmit={onSubmit} className="space-y-6">
            <FieldSet>
              <FieldGroup className="space-y-6">
                {/* Category Selection */}
                <Field>
                  <FieldLabel
                    htmlFor="category"
                    className="mb-3 block text-lg font-semibold text-gray-800"
                  >
                    Category
                  </FieldLabel>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((c) => (
                      <button
                        key={c.value}
                        type="button"
                        id={c.value}
                        onClick={() => setCategory(c.value)}
                        disabled={isSubmitting}
                        className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                          category === c.value
                            ? "bg-primary text-primary-foreground"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </Field>

                {/* Feedback Field */}
                <Field>
                  <div className="mb-4">
                    <FieldLabel
                      htmlFor="message"
                      className="mb-3 block text-lg font-semibold text-gray-800 sm:text-xl"
                    >
                      Your Feedback
                    </FieldLabel>
                    <p className="text-sm text-gray-600 sm:text-base">
                      Share your thoughts anonymously. The team{" "}
                      won&apos;t know who sent this.
                    </p>
                  </div>

                  <div className="relative">
                    <Textarea
                      id="message"
                      rows={6}
                      placeholder="How's the sprint going? Any process pain points, culture observations, or tooling frustrations? Be honest — it's anonymous."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="min-h-[180px] resize-y text-base focus:ring-2 focus:ring-primary/20 sm:min-h-[200px] sm:text-lg"
                      disabled={isSubmitting}
                      maxLength={1000}
                    />

                    {/* Character Counter */}
                    <div className="mt-2 flex justify-end">
                      <span
                        className={`text-xs sm:text-sm ${isMessageTooLong ? "text-red-600" : remainingChars < 100 ? "text-amber-600" : "text-gray-500"}`}
                      >
                        {remainingChars} characters remaining
                      </span>
                    </div>

                    {notAccepting && (
                      <div className="mt-4 rounded-lg bg-red-50 p-4">
                        <div className="flex items-start gap-3">
                          <Shield className="mt-0.5 h-5 w-5 text-red-600" />
                          <div>
                            <p className="font-semibold text-red-800">
                              Feedback Temporarily Disabled
                            </p>
                            <p className="mt-1 text-sm text-red-700">
                              This workspace is not accepting feedback at the
                              moment. Check back later.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </Field>

                {/* Privacy Notice */}
                <div className="rounded-lg bg-blue-50 p-4">
                  <div className="flex items-start gap-3">
                    <Shield className="mt-0.5 h-5 w-5 text-blue-600" />
                    <div>
                      <p className="font-semibold text-blue-800">
                        Your Privacy is Protected
                      </p>
                      <ul className="mt-2 space-y-1 text-sm text-blue-700 sm:text-base">
                        <li>• Your feedback is completely anonymous</li>
                        <li>• No account or login required to submit</li>
                        <li>• Sender identity is never stored — even in the database</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={
                    isSubmitting ||
                    !message.trim() ||
                    isMessageTooLong ||
                    notAccepting
                  }
                  className="h-12 w-full text-base font-medium sm:h-14 sm:text-lg"
                  size="lg"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-3 h-5 w-5 animate-spin sm:h-6 sm:w-6" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="mr-3 h-5 w-5 sm:h-6 sm:w-6" />
                      <span>Send Feedback Anonymously</span>
                    </>
                  )}
                </Button>
              </FieldGroup>
            </FieldSet>
          </form>
        </div>

        {/* Tips & Guidelines */}
        <div className="mt-8 rounded-xl border border-gray-200 bg-gray-50/50 p-5 sm:p-6">
          <h3 className="mb-4 text-lg font-semibold text-gray-800 sm:text-xl">
            Feedback Guidelines
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg bg-white p-4">
              <h4 className="mb-2 font-medium text-gray-700">👍 Do&apos;s</h4>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>• Be specific and constructive</li>
                <li>• Focus on processes, not people</li>
                <li>• Suggest improvements where you can</li>
              </ul>
            </div>
            <div className="rounded-lg bg-white p-4">
              <h4 className="mb-2 font-medium text-gray-700">👎 Don&apos;ts</h4>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>• Don&apos;t send spam or ads</li>
                <li>• Avoid personal attacks</li>
                <li>• No harassment allowed</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Spacing for Mobile */}
        <div className="h-6 sm:h-8"></div>
      </div>
    </div>
  );
};

export default Page;
