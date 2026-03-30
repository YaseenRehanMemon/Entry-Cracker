import { redirect } from "next/navigation";

interface PricingRedirectPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function PricingRedirectPage({ searchParams }: PricingRedirectPageProps) {
  const params = await searchParams;
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) {
      for (const item of value) query.append(key, item);
    } else if (typeof value === "string") {
      query.set(key, value);
    }
  }

  redirect(query.size > 0 ? `/library?${query.toString()}` : "/library");
}
