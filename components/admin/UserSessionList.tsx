"use client";

import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import Button from "@/components/ui/Button";
import { Smartphone, Monitor, Trash2, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Session {
  id: string;
  userAgent: string | null;
  ipAddress: string | null;
  createdAt: string;
  lastActiveAt: string;
}

interface UserSessionListProps {
  sessions: Session[];
}

export default function UserSessionList({ sessions: initialSessions }: UserSessionListProps) {
  const [sessions, setSessions] = useState(initialSessions);
  const [revoking, setRevoking] = useState<string | null>(null);
  const { toast } = useToast();

  const revokeSession = async (sessionId: string) => {
    setRevoking(sessionId);
    try {
      const res = await fetch("/api/admin/sessions/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId }),
      });

      if (res.ok) {
        setSessions((prev) => prev.filter((s) => s.id !== sessionId));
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
    return <p className="text-body-sm text-text-tertiary py-4">No active sessions.</p>;
  }

  return (
    <div className="space-y-3">
      {sessions.map((s) => {
        const isMobile = s.userAgent?.toLowerCase().includes("mobile") || false;
        return (
          <div key={s.id} className="flex items-center justify-between p-3 rounded-lg border border-border-default bg-surface-tertiary">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-surface-secondary flex items-center justify-center text-text-secondary">
                {isMobile ? <Smartphone className="h-5 w-5" /> : <Monitor className="h-5 w-5" />}
              </div>
              <div className="min-w-0">
                <p className="text-body-sm font-semibold text-text-primary truncate max-w-[200px]" title={s.userAgent || "Unknown Device"}>
                  {s.userAgent ? s.userAgent.split("(")[0].trim() : "Unknown Device"}
                </p>
                <div className="flex items-center gap-2 text-[10px] text-text-tertiary">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatDistanceToNow(new Date(s.createdAt))} ago
                  </span>
                  <span>•</span>
                  <span>{s.ipAddress || "Unknown IP"}</span>
                </div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              loading={revoking === s.id}
              onClick={() => revokeSession(s.id)}
              className="text-error hover:bg-error-bg"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        );
      })}
    </div>
  );
}
