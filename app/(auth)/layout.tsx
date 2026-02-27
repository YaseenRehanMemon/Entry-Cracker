import { APP_NAME } from "@/lib/constants";
import { BookOpen, Target, BarChart3 } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-surface-primary flex">
      {/* Left panel — flat surface (desktop only) */}
      <div className="hidden lg:flex lg:w-[45%] bg-surface-tertiary border-r border-border-default flex-col justify-center px-12">
        <div>
          <h1 className="text-h1 text-text-primary tracking-tight mb-2">{APP_NAME}</h1>
          <p className="text-body text-text-secondary mb-10">
            Master your entry test preparation with smart practice and real exam simulation.
          </p>

          <div className="space-y-3">
            {[
              { icon: BookOpen, label: "8,000+ MCQs", desc: "From top books" },
              { icon: Target, label: "Real Exam Feel", desc: "Timed test mode" },
              { icon: BarChart3, label: "Smart Analytics", desc: "Track your progress" },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-3 px-4 py-3 rounded-md bg-surface-secondary border border-border-default"
              >
                <div className="w-9 h-9 rounded-md bg-accent-subtle flex items-center justify-center shrink-0">
                  <item.icon className="h-[18px] w-[18px] text-accent" />
                </div>
                <div>
                  <p className="text-body-sm font-medium text-text-primary">{item.label}</p>
                  <p className="text-caption text-text-tertiary">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form area */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        {/* Mobile logo */}
        <div className="lg:hidden mb-8 text-center">
          <span className="text-h1 font-semibold text-text-primary block">{APP_NAME}</span>
        </div>

        <div className="w-full max-w-[400px]">
          {children}
        </div>
      </div>
    </div>
  );
}
