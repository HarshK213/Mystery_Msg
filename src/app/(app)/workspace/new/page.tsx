"use client";

import { workspaceValidation } from "@/schemas/workspaceSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Building2, ArrowRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useRouter } from "next/navigation";
import { useState } from "react";
import axios, { AxiosError } from "axios";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ApiResponse } from "@/types/ApiResponse";

const Page = () => {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof workspaceValidation>>({
    resolver: zodResolver(workspaceValidation),
    defaultValues: {
      name: "",
    },
  });

  // watch() subscribes to field changes so the button enables as you type
  const nameValue = form.watch("name");

  const onSubmit = async (data: z.infer<typeof workspaceValidation>) => {
    setIsSubmitting(true);
    try {
      const res = await axios.post<ApiResponse>("/api/workspace", data);
      const slug = res.data.data?.slug;
      toast.success(res.data.message || "Workspace created successfully");
      if (slug) {
        router.replace(`/workspace/${slug}/dashboard`);
      }
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse>;
      toast.error(
        axiosError.response?.data.message || "Failed to create workspace",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white px-4 py-8 sm:px-6 md:px-8">
      <div className="mx-auto w-full max-w-2xl">
        {/* Header Section */}
        <div className="mb-8 text-center sm:mb-12">
          <div className="mb-4 flex justify-center sm:mb-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 sm:h-20 sm:w-20">
              <Building2 className="h-8 w-8 text-primary sm:h-10 sm:w-10" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl md:text-4xl">
            Create a Workspace
          </h1>
          <p className="mt-3 text-base text-gray-600 sm:text-lg">
            Set up a space where your team can share honest, anonymous
            feedback
          </p>
        </div>

        {/* Form Section */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8 md:p-10">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-6"
            >
              <FormField
                name="name"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-700 sm:text-base">
                      Workspace Name
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Acme Product Team"
                        {...field}
                        className="h-12 text-base sm:h-14 sm:text-lg"
                        disabled={isSubmitting}
                      />
                    </FormControl>
                    <FormMessage className="text-sm sm:text-base" />
                    <div className="mt-2 text-sm text-gray-500">
                      <p>
                        You&apos;ll be the owner. Invite teammates with a
                        shareable link afterwards.
                      </p>
                    </div>
                  </FormItem>
                )}
              />

              {/* Action Buttons */}
              <div className="flex flex-col gap-4 pt-4 sm:flex-row sm:gap-6">
                <Button
                  type="submit"
                  disabled={isSubmitting || !nameValue?.trim()}
                  className="h-12 w-full text-base font-medium sm:h-14 sm:flex-1 sm:text-lg"
                  size="lg"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <Building2 className="mr-3 h-5 w-5" />
                      <span>Create Workspace</span>
                      <ArrowRight className="ml-3 h-5 w-5" />
                    </>
                  )}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => form.reset()}
                  className="h-12 w-full text-base sm:h-14 sm:w-auto sm:px-8"
                  disabled={isSubmitting}
                >
                  Clear
                </Button>
              </div>
            </form>
          </Form>
        </div>

        {/* Help Section */}
        <div className="mt-8 rounded-xl border border-gray-200 bg-gray-50/50 p-5 sm:p-6">
          <h3 className="mb-3 text-lg font-semibold text-gray-800 sm:text-xl">
            How it works
          </h3>
          <ul className="space-y-3 text-sm text-gray-600 sm:text-base">
            <li className="flex items-start">
              <div className="mr-3 mt-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary/20 text-primary">
                1
              </div>
              <span>Create your workspace and share the invite link</span>
            </li>
            <li className="flex items-start">
              <div className="mr-3 mt-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary/20 text-primary">
                2
              </div>
              <span>Teammates submit feedback completely anonymously</span>
            </li>
            <li className="flex items-start">
              <div className="mr-3 mt-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary/20 text-primary">
                3
              </div>
              <span>
                Get an AI-generated summary of themes and sentiment on your
                dashboard
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Page;
