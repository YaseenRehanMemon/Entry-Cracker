"use client";

import { useEffect, useState, useCallback } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import { Loader2, Search, Plus, Minus } from "lucide-react";

interface BookInfo {
  id: string;
  name: string;
  slug: string;
  _count: { chapters: number; userAccess: number };
}

interface UserInfo {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function AdminBooksPage() {
  const [books, setBooks] = useState<BookInfo[]>([]);
  const [selectedBook, setSelectedBook] = useState<string | null>(null);
  const [users, setUsers] = useState<UserInfo[]>([]);
  const [accessUserIds, setAccessUserIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchBooks = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/access");
      const data = await res.json();
      setBooks(data.books || []);
    } catch {
      toast("Failed to load books", "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);

  const selectBook = async (bookId: string) => {
    setSelectedBook(bookId);
    try {
      const [accessRes, usersRes] = await Promise.all([
        fetch(`/api/admin/access?bookId=${bookId}`),
        fetch("/api/admin/users"),
      ]);
      const accessData = await accessRes.json();
      const usersData = await usersRes.json();
      setAccessUserIds(new Set(accessData.userIds || []));
      setUsers(usersData.users || []);
    } catch {
      toast("Failed to load data", "error");
    }
  };

  const grantAccess = async (userId: string) => {
    if (!selectedBook) return;
    try {
      await fetch("/api/admin/access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, bookId: selectedBook }),
      });
      setAccessUserIds((prev) => new Set([...prev, userId]));
      toast("Access granted", "success");
    } catch {
      toast("Failed to grant access", "error");
    }
  };

  const revokeAccess = async (userId: string) => {
    if (!selectedBook) return;
    try {
      await fetch("/api/admin/access", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, bookId: selectedBook }),
      });
      setAccessUserIds((prev) => { const n = new Set(prev); n.delete(userId); return n; });
      toast("Access revoked", "success");
    } catch {
      toast("Failed to revoke access", "error");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <h1 className="text-h1 text-text-primary">Book Access</h1>

      {/* Book selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {books.map((b) => (
          <Card
            key={b.id}
            compact
            interactive
            onClick={() => selectBook(b.id)}
            className={selectedBook === b.id ? "!border-accent" : ""}
          >
            <h3 className="text-body font-medium text-text-primary">{b.name}</h3>
            <p className="text-body-sm text-text-tertiary">
              {b._count.chapters} chapters &middot; {b._count.userAccess} users
            </p>
          </Card>
        ))}
      </div>

      {/* User access list */}
      {selectedBook && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Has Access */}
          <div>
            <h2 className="text-h3 text-text-primary mb-3">
              Has Access <Badge variant="success">{accessUserIds.size}</Badge>
            </h2>
            <div className="bg-surface-secondary border border-border-default rounded-[12px] divide-y divide-border-default overflow-hidden max-h-[400px] overflow-y-auto">
              {users.filter((u) => accessUserIds.has(u.id)).map((u) => (
                <div key={u.id} className="flex items-center justify-between px-4 py-2.5">
                  <div>
                    <p className="text-body text-text-primary">{u.name}</p>
                    <p className="text-body-sm text-text-tertiary">{u.email}</p>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => revokeAccess(u.id)}>
                    <Minus className="h-3 w-3" /> Revoke
                  </Button>
                </div>
              ))}
              {users.filter((u) => accessUserIds.has(u.id)).length === 0 && (
                <p className="px-4 py-8 text-center text-body-sm text-text-tertiary">No users</p>
              )}
            </div>
          </div>

          {/* No Access */}
          <div>
            <h2 className="text-h3 text-text-primary mb-3">
              No Access <Badge variant="neutral">{users.filter((u) => !accessUserIds.has(u.id)).length}</Badge>
            </h2>
            <div className="bg-surface-secondary border border-border-default rounded-[12px] divide-y divide-border-default overflow-hidden max-h-[400px] overflow-y-auto">
              {users.filter((u) => !accessUserIds.has(u.id)).map((u) => (
                <div key={u.id} className="flex items-center justify-between px-4 py-2.5">
                  <div>
                    <p className="text-body text-text-primary">{u.name}</p>
                    <p className="text-body-sm text-text-tertiary">{u.email}</p>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => grantAccess(u.id)}>
                    <Plus className="h-3 w-3" /> Grant
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
