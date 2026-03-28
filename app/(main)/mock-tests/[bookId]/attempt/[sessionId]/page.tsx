import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { hasBookAccess } from "@/lib/access";
import { getFlpBook, isFlpBookLike } from "@/lib/flps";
import FlpAttemptClient from "@/components/mock-tests/FlpAttemptClient";

interface FlpAttemptPageProps {
  params: Promise<{ bookId: string; sessionId: string }>;
}

export default async function FlpAttemptPage({ params }: FlpAttemptPageProps) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const { bookId, sessionId } = await params;

  const [book, flpSession] = await Promise.all([
    getFlpBook(bookId),
    prisma.flpSession.findUnique({
      where: { id: sessionId },
      select: { id: true, userId: true, bookId: true },
    }),
  ]);

  if (!book || !isFlpBookLike(book)) notFound();
  if (!flpSession || flpSession.userId !== session.user.id || flpSession.bookId !== bookId) {
    notFound();
  }

  const canAccess = await hasBookAccess(session.user.id, session.user.role, bookId);
  if (!canAccess) {
    redirect(`/mock-tests/${bookId}`);
  }

  return <FlpAttemptClient bookId={bookId} sessionId={sessionId} />;
}
