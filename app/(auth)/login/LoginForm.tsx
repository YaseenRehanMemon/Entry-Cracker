"use client";

import { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import WhatsAppHelpLink from "@/components/support/WhatsAppHelpLink";
import { Mail, Lock } from "lucide-react";

function LoginFormInner() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const searchParams = useSearchParams();

  const authError = searchParams.get("error");
  const authErrorMessage =
    authError === "Deactivated"
      ? "Your account has been deactivated. Please contact support."
      : authError === "TooManyDevices"
        ? "You are already logged in on 3 devices. Please log out from another device first."
        : authError === "OAuthAccountNotLinked"
          ? "This email is already linked to another sign-in method. Use that method first."
          : "";
  const rawCallbackUrl =
    searchParams.get("callbackUrl") ?? searchParams.get("callback") ?? "/dashboard";
  const callbackUrl = rawCallbackUrl.startsWith("/") && !rawCallbackUrl.startsWith("//")
    ? rawCallbackUrl
    : "/dashboard";
  const registerHref = `/register?callbackUrl=${encodeURIComponent(callbackUrl)}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await signIn("credentials", {
      redirect: false,
      email,
      password,
      callbackUrl,
    });

    setLoading(false);

    if (result?.error) {
      if (result.error.includes("three devices")) {
        setError("You are already logged in on 3 devices. Please log out from another device first.");
      } else {
        setError("Invalid email or password");
      }
    } else {
      window.location.href = callbackUrl;
    }
  };

  return (
    <>
      <h1 className="text-h1 text-text-primary text-center mb-1">Welcome back</h1>
      <p className="text-body-sm text-text-secondary text-center mb-6">Sign in to continue your preparation</p>

      {(error || authErrorMessage) && (
        <div className="mb-4 p-3 rounded-md bg-error-bg text-error text-body-sm text-center font-medium">
          {error || authErrorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <Input
          label="Email Address"
          type="email"
          icon={Mail}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          required
          autoFocus
        />
        <div>
          <Input
            label="Password"
            type="password"
            icon={Lock}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />
          <div className="text-right mt-1.5">
            <a
              href="mailto:support@mcq360.com?subject=MCQ360%20Password%20Help"
              className="text-caption text-accent hover:underline font-medium"
            >
              Need password help?
            </a>
          </div>
        </div>
        <Button type="submit" loading={loading} className="w-full">
          Sign In
        </Button>
      </form>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border-default"></div>
        </div>
        <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
          <span className="bg-surface-primary px-3 text-text-tertiary font-medium">Or continue with</span>
        </div>
      </div>

      <Button
        type="button"
        variant="secondary"
        className="w-full flex items-center justify-center gap-2.5 h-10"
        onClick={() => signIn("google", { callbackUrl })}
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24">
          <path
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            fill="#4285F4"
          />
          <path
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            fill="#34A853"
          />
          <path
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            fill="#FBBC05"
          />
          <path
            d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            fill="#EA4335"
          />
        </svg>
        Sign in with Google
      </Button>

      <p className="mt-5 text-center text-body-sm text-text-secondary">
        Don&apos;t have an account?{" "}
        <Link href={registerHref} className="text-accent hover:underline font-medium">
          Create an account
        </Link>
      </p>

      <WhatsAppHelpLink
        message="Hi, I need help signing in to MCQ360."
        label="Need quick login help?"
        description="Chat on WhatsApp"
        className="mt-5 w-full justify-start"
      />
    </>
  );
}

export default function LoginForm() {
  return (
    <Suspense>
      <LoginFormInner />
    </Suspense>
  );
}
