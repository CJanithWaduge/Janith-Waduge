"use client";

import { Logo } from "@/components/layout/Logo";
import { Button, FormField, Input, Panel } from "@/components/ui";
import { useAdminData } from "@/components/admin/AdminDataProvider";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export default function AdminLoginPage() {
  const { signIn } = useAdminData();
  const router = useRouter();
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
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
    signIn();
    router.push("/admin");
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

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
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
              placeholder="At least 6 characters"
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
          <Button type="submit" variant="primary-pill" size="lg" fullWidth showArrow>
            Sign in
          </Button>
          <p className="text-center text-xs text-text-muted">
            Demo UI: any valid email and a 6+ character password.
          </p>
        </form>
      </Panel>
    </div>
  );
}
