"use client";

import { useAdminData } from "@/components/admin/AdminDataProvider";
import { Logo } from "@/components/layout/Logo";
import { Button, FormField, Input, Panel } from "@/components/ui";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export default function AdminLoginPage() {
  const { signIn } = useAdminData();
  const router = useRouter();
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = loginSchema.safeParse(values);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        const key = String(issue.path[0]);
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setIsLoading(true);
    const signInResult = await signIn(result.data.email, result.data.password);
    setIsLoading(false);

    if (signInResult.ok) {
      router.replace("/admin");
      router.refresh();
    } else {
      setErrors({ form: signInResult.error });
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 py-16">
      <Panel padding="lg" className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <Logo badge="ADMIN" />
          <p className="text-sm text-text-muted">
            Sign in to manage your portfolio content.
          </p>
        </div>

        <form
          onSubmit={(event) => void handleSubmit(event)}
          noValidate
          className="flex flex-col gap-5"
        >
          <FormField id="login-email" label="Email" required error={errors.email}>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={values.email}
              hasError={Boolean(errors.email)}
              onChange={(event) =>
                setValues((current) => ({ ...current, email: event.target.value }))
              }
            />
          </FormField>
          <FormField
            id="login-password"
            label="Password"
            required
            error={errors.password}
          >
            <Input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="Your Supabase password"
              value={values.password}
              hasError={Boolean(errors.password)}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  password: event.target.value,
                }))
              }
            />
          </FormField>
          {errors.form && (
            <p
              role="alert"
              className="rounded-card border border-danger-text/30 bg-danger-bg p-3 text-xs text-danger-text"
            >
              {errors.form}
            </p>
          )}
          <Button
            type="submit"
            variant="primary-pill"
            size="lg"
            fullWidth
            showArrow
            isLoading={isLoading}
          >
            Sign in
          </Button>
          <p className="text-center text-xs text-text-muted">
            Use the single admin user created in Supabase Auth.
          </p>
        </form>
      </Panel>
    </div>
  );
}
