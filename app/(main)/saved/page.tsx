import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import EmptyState from "@/components/ui/EmptyState";
import { Bookmark } from "lucide-react";
import SavedQuestionsClient from "./SavedQuestionsClient";

export default async function SavedPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  // Fetch all bookmarks for the user
  const bookmarks = await prisma.bookmark.findMany({
    where: { userId: session.user.id },
    include: {
      question: {
        include: {
          chapter: {
            include: {
              book: {
                include: {
                  subject: { include: { exam: true } },
                },
              },
            },
          },
          options: true,
          tags: { include: { tag: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  if (bookmarks.length === 0) {
    return (
      <div>
        <h1 className="text-h1 text-text-primary mb-6">Saved</h1>
        <EmptyState
          icon={Bookmark}
          title="No saved questions"
          description="Bookmark questions during practice to review them here."
          action={{ label: "Go to Library", href: "/library" }}
        />
      </div>
    );
  }

  return <SavedQuestionsClient bookmarks={bookmarks} />;
}
