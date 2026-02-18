"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { readApiMessage } from "@/lib/client-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";

export default function RegisterPage() {
  const [, setSubmitting] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    const formData = new FormData(event.currentTarget);

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: formData.get("name"),
        email: formData.get("email"),
        password: formData.get("password"),
      }),
    });

    if (!response.ok) {
      const details = await readApiMessage(response, "Registration failed.");
      toast.error(details);
      setSubmitting(false);
      return;
    }

    toast.success("Account created. You are now signed in.");
    setSubmitting(false);
  };

  return (
    <section className="auth-page">
      <article className="auth-card">
        <header className="auth-header">
          <p className="kicker">Authentication</p>
          <h2>Create Account</h2>
          <p>Register to manage inventory workflows and event planning.</p>
        </header>

        <form onSubmit={onSubmit} className="form-grid">
          <label>
            Full Name
            <Input name="name" type="text" autoComplete="name" required />
          </label>

          <label>
            Email
            <Input name="email" type="email" autoComplete="email" required />
          </label>

          <label>
            Password
            <PasswordInput name="password" autoComplete="new-password" required minLength={8} />
          </label>

          <div className="button-row">
            <Button type="submit">
              Register
            </Button>
            <Button asChild variant="secondary">
              <Link href="/login">
              Already Have Account
              </Link>
            </Button>
          </div>
        </form>
      </article>
    </section>
  );
}
