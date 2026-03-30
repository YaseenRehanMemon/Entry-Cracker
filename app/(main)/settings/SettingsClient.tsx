"use client";

import { useState, useEffect, useCallback } from "react";
import { signOut, useSession } from "next-auth/react";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import UserSessionList from "@/components/admin/UserSessionList";
import {
  User,
  Mail,
  Phone,
  Shield,
  Bell,
  CreditCard,
  Check,
  Loader2,
  Clock,
  ExternalLink,
  Play,
  Laptop,
  ShieldCheck,
} from "lucide-react";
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

const ACADEMIC_GOALS = ["MDCAT", "ECAT", "NET"];

interface UserSettings {
  name: string;
  email: string;
  phone: string | null;
  academicGoals: string[];
  notifyWeekly: boolean;
  notifyNewBooks: boolean;
  notifyReminder: boolean;
}

interface DeviceSession {
  id: string;
  userAgent: string | null;
  ipAddress: string | null;
  createdAt: string;
  lastActiveAt: string;
  isCurrent?: boolean;
}

export default function SettingsClient() {
  const { data: session, update } = useSession();
  const [activeTab, setActiveTab] = useState<TabId>("profile");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedGoals, setSelectedGoals] = useState<Set<string>>(new Set());

  const [notifyWeekly, setNotifyWeekly] = useState(true);
  const [notifyNewBooks, setNotifyNewBooks] = useState(true);
  const [notifyReminder, setNotifyReminder] = useState(true);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [purchases, setPurchases] = useState<PurchaseInfo[]>([]);
  const [deviceSessions, setDeviceSessions] = useState<DeviceSession[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [sessionActionLoading, setSessionActionLoading] = useState(false);

  const clearMessage = useCallback(() => {
    setTimeout(() => setMessage(null), 3000);
  }, []);

  const loadDeviceSessions = useCallback(async () => {
    setSessionsLoading(true);
    try {
      const res = await fetch("/api/sessions");
      if (!res.ok) throw new Error();
      const data = await res.json();
      setDeviceSessions(data.sessions || []);
    } catch {
      setDeviceSessions([]);
    } finally {
      setSessionsLoading(false);
    }
  }, []);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/settings");
        if (!res.ok) throw new Error();
        const data = await res.json();
        const userSettings: UserSettings = data.user;
        setName(userSettings.name);
        setEmail(userSettings.email);
        setPhone(userSettings.phone || "");
        setSelectedGoals(new Set(userSettings.academicGoals));
        setNotifyWeekly(userSettings.notifyWeekly);
        setNotifyNewBooks(userSettings.notifyNewBooks);
        setNotifyReminder(userSettings.notifyReminder);
      } catch {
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
    loadDeviceSessions();
  }, [loadDeviceSessions, session]);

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
      await update({
        user: {
          ...session?.user,
          name,
        },
        academicGoals: Array.from(selectedGoals),
      });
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

  const revokeOtherDevices = async () => {
    setSessionActionLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/sessions/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ allOther: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to sign out other devices");
      setDeviceSessions((prev) => prev.filter((item) => item.isCurrent));
      setMessage({ type: "success", text: "Signed out all other devices" });
      clearMessage();
    } catch (err) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Failed to sign out other devices" });
    } finally {
      setSessionActionLoading(false);
    }
  };

  const toggleGoal = (goal: string) => {
    const next = new Set(selectedGoals);
    if (next.has(goal)) {
      next.delete(goal);
    } else {
      next.add(goal);
    }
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
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-h1 text-text-primary">Settings</h1>
          <p className="text-body text-text-secondary mt-1">Manage your profile, purchases, and devices.</p>
        </div>
        <div className="rounded-2xl border border-border-default bg-surface-secondary px-4 py-3 min-w-[220px]">
          <p className="text-overline text-text-tertiary">Account</p>
          <p className="text-body font-semibold text-text-primary mt-1">{session?.user?.name}</p>
          <p className="text-caption text-text-secondary">{session?.user?.email}</p>
        </div>
      </div>

      {message && (
        <div
          className={cn(
            "px-4 py-3 rounded-xl text-body-sm font-medium border",
            message.type === "success"
              ? "bg-success-bg text-success border-success/20"
              : "bg-error-bg text-error border-error/20"
          )}
        >
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-3">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible rounded-2xl border border-border-default bg-surface-secondary p-2">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setMessage(null); }}
                className={cn(
                  "flex items-center gap-2.5 h-10 px-3 rounded-xl text-body font-medium whitespace-nowrap transition-colors duration-150 cursor-pointer",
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

        <div className="col-span-12 lg:col-span-9">
          {activeTab === "profile" && (
            <div className="rounded-2xl border border-border-default bg-surface-secondary p-6 space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-accent text-white flex items-center justify-center text-h2 font-bold">
                  {name?.[0]?.toUpperCase() || "?"}
                </div>
                <div>
                  <h2 className="text-h3 text-text-primary">Profile Information</h2>
                  <p className="text-body-sm text-text-secondary mt-1">Keep your study targets and contact details updated.</p>
                </div>
              </div>

              <div className="space-y-4 max-w-xl">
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
                          "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-body-sm font-medium transition-colors duration-150 cursor-pointer border",
                          selectedGoals.has(goal)
                            ? "bg-accent text-white border-accent"
                            : "bg-surface-primary text-text-secondary border-border-default hover:bg-surface-hover"
                        )}
                      >
                        {selectedGoals.has(goal) && <Check className="h-3.5 w-3.5" />}
                        {goal}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button onClick={saveProfile} loading={saving}>Save Changes</Button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "subscription" && (
            <div className="rounded-2xl border border-border-default bg-surface-secondary p-6 space-y-5">
              <h2 className="text-h3 text-text-primary">Subscription & Purchases</h2>

              {purchases.filter((item) => item.status === "APPROVED").length > 0 ? (
                <div className="space-y-2">
                  <h3 className="text-body font-medium text-text-primary">Active Access</h3>
                  {purchases.filter((item) => item.status === "APPROVED").map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-4 rounded-xl bg-success-bg border border-success/15">
                      <div>
                        <p className="text-body-sm font-medium text-text-primary">
                          {item.bookName || item.bundleLabel}
                        </p>
                        <p className="text-caption text-text-secondary">
                          {item.endDate
                            ? `Expires ${new Date(item.endDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`
                            : "Lifetime access"}
                        </p>
                      </div>
                      <Check className="h-4 w-4 text-success" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-accent-subtle border border-accent/20">
                  <p className="text-body font-medium text-accent">Free Plan</p>
                  <p className="text-body-sm text-text-secondary mt-1">
                    You have access to free demo chapters. Purchase books to unlock all content.
                  </p>
                </div>
              )}

              {purchases.filter((item) => item.status === "PENDING").length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-body font-medium text-text-primary">Pending Review</h3>
                  {purchases.filter((item) => item.status === "PENDING").map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-4 rounded-xl bg-warning-bg border border-warning/15">
                      <div>
                        <p className="text-body-sm font-medium text-text-primary">
                          {item.bookName || item.bundleLabel}
                        </p>
                        <p className="text-caption text-text-secondary">
                          Rs. {item.amount.toLocaleString()} · Submitted {new Date(item.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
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
              <div className="rounded-2xl border border-border-default bg-surface-secondary p-6 space-y-5">
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-5 w-5 text-accent" />
                  <div>
                    <h2 className="text-h3 text-text-primary">Security</h2>
                    <p className="text-body-sm text-text-secondary mt-1">Change your password and manage signed-in devices.</p>
                  </div>
                </div>

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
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

                  <div className="rounded-2xl border border-border-default bg-surface-primary p-5 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-accent-subtle text-accent flex items-center justify-center">
                        <Laptop className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-body font-semibold text-text-primary">{deviceSessions.length} active devices</p>
                        <p className="text-caption text-text-secondary">Your account stays limited to 3 signed-in devices.</p>
                      </div>
                    </div>
                    <div className="flex gap-3 flex-wrap">
                      <Button
                        variant="secondary"
                        onClick={revokeOtherDevices}
                        loading={sessionActionLoading}
                        disabled={deviceSessions.filter((item) => !item.isCurrent).length === 0}
                      >
                        Sign Out Other Devices
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => signOut({ callbackUrl: "/login" })}
                      >
                        Sign Out This Device
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-border-default bg-surface-secondary p-6 space-y-4">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div>
                    <h3 className="text-h3 text-text-primary">Logged In Devices</h3>
                    <p className="text-body-sm text-text-secondary mt-1">Review recent activity and remove sessions you do not recognize.</p>
                  </div>
                  <Button variant="ghost" onClick={loadDeviceSessions} disabled={sessionsLoading}>
                    Refresh
                  </Button>
                </div>

                {sessionsLoading ? (
                  <div className="flex items-center justify-center py-10">
                    <Loader2 className="h-5 w-5 animate-spin text-accent" />
                  </div>
                ) : (
                  <UserSessionList
                    sessions={deviceSessions}
                    revokeEndpoint="/api/sessions/revoke"
                    allowCurrentRevoke={false}
                    emptyMessage="No active devices found."
                    onSessionsChange={setDeviceSessions}
                  />
                )}
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="rounded-2xl border border-border-default bg-surface-secondary p-6 space-y-4">
              <h2 className="text-h3 text-text-primary">Notifications</h2>
              <div className="space-y-1">
                {[
                  { label: "Weekly progress reports", desc: "Get a summary of your performance each week", value: notifyWeekly, setter: setNotifyWeekly },
                  { label: "New book alerts", desc: "Be notified when new MCQ books are added", value: notifyNewBooks, setter: setNotifyNewBooks },
                  { label: "Study reminders", desc: "Daily reminders to keep your streak going", value: notifyReminder, setter: setNotifyReminder },
                ].map((item) => (
                  <div key={item.label} className="flex items-start justify-between gap-4 px-3 py-3 rounded-xl hover:bg-surface-hover transition-colors duration-150">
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
              <div className="rounded-2xl border border-border-default bg-surface-secondary p-6">
                <h2 className="text-h3 text-text-primary mb-2">Retake Onboarding Tour</h2>
                <p className="text-body-sm text-text-secondary mb-4">
                  Reset the onboarding and head back to the dashboard to see it again.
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

              <div className="rounded-2xl border border-accent/20 bg-accent-subtle p-6">
                <h3 className="text-body font-semibold text-text-primary mb-2">Need Help?</h3>
                <p className="text-body-sm text-text-secondary mb-4">
                  Have questions or facing issues? Contact our support team.
                </p>
                <a href="mailto:support@mcq360.com">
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
