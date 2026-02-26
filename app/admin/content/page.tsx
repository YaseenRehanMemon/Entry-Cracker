export const dynamic = "force-dynamic";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

export default async function AdminContentPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");
  const books = await prisma.book.findMany({
    include: {
      subject: { include: { exam: true } },
      chapters: {
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { questions: true } } },
      },
    },
  });

  return (
    <div className="space-y-5">
      <h1 className="text-h1 text-text-primary">Content</h1>

      {books.map((book) => {
        const totalQ = book.chapters.reduce((s, c) => s + c._count.questions, 0);
        return (
          <div key={book.id}>
            <div className="flex items-center gap-2 mb-3">
              <h2 className="text-h3 text-text-primary">{book.name}</h2>
              <Badge variant="neutral">{book.subject.exam.name}</Badge>
              <Badge variant="accent">{totalQ.toLocaleString()} MCQs</Badge>
            </div>
            <div className="bg-surface-secondary border border-border-default rounded-[12px] divide-y divide-border-default overflow-hidden">
              {book.chapters.map((ch, i) => (
                <div key={ch.id} className="flex items-center justify-between px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-caption text-text-tertiary w-6">{i + 1}.</span>
                    <span className="text-body text-text-primary">{ch.name}</span>
                    {ch.isFreeDemo && <Badge variant="accent">FREE</Badge>}
                  </div>
                  <span className="text-body-sm text-text-tertiary">
                    {ch._count.questions} MCQs
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
