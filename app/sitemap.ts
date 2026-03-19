import { MetadataRoute } from 'next';
import { prisma } from '@/lib/db';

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
  { url: '/nust', priority: 0.9, changeFrequency: 'weekly' },
  { url: '/nums', priority: 0.9, changeFrequency: 'weekly' },
  
  // Subject landing pages
  { url: '/subjects/biology', priority: 0.8, changeFrequency: 'weekly' },
  { url: '/subjects/chemistry', priority: 0.8, changeFrequency: 'weekly' },
  { url: '/subjects/physics', priority: 0.8, changeFrequency: 'weekly' },
  { url: '/subjects/mathematics', priority: 0.8, changeFrequency: 'weekly' },
  { url: '/subjects/english', priority: 0.8, changeFrequency: 'weekly' },
  
  // Other public pages
  { url: '/library', priority: 0.7, changeFrequency: 'weekly' },
  { url: '/pricing', priority: 0.6, changeFrequency: 'monthly' },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();

  // Fetch books from database for dynamic book pages
  let bookUrls: Array<{
    url: string;
    priority: number;
    changeFrequency: MetadataRoute.Sitemap[0]['changeFrequency'];
  }> = [];

  try {
    const books = await prisma.book.findMany({
      select: { slug: true },
      where: {
        // Only include books that have chapters with questions
        chapters: {
          some: {
            questions: {
              some: {},
            },
          },
        },
      },
    });

    bookUrls = books.map((book) => ({
      url: `/books/${book.slug}`,
      priority: 0.7,
      changeFrequency: 'monthly',
    }));
  } catch (error) {
    console.error('Error fetching books for sitemap:', error);
    // Continue with just static routes if DB is unavailable
  }

  // Combine all routes
  const allRoutes = [...staticRoutes, ...bookUrls];

  return allRoutes.map((route) => ({
    url: `${baseUrl}${route.url}`,
    lastModified: route.changeFrequency === 'daily' ? new Date() : lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
