"use client";

import {
  Button,
  FormField,
  Input,
  Panel,
  Select,
  Textarea,
} from "@/components/ui";
import { contactInquirySchema } from "@/lib/validators";
import type { FormEvent } from "react";
import { useState } from "react";

const initialValues = {
  name: "",
  contact: "",
  projectType: "",
  message: "",
};

type Status = "idle" | "loading" | "success" | "error";

export function ContactForm() {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const update = (field: keyof typeof initialValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
    if (status === "error" || status === "success") setStatus("idle");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    const result = contactInquirySchema.safeParse(values);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        const key = String(issue.path[0]);
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      });
      setErrors(fieldErrors);
      setStatus("idle");
      return;
    }

    setErrors({});
    setStatus("loading");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          access_key: process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? "",
          ...result.data,
        }),
      });
      const data = (await response.json()) as {
        success?: boolean;
        message?: string;
      };
      if (!response.ok || !data.success) {
        throw new Error(data.message ?? "Something went wrong. Please try again.");
      }
      setValues(initialValues);
      setStatus("success");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not send your message. Please try again."
      );
      setStatus("error");
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Panel padding="lg" className="flex flex-col gap-6">
        <FormField
          id="contact-name"
          label="Name"
          required
          error={errors.name}
          helperText="How should I address you?"
        >
          <Input
            id="contact-name"
            name="name"
            autoComplete="name"
            placeholder="Your name"
            value={values.name}
            hasError={Boolean(errors.name)}
            onChange={(event) => update("name", event.target.value)}
          />
        </FormField>

        <FormField
          id="contact-contact"
          label="Email or WhatsApp Number"
          required
          error={errors.contact}
          helperText="I’ll use this to get back to you."
        >
          <Input
            id="contact-contact"
            name="contact"
            placeholder="you@example.com or +94..."
            value={values.contact}
            hasError={Boolean(errors.contact)}
            onChange={(event) => update("contact", event.target.value)}
          />
        </FormField>

        <FormField
          id="contact-project-type"
          label="Project Type"
          required
          error={errors.projectType}
        >
          <Select
            id="contact-project-type"
            name="projectType"
            placeholder="Select a project type"
            value={values.projectType}
            hasError={Boolean(errors.projectType)}
            onChange={(event) => update("projectType", event.target.value)}
            options={[
              { value: "Web Development", label: "Web Development" },
              { value: "ERP / POS System", label: "ERP / POS System" },
              { value: "Admin Panel", label: "Admin Panel" },
              { value: "Other", label: "Other" },
            ]}
          />
        </FormField>

        <FormField
          id="contact-message"
          label="Message"
          required
          error={errors.message}
          helperText="A short summary is enough to get started."
        >
          <Textarea
            id="contact-message"
            name="message"
            rows={6}
            placeholder="Tell me what you’re building..."
            value={values.message}
            hasError={Boolean(errors.message)}
            onChange={(event) => update("message", event.target.value)}
          />
        </FormField>

        {status === "success" && (
          <div
            role="status"
            className="rounded-card border border-success-text/30 bg-success-bg p-4 text-sm text-success-text"
          >
            Thank you! I’ll get back to you within 24 hours.
          </div>
        )}
        {status === "error" && (
          <div
            role="alert"
            className="rounded-card border border-danger-text/30 bg-danger-bg p-4 text-sm text-danger-text"
          >
            {errorMessage}
          </div>
        )}

        <Button
          type="submit"
          variant="primary-pill"
          size="lg"
          fullWidth
          showArrow
          isLoading={status === "loading"}
        >
          Send Message
        </Button>
      </Panel>
    </form>
  );
}
