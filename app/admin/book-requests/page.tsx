"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Loader2, Check, X, Clock, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

interface BookRequest {
  id: string;
  bookName: string;
  subject: string | null;
  exam: string | null;
  notes: string | null;
  status: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export default function AdminBookRequestsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<BookRequest[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  useEffect(() => {
    if (session && session.user?.role !== "ADMIN") {
      router.replace("/dashboard");
    }
  }, [session, router]);

  useEffect(() => {
    fetchRequests();
  }, [statusFilter]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const url = statusFilter === "all" 
        ? "/api/admin/book-requests" 
        : `/api/admin/book-requests?status=${statusFilter}`;
      const res = await fetch(url);
      const data = await res.json();
      setRequests(data.requests || []);
    } catch (err) {
      console.error("Failed to fetch requests:", err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch("/api/admin/book-requests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });

      if (res.ok) {
        fetchRequests();
      }
    } catch (err) {
      console.error("Failed to update:", err);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      PENDING: "bg-warning-bg text-warning",
      ADDED: "bg-success-bg text-success",
      REJECTED: "bg-error-bg text-error",
    };
    return styles[status] || "bg-surface-tertiary text-text-secondary";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-h1 text-text-primary">Book Requests</h1>
        <div className="flex items-center gap-2">
          {["all", "PENDING", "ADDED", "REJECTED"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={cn(
                "px-3 py-1.5 rounded-md text-xs font-semibold transition-colors",
                statusFilter === status
                  ? "bg-accent text-white"
                  : "bg-surface-secondary text-text-secondary hover:text-text-primary"
              )}
            >
              {status === "all" ? "All" : status}
            </button>
          ))}
        </div>
      </div>

      {requests.length === 0 ? (
        <div className="text-center py-16">
          <BookOpen className="h-12 w-12 text-text-tertiary mx-auto mb-4" />
          <p className="text-body text-text-secondary">No book requests found</p>
        </div>
      ) : (
        <div className="border border-border-default rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border-default bg-surface-tertiary">
                <th className="text-left px-4 py-3 text-caption text-text-tertiary font-medium">Book</th>
                <th className="text-left px-4 py-3 text-caption text-text-tertiary font-medium">Subject / Exam</th>
                <th className="text-left px-4 py-3 text-caption text-text-tertiary font-medium">Requested By</th>
                <th className="text-left px-4 py-3 text-caption text-text-tertiary font-medium">Date</th>
                <th className="text-left px-4 py-3 text-caption text-text-tertiary font-medium">Status</th>
                <th className="text-left px-4 py-3 text-caption text-text-tertiary font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              {requests.map((request) => (
                <tr key={request.id} className="hover:bg-surface-hover">
                  <td className="px-4 py-3">
                    <p className="text-body-sm font-medium text-text-primary">{request.bookName}</p>
                    {request.notes && (
                      <p className="text-caption text-text-tertiary mt-0.5">{request.notes}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-body-sm text-text-secondary">
                    {request.subject || "-"} / {request.exam || "-"}
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-body-sm font-medium text-text-primary">{request.user.name}</p>
                    <p className="text-caption text-text-tertiary">{request.user.email}</p>
                  </td>
                  <td className="px-4 py-3 text-body-sm text-text-secondary">
                    {new Date(request.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold uppercase", getStatusBadge(request.status))}>
                      {request.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {request.status === "PENDING" && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => updateStatus(request.id, "ADDED")}
                          className="p-1.5 rounded hover:bg-success-bg text-success transition-colors"
                          title="Mark as Added"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => updateStatus(request.id, "REJECTED")}
                          className="p-1.5 rounded hover:bg-error-bg text-error transition-colors"
                          title="Reject"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}