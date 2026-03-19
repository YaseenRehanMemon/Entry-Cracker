import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = 'https://mcq360.com';

  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/mdcat',
          '/ecat',
          '/nust',
          '/nums',
          '/subjects/',
          '/library',
          '/pricing',
          '/books/',
        ],
        disallow: [
          '/api/',
          '/admin/',
          '/dashboard/',
          '/settings/',
          '/analytics/',
          '/saved/',
          '/chapters/',
          '/mock-tests/',
          '/auth/',
          '/register',
          '/login',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
