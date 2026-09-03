"use client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  contactFormSchema,
  type ContactFormValues,
} from "@/features/contact/lib/validations";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { trackEvent, captureException } from "@/lib/utils";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

export function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const turnstileRef = useRef<TurnstileInstance>(null);

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      message: "",
    },
  });

  async function onSubmit(values: ContactFormValues) {
    try {
      setIsSubmitting(true);

      // Use the freshest token straight from the widget (guarded in
      // handleSubmitAttempt) rather than the cached form value.
      const turnstileToken =
        turnstileRef.current?.getResponse() ?? values.turnstileToken;

      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...values, turnstileToken }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      toast.success("Message sent successfully!");

      trackEvent({
        name: "contact_form_submitted",
        properties: {
          success: true,
        },
      });

      form.reset();
      turnstileRef.current?.reset();
    } catch (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Form submission error:", error);
      }

      trackEvent({
        name: "contact_form_failed",
        properties: {
          error_message:
            error instanceof Error ? error.message : "Unknown error",
        },
      });

      if (error instanceof Error) {
        captureException(error, { context: "contact_form" });
      }

      toast.error(
        "Failed to send message. Please try again later or contact us directly.",
      );
      turnstileRef.current?.reset();
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleSubmitAttempt(event: FormEvent<HTMLFormElement>) {
    // If verification hasn't completed (widget still loading, token expired,
    // or challenge failed), surface a visible error instead of letting the
    // submit be silently swallowed by validation.
    if (!turnstileRef.current?.getResponse()) {
      event.preventDefault();
      const message = TURNSTILE_SITE_KEY
        ? "Please complete the CAPTCHA verification."
        : "CAPTCHA is not configured. Please contact us directly.";
      form.setError("turnstileToken", {
        type: "manual",
        message,
      });
      toast.error(
        TURNSTILE_SITE_KEY
          ? "Please complete the verification."
          : "CAPTCHA is not configured. Please contact us directly.",
      );
      return;
    }
    void form.handleSubmit(onSubmit)(event);
  }

  return (
    <Form {...form}>
      <form onSubmit={handleSubmitAttempt} className="mx-auto">
        <div className="border-b border-black/10 dark:border-white/10 border-dashed w-full mx-auto items-center justify-center flex">
          {/* Name input field */}
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem className="max-w-xl w-full border-x border-black/10 dark:border-white/10 border-dashed px-6 py-4">
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input placeholder="Your name" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="border-b border-black/10 dark:border-white/10 border-dashed w-full mx-auto items-center justify-center flex">
          {/* Email input field */}
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="max-w-xl w-full border-x border-black/10 dark:border-white/10 border-dashed px-6 py-4">
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input placeholder="your@email.com" type="email" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="border-b border-black/10 dark:border-white/10 border-dashed w-full mx-auto items-center justify-center flex">
          {/* Message textarea field */}
          <FormField
            control={form.control}
            name="message"
            render={({ field }) => (
              <FormItem className="max-w-xl w-full border-x border-black/10 dark:border-white/10 border-dashed px-6 py-4">
                <FormLabel>Message</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Your message"
                    className="min-h-[150px]"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="border-b border-black/10 dark:border-white/10 border-dashed w-full mx-auto items-center justify-center flex">
          <div className="max-w-xl w-full border-x border-black/10 dark:border-white/10 border-dashed px-6 py-4">
            {TURNSTILE_SITE_KEY ? (
              <Turnstile
                ref={turnstileRef}
                siteKey={TURNSTILE_SITE_KEY}
                options={{
                  theme: "auto",
                  size: "normal",
                  action: "contact",
                  retry: "auto",
                  retryInterval: 8000,
                }}
                onSuccess={(token) => {
                  form.setValue("turnstileToken", token, {
                    shouldValidate: true,
                  });
                  form.clearErrors("turnstileToken");
                }}
                onExpire={() => {
                  form.setValue("turnstileToken", "");
                  toast.error("Verification expired. Please try again.");
                }}
                onError={() => {
                  form.setValue("turnstileToken", "");
                  toast.error("Verification failed. Please try again.");
                }}
              />
            ) : (
              <p className="text-sm text-muted-foreground">
                CAPTCHA is not configured.
              </p>
            )}
            {form.formState.errors.turnstileToken?.message ? (
              <p
                role="alert"
                className="text-destructive text-sm mt-2 text-center"
              >
                {form.formState.errors.turnstileToken.message}
              </p>
            ) : null}
          </div>
        </div>
        <div className="max-w-xl mx-auto items-center justify-center flex border-x border-black/10 dark:border-white/10 border-dashed px-6 py-4">
          <Button
            variant="outline"
            type="submit"
            disabled={isSubmitting}
            className="max-w-xl w-full"
          >
            {isSubmitting ? "Sending..." : "Send Message"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
