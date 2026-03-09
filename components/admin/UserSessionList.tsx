"use client";

import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/Toast";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { Smartphone, Monitor, Trash2, Clock, ShieldCheck } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Session {
  id: string;
  userAgent: string | null;
  ipAddress: string | null;
  createdAt: string;
  lastActiveAt: string;
  isCurrent?: boolean;
}

interface UserSessionListProps {
  sessions: Session[];
  revokeEndpoint?: string;
  allowCurrentRevoke?: boolean;
  emptyMessage?: string;
  currentLabel?: string;
  onSessionsChange?: (sessions: Session[]) => void;
}

export default function UserSessionList({
  sessions: initialSessions,
  revokeEndpoint = "/api/admin/sessions/revoke",
  allowCurrentRevoke = true,
  emptyMessage = "No active sessions.",
  currentLabel = "This device",
  onSessionsChange,
}: UserSessionListProps) {
  const [sessions, setSessions] = useState(initialSessions);
  const [revoking, setRevoking] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    setSessions(initialSessions);
  }, [initialSessions]);

  const revokeSession = async (sessionId: string) => {
    setRevoking(sessionId);
    try {
      const res = await fetch(revokeEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });

      if (res.ok) {
        setSessions((prev) => {
          const next = prev.filter((s) => s.id !== sessionId);
          onSessionsChange?.(next);
          return next;
        });
        toast("Session revoked successfully", "success");
      } else {
        toast("Failed to revoke session", "error");
      }
    } catch {
      toast("An error occurred", "error");
    } finally {
      setRevoking(null);
    }
  };

  if (sessions.length === 0) {
    return <p className="text-body-sm text-text-tertiary py-4">{emptyMessage}</p>;
  }

  return (
    <div className="space-y-3">
      {sessions.map((s) => {
        const isMobile = s.userAgent?.toLowerCase().includes("mobile") || false;
        return (
          <div key={s.id} className="flex items-center justify-between gap-4 p-4 rounded-xl border border-border-default bg-surface-tertiary">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-surface-secondary border border-border-default flex items-center justify-center text-text-secondary shrink-0">
                {isMobile ? <Smartphone className="h-5 w-5" /> : <Monitor className="h-5 w-5" />}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-body-sm font-semibold text-text-primary truncate max-w-[240px]" title={s.userAgent || "Unknown Device"}>
                    {s.userAgent ? s.userAgent.split("(")[0].trim() : "Unknown Device"}
                  </p>
                  {s.isCurrent && (
                    <Badge variant="accent" size="sm">
                      <ShieldCheck className="h-3 w-3" />
                      {currentLabel}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2 text-[10px] text-text-tertiary flex-wrap">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Active {formatDistanceToNow(new Date(s.lastActiveAt))} ago
                  </span>
                  <span>•</span>
                  <span>{s.ipAddress || "Unknown IP"}</span>
                  <span>•</span>
                  <span>Signed in {formatDistanceToNow(new Date(s.createdAt))} ago</span>
                </div>
              </div>
            </div>
            {(!s.isCurrent || allowCurrentRevoke) ? (
              <Button
                variant="ghost"
                size="sm"
                loading={revoking === s.id}
                onClick={() => revokeSession(s.id)}
                className="text-error hover:bg-error-bg shrink-0"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            ) : (
              <span className="text-caption text-text-tertiary shrink-0">Current</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
