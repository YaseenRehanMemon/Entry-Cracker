"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { User, Mail, Phone, Shield, Bell, CreditCard, Check } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "subscription", label: "Subscription", icon: CreditCard },
  { id: "security", label: "Security", icon: Shield },
  { id: "notifications", label: "Notifications", icon: Bell },
] as const;

type TabId = (typeof TABS)[number]["id"];

const ACADEMIC_GOALS = ["MDCAT", "ECAT", "NUST", "NUMS"];

export default function SettingsPage() {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState<TabId>("profile");
  const [name, setName] = useState(session?.user?.name || "");
  const [email] = useState(session?.user?.email || "");
  const [phone, setPhone] = useState("");
  const [selectedGoals, setSelectedGoals] = useState<Set<string>>(new Set(["MDCAT"]));

  const toggleGoal = (goal: string) => {
    const next = new Set(selectedGoals);
    next.has(goal) ? next.delete(goal) : next.add(goal);
    setSelectedGoals(next);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-h1 text-text-primary">Settings</h1>

      <div className="grid grid-cols-12 gap-6">
        {/* Tab navigation */}
        <div className="col-span-12 lg:col-span-3">
          <nav className="flex lg:flex-col gap-0.5 overflow-x-auto lg:overflow-visible">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-2.5 h-9 px-3 rounded-md text-body font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer",
                  activeTab === tab.id
                    ? "bg-surface-tertiary text-text-primary font-semibold"
                    : "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
                )}
              >
                <tab.icon className="h-4 w-4 shrink-0" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="col-span-12 lg:col-span-9">
          {activeTab === "profile" && (
            <div className="space-y-6">
              <h2 className="text-h3 text-text-primary">Profile Information</h2>

              {/* Avatar */}
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-md bg-accent text-white flex items-center justify-center text-h2 font-bold">
                  {session?.user?.name?.[0]?.toUpperCase() || "?"}
                </div>
                <div>
                  <p className="text-body font-medium text-text-primary">{session?.user?.name}</p>
                  <p className="text-body-sm text-text-secondary">{session?.user?.email}</p>
                </div>
              </div>

              <div className="space-y-3 max-w-md">
                <Input
                  label="Full Name"
                  icon={User}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                />
                <Input
                  label="Email Address"
                  icon={Mail}
                  value={email}
                  disabled
                  placeholder="your@email.com"
                />
                <Input
                  label="Phone Number"
                  icon={Phone}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+92 300 1234567"
                />

                {/* Academic Goals */}
                <div>
                  <label className="text-caption font-medium text-text-primary block mb-2">
                    Academic Goals
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {ACADEMIC_GOALS.map((goal) => (
                      <button
                        key={goal}
                        onClick={() => toggleGoal(goal)}
                        className={cn(
                          "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-body-sm font-medium transition-colors duration-150 cursor-pointer",
                          selectedGoals.has(goal)
                            ? "bg-accent text-white"
                            : "bg-surface-tertiary text-text-secondary hover:bg-surface-hover"
                        )}
                      >
                        {selectedGoals.has(goal) && <Check className="h-3.5 w-3.5" />}
                        {goal}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button>Save Changes</Button>
                  <Button variant="ghost">Cancel</Button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "subscription" && (
            <div className="space-y-4">
              <h2 className="text-h3 text-text-primary">Subscription</h2>
              <div className="p-4 rounded-md bg-accent-subtle">
                <p className="text-body font-medium text-accent">Free Plan</p>
                <p className="text-body-sm text-text-secondary mt-1">
                  You have access to free demo chapters. Upgrade to unlock all books.
                </p>
              </div>
              <Button>Upgrade Plan</Button>
            </div>
          )}

          {activeTab === "security" && (
            <div className="space-y-6">
              <h2 className="text-h3 text-text-primary">Security</h2>
              <div className="space-y-3 max-w-md">
                <Input
                  label="Current Password"
                  type="password"
                  placeholder="Enter current password"
                />
                <Input
                  label="New Password"
                  type="password"
                  placeholder="Enter new password"
                />
                <Input
                  label="Confirm New Password"
                  type="password"
                  placeholder="Confirm new password"
                />
                <Button>Update Password</Button>
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="space-y-4">
              <h2 className="text-h3 text-text-primary">Notifications</h2>
              <div className="space-y-1">
                {[
                  { label: "Weekly progress reports", desc: "Get a summary of your performance each week" },
                  { label: "New book alerts", desc: "Be notified when new MCQ books are added" },
                  { label: "Study reminders", desc: "Daily reminders to keep your streak going" },
                ].map((item) => (
                  <div key={item.label} className="flex items-start justify-between gap-4 px-3 py-3 rounded-md hover:bg-surface-hover transition-colors duration-150">
                    <div>
                      <p className="text-body font-medium text-text-primary">{item.label}</p>
                      <p className="text-body-sm text-text-secondary">{item.desc}</p>
                    </div>
                    <div className="w-10 h-6 rounded-full bg-accent cursor-pointer shrink-0 relative">
                      <div className="absolute right-0.5 top-0.5 w-5 h-5 rounded-full bg-white transition-all duration-200" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
