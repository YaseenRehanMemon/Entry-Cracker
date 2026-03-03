"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { User, Mail, Phone, Shield, Bell, CreditCard, Check, Loader2, Clock, ExternalLink, Play } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import type { PurchaseInfo } from "@/types";
import { resetOnboarding } from "@/lib/onboarding";

const TABS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "subscription", label: "Subscription", icon: CreditCard },
  { id: "security", label: "Security", icon: Shield },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "help", label: "Help", icon: Play },
] as const;

type TabId = (typeof TABS)[number]["id"];

const ACADEMIC_GOALS = ["MDCAT", "ECAT", "NUST", "NUMS"];

interface UserSettings {
  name: string;
  email: string;
  phone: string | null;
  academicGoals: string[];
  notifyWeekly: boolean;
  notifyNewBooks: boolean;
  notifyReminder: boolean;
}

export default function SettingsPage() {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState<TabId>("profile");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Profile fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedGoals, setSelectedGoals] = useState<Set<string>>(new Set());

  // Notification fields
  const [notifyWeekly, setNotifyWeekly] = useState(true);
  const [notifyNewBooks, setNotifyNewBooks] = useState(true);
  const [notifyReminder, setNotifyReminder] = useState(true);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Purchases
  const [purchases, setPurchases] = useState<PurchaseInfo[]>([]);

  const clearMessage = useCallback(() => {
    setTimeout(() => setMessage(null), 3000);
  }, []);

  // Load settings from API
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/settings");
        if (!res.ok) throw new Error();
        const data = await res.json();
        const u: UserSettings = data.user;
        setName(u.name);
        setEmail(u.email);
        setPhone(u.phone || "");
        setSelectedGoals(new Set(u.academicGoals));
        setNotifyWeekly(u.notifyWeekly);
        setNotifyNewBooks(u.notifyNewBooks);
        setNotifyReminder(u.notifyReminder);
      } catch {
        // Fallback to session data
        setName(session?.user?.name || "");
        setEmail(session?.user?.email || "");
      } finally {
        setLoading(false);
      }
    }
    async function loadPurchases() {
      try {
        const res = await fetch("/api/purchases");
        if (res.ok) {
          const data = await res.json();
          setPurchases(data.purchases || []);
        }
      } catch {}
    }
    load();
    loadPurchases();
  }, [session]);

  const saveProfile = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "profile",
          name,
          phone: phone || null,
          academicGoals: Array.from(selectedGoals),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");
      setMessage({ type: "success", text: "Profile updated successfully" });
      clearMessage();
    } catch (err) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Failed to save" });
    } finally {
      setSaving(false);
    }
  };

  const saveNotifications = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "notifications",
          notifyWeekly,
          notifyNewBooks,
          notifyReminder,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save");
      setMessage({ type: "success", text: "Notification preferences saved" });
      clearMessage();
    } catch (err) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Failed to save" });
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async () => {
    if (newPassword !== confirmPassword) {
      setMessage({ type: "error", text: "Passwords do not match" });
      return;
    }
    if (newPassword.length < 8) {
      setMessage({ type: "error", text: "Password must be at least 8 characters" });
      return;
    }

    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "password",
          currentPassword,
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to change password");
      setMessage({ type: "success", text: "Password changed successfully" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      clearMessage();
    } catch (err) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Failed to change password" });
    } finally {
      setSaving(false);
    }
  };

  const toggleGoal = (goal: string) => {
    const next = new Set(selectedGoals);
    next.has(goal) ? next.delete(goal) : next.add(goal);
    setSelectedGoals(next);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-h1 text-text-primary">Settings</h1>

      {/* Status message */}
      {message && (
        <div
          className={cn(
            "px-4 py-3 rounded-md text-body-sm font-medium",
            message.type === "success" ? "bg-success-bg text-success" : "bg-error-bg text-error"
          )}
        >
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-12 gap-6">
        {/* Tab navigation */}
        <div className="col-span-12 lg:col-span-3">
          <nav className="flex lg:flex-col gap-0.5 overflow-x-auto lg:overflow-visible">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setMessage(null); }}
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
                  {name?.[0]?.toUpperCase() || "?"}
                </div>
                <div>
                  <p className="text-body font-medium text-text-primary">{name}</p>
                  <p className="text-body-sm text-text-secondary">{email}</p>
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
                  <Button onClick={saveProfile} loading={saving}>Save Changes</Button>
                  <Button variant="ghost" onClick={() => window.location.reload()}>Cancel</Button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "subscription" && (
            <div className="space-y-5">
              <h2 className="text-h3 text-text-primary">Subscription & Purchases</h2>

              {/* Active purchases */}
              {purchases.filter((p) => p.status === "APPROVED").length > 0 ? (
                <div className="space-y-2">
                  <h3 className="text-body font-medium text-text-primary">Active Access</h3>
                  {purchases.filter((p) => p.status === "APPROVED").map((p) => (
                    <div key={p.id} className="flex items-center justify-between p-3 rounded-md bg-success-bg">
                      <div>
                        <p className="text-body-sm font-medium text-text-primary">
                          {p.bookName || p.bundleLabel}
                        </p>
                        <p className="text-caption text-text-secondary">
                          {p.endDate
                            ? `Expires ${new Date(p.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`
                            : "Lifetime access"}
                        </p>
                      </div>
                      <Check className="h-4 w-4 text-success" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-md bg-accent-subtle">
                  <p className="text-body font-medium text-accent">Free Plan</p>
                  <p className="text-body-sm text-text-secondary mt-1">
                    You have access to free demo chapters. Purchase books to unlock all content.
                  </p>
                </div>
              )}

              {/* Pending purchases */}
              {purchases.filter((p) => p.status === "PENDING").length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-body font-medium text-text-primary">Pending Review</h3>
                  {purchases.filter((p) => p.status === "PENDING").map((p) => (
                    <div key={p.id} className="flex items-center justify-between p-3 rounded-md bg-warning-bg">
                      <div>
                        <p className="text-body-sm font-medium text-text-primary">
                          {p.bookName || p.bundleLabel}
                        </p>
                        <p className="text-caption text-text-secondary">
                          Rs. {p.amount.toLocaleString()} · Submitted {new Date(p.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                        </p>
                      </div>
                      <Clock className="h-4 w-4 text-warning" />
                    </div>
                  ))}
                </div>
              )}

              <Link href="/pricing">
                <Button>
                  <ExternalLink className="h-4 w-4" />
                  View Pricing & Buy
                </Button>
              </Link>
            </div>
          )}

          {activeTab === "security" && (
            <div className="space-y-6">
              <h2 className="text-h3 text-text-primary">Change Password</h2>
              <div className="space-y-3 max-w-md">
                <Input
                  label="Current Password"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                />
                <Input
                  label="New Password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                />
                <Input
                  label="Confirm New Password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                />
                <Button onClick={changePassword} loading={saving}>Update Password</Button>
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="space-y-4">
              <h2 className="text-h3 text-text-primary">Notifications</h2>
              <div className="space-y-1">
                {[
                  { label: "Weekly progress reports", desc: "Get a summary of your performance each week", value: notifyWeekly, setter: setNotifyWeekly },
                  { label: "New book alerts", desc: "Be notified when new MCQ books are added", value: notifyNewBooks, setter: setNotifyNewBooks },
                  { label: "Study reminders", desc: "Daily reminders to keep your streak going", value: notifyReminder, setter: setNotifyReminder },
                ].map((item) => (
                  <div key={item.label} className="flex items-start justify-between gap-4 px-3 py-3 rounded-md hover:bg-surface-hover transition-colors duration-150">
                    <div>
                      <p className="text-body font-medium text-text-primary">{item.label}</p>
                      <p className="text-body-sm text-text-secondary">{item.desc}</p>
                    </div>
                    <button
                      role="switch"
                      aria-checked={item.value}
                      onClick={() => item.setter(!item.value)}
                      className={cn(
                        "w-10 h-6 rounded-full shrink-0 relative transition-colors duration-200 cursor-pointer",
                        item.value ? "bg-accent" : "bg-surface-tertiary"
                      )}
                    >
                      <div
                        className={cn(
                          "absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all duration-200",
                          item.value ? "right-0.5" : "left-0.5"
                        )}
                      />
                    </button>
                  </div>
                ))}
              </div>
              <div className="pt-2">
                <Button onClick={saveNotifications} loading={saving}>Save Preferences</Button>
              </div>
            </div>
          )}

          {activeTab === "help" && (
            <div className="space-y-6">
              <h2 className="text-h3 text-text-primary">Help & Support</h2>

              {/* Onboarding */}
              <div className="p-4 rounded-md bg-surface-secondary border border-border-default">
                <h3 className="text-body font-semibold text-text-primary mb-2">Retake Onboarding Tour</h3>
                <p className="text-body-sm text-text-secondary mb-3">
                  Want to see the welcome tour again? Click the button below to reset and retake the onboarding.
                </p>
                <Button
                  onClick={() => {
                    resetOnboarding();
                    window.location.href = "/dashboard";
                  }}
                  variant="secondary"
                >
                  <Play className="h-4 w-4" />
                  Retake Tour
                </Button>
              </div>

              {/* Contact */}
              <div className="p-4 rounded-md bg-accent-subtle border border-accent/20">
                <h3 className="text-body font-semibold text-text-primary mb-2">Need Help?</h3>
                <p className="text-body-sm text-text-secondary mb-3">
                  Have questions or facing issues? Contact our support team.
                </p>
                <a href="mailto:support@entrycracker.com">
                  <Button variant="primary">
                    <Mail className="h-4 w-4" />
                    Contact Support
                  </Button>
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
