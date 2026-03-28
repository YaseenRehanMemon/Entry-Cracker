import { getServerSession } from "next-auth";
import { notFound, redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { hasBookAccess } from "@/lib/access";
import FlpResultsClient from "@/components/mock-tests/FlpResultsClient";

interface FlpResultsPageProps {
  params: Promise<{ bookId: string; sessionId: string }>;
}

export default async function FlpResultsPage({ params }: FlpResultsPageProps) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect("/login");

  const { bookId, sessionId } = await params;

  const flpSession = await prisma.flpSession.findUnique({
    where: { id: sessionId },
    select: { id: true, userId: true, bookId: true },
  });

  if (!flpSession || flpSession.userId !== session.user.id || flpSession.bookId !== bookId) {
    notFound();
  }

  const canAccess = await hasBookAccess(session.user.id, session.user.role, bookId);
  if (!canAccess) redirect(`/mock-tests/${bookId}`);

  return <FlpResultsClient bookId={bookId} sessionId={sessionId} />;
}
