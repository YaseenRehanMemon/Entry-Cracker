import { redirect } from "next/navigation";

export default async function ChapterDetailPage({
  params,
}: {
  params: Promise<{ bookId: string; chapterId: string }>;
}) {
  const { bookId, chapterId } = await params;
  // Redirect to practice mode by default
  redirect(`/books/${bookId}/chapters/${chapterId}/practice`);
}