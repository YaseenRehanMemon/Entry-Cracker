import { MetadataRoute } from 'next';
import { PUBLIC_GUIDES } from '@/lib/public-guides';

const baseUrl = 'https://mcq360.com';

// Static routes with their priorities and change frequencies
const staticRoutes: Array<{
  url: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[0]['changeFrequency'];
}> = [
  // Homepage
  { url: '', priority: 1.0, changeFrequency: 'daily' },
  
  // Exam landing pages
  { url: '/mdcat', priority: 0.9, changeFrequency: 'weekly' },
  { url: '/ecat', priority: 0.9, changeFrequency: 'weekly' },
  
  // Subject landing pages
  { url: '/subjects/biology', priority: 0.8, changeFrequency: 'weekly' },
  { url: '/subjects/chemistry', priority: 0.8, changeFrequency: 'weekly' },
  { url: '/subjects/physics', priority: 0.8, changeFrequency: 'weekly' },
  { url: '/subjects/mathematics', priority: 0.8, changeFrequency: 'weekly' },
  { url: '/subjects/english', priority: 0.8, changeFrequency: 'weekly' },
  
  // Other public pages
  { url: '/library', priority: 0.7, changeFrequency: 'weekly' },
  { url: '/pricing', priority: 0.6, changeFrequency: 'monthly' },
  { url: '/about', priority: 0.6, changeFrequency: 'monthly' },
  { url: '/contact', priority: 0.5, changeFrequency: 'monthly' },
  { url: '/privacy-policy', priority: 0.3, changeFrequency: 'yearly' },
  { url: '/terms', priority: 0.3, changeFrequency: 'yearly' },
  { url: '/guides', priority: 0.7, changeFrequency: 'weekly' },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  const guideUrls = PUBLIC_GUIDES.map((guide) => ({
    url: `/guides/${guide.slug}`,
    priority: 0.6,
    changeFrequency: 'monthly' as const,
  }));

  // Combine all routes
  const allRoutes = [...staticRoutes, ...guideUrls];

  return allRoutes.map((route) => ({
    url: `${baseUrl}${route.url}`,
    lastModified: route.changeFrequency === 'daily' ? new Date() : lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
