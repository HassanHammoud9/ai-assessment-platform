"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { readApiMessage } from "@/lib/client-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";

export default function LoginPage() {
  const [, setSubmitting] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    const formData = new FormData(event.currentTarget);

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: formData.get("email"),
        password: formData.get("password"),
      }),
    });

    if (!response.ok) {
      const details = await readApiMessage(response, "Login failed.");
      toast.error(details);
      setSubmitting(false);
      return;
    }

    toast.success("Login successful. Continue to Inventory or Events.");
    setSubmitting(false);
  };

  return (
    <section className="auth-page">
      <article className="auth-card">
        <header className="auth-header">
          <p className="kicker">Authentication</p>
          <h2>Sign In</h2>
          <p>Access the unified Inventory + Event operations platform.</p>
        </header>

        <form onSubmit={onSubmit} className="form-grid">
          <label>
            Email
            <Input name="email" type="email" autoComplete="email" required />
          </label>

          <label>
            Password
            <PasswordInput name="password" autoComplete="current-password" required />
          </label>

          <div className="button-row">
            <Button type="submit">
              Sign In
            </Button>
            <Button asChild variant="secondary">
              <Link href="/register">
              Create Account
              </Link>
            </Button>
          </div>
        </form>
      </article>
    </section>
  );
}
