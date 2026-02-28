"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { User, Mail, Lock } from "lucide-react";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords don't match");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Registration failed");
        setLoading(false);
        return;
      }

      const result = await signIn("credentials", {
        redirect: false,
        email: form.email,
        password: form.password,
      });

      setLoading(false);

      if (result?.error) {
        window.location.href = "/login";
      } else {
        window.location.href = "/dashboard";
      }
    } catch {
      setError("Something went wrong");
      setLoading(false);
    }
  };

  return (
    <>
      <h1 className="text-h1 text-text-primary text-center mb-1">Create account</h1>
      <p className="text-body-sm text-text-secondary text-center mb-6">Join thousands of students preparing smarter</p>

      {error && (
        <div className="mb-4 p-3 rounded-md bg-error-bg text-error text-body-sm text-center font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <Input
          label="Full Name"
          type="text"
          icon={User}
          value={form.name}
          onChange={update("name")}
          placeholder="Your full name"
          required
          autoFocus
        />
        <Input
          label="Email Address"
          type="email"
          icon={Mail}
          value={form.email}
          onChange={update("email")}
          placeholder="you@example.com"
          required
        />
        <Input
          label="Password"
          type="password"
          icon={Lock}
          value={form.password}
          onChange={update("password")}
          placeholder="8+ chars, upper, lower, number"
          required
          minLength={8}
        />
        <Input
          label="Confirm Password"
          type="password"
          icon={Lock}
          value={form.confirmPassword}
          onChange={update("confirmPassword")}
          placeholder="Repeat your password"
          required
        />
        <Button type="submit" loading={loading} className="w-full">
          Create Account
        </Button>
      </form>

      <p className="mt-5 text-center text-body-sm text-text-secondary">
        Already have an account?{" "}
        <Link href="/login" className="text-accent hover:underline font-medium">
          Sign in
        </Link>
      </p>
    </>
  );
}
