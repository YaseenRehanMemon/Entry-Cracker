import { APP_NAME } from "@/lib/constants";
import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-surface-primary flex flex-col items-center justify-center px-4 py-8">
      <Link href="/" className="text-h2 font-bold text-text-primary mb-8">
        {APP_NAME}
      </Link>
      <div className="w-full max-w-[400px] bg-surface-secondary border border-border-default rounded-[14px] p-6 shadow-sm dark:shadow-none">
        {children}
      </div>
    </div>
  );
}
