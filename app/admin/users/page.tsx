"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import Link from "next/link";
import { Search, Loader2, BarChart3 } from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  _count: { attempts: number; bookAccess: number };
}

export default function AdminUsersPage() {
  const { data: session } = useSession();
  const currentUserId = session?.user?.id;
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchUsers = useCallback(async (q = "") => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users?search=${encodeURIComponent(q)}`);
      const data = await res.json();
      setUsers(data.users || []);
    } catch {
      toast("Failed to load users", "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchUsers(search);
  };

  const toggleRole = async (userId: string, currentRole: string) => {
    if (userId === currentUserId) {
      toast("You cannot change your own role", "error");
      return;
    }
    const newRole = currentRole === "ADMIN" ? "USER" : "ADMIN";
    try {
      await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, role: newRole }),
      });
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
      toast(`Role changed to ${newRole}`, "success");
    } catch {
      toast("Failed to update role", "error");
    }
  };

  const toggleActive = async (userId: string, isActive: boolean) => {
    if (userId === currentUserId) {
      toast("You cannot deactivate your own account", "error");
      return;
    }
    try {
      await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, isActive: !isActive }),
      });
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, isActive: !isActive } : u)));
      toast(isActive ? "User deactivated" : "User activated", "success");
    } catch {
      toast("Failed to update status", "error");
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="text-h1 text-text-primary">Users</h1>

      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-tertiary" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className="h-9 w-full pl-9 pr-3 bg-surface-tertiary border border-border-default rounded-md text-body-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent transition-colors duration-150"
          />
        </div>
        <Button type="submit" size="sm">Search</Button>
      </form>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-accent" />
        </div>
      ) : (
        <div className="border border-border-default rounded-md overflow-x-auto">
          <table className="w-full text-sm min-w-[700px]">
            <thead>
              <tr className="border-b border-border-default bg-surface-tertiary">
                <th className="text-left px-4 py-2 text-caption text-text-tertiary font-medium">Name</th>
                <th className="text-left px-4 py-2 text-caption text-text-tertiary font-medium">Email</th>
                <th className="text-left px-4 py-2 text-caption text-text-tertiary font-medium">Role</th>
                <th className="text-left px-4 py-2 text-caption text-text-tertiary font-medium">Status</th>
                <th className="text-left px-4 py-2 text-caption text-text-tertiary font-medium">Attempts</th>
                <th className="text-left px-4 py-2 text-caption text-text-tertiary font-medium">Books</th>
                <th className="text-left px-4 py-2 text-caption text-text-tertiary font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-2.5 text-body-sm text-text-primary font-medium">{u.name}</td>
                  <td className="px-4 py-2.5 text-body-sm text-text-secondary">{u.email}</td>
                  <td className="px-4 py-2.5">
                    <Badge variant={u.role === "ADMIN" ? "accent" : "neutral"}>{u.role}</Badge>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={`inline-block w-2 h-2 rounded-full ${u.isActive ? "bg-success" : "bg-error"}`} />
                  </td>
                  <td className="px-4 py-2.5 text-body-sm text-text-tertiary">{u._count.attempts}</td>
                  <td className="px-4 py-2.5 text-body-sm text-text-tertiary">{u._count.bookAccess}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex gap-1.5">
                      <Link href={`/admin/users/${u.id}`}>
                        <Button size="sm" variant="ghost" title="View Progress">
                          <BarChart3 className="h-4 w-4" />
                        </Button>
                      </Link>
                      <Button size="sm" variant="ghost" onClick={() => toggleRole(u.id, u.role)}>
                        {u.role === "ADMIN" ? "Demote" : "Promote"}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => toggleActive(u.id, u.isActive)}>
                        {u.isActive ? "Deactivate" : "Activate"}
                      </Button>
                    </div>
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
