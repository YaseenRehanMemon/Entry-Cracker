export const GUEST_DEMO_LIMIT = 5;

export function getGuestDemoCallbackUrl(bookId?: string | null, chapterId?: string | null): string {
  const params = new URLSearchParams({
    source: "guest-demo",
  });

  if (bookId) params.set("bookId", bookId);
  if (chapterId) params.set("chapterId", chapterId);

  return `/getting-started?${params.toString()}`;
}
