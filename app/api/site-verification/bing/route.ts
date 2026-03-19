import { NextResponse } from 'next/server';

// Bing Search Console verification
// To use: Add your verification token to environment variable BING_SITE_VERIFICATION

export async function GET() {
  const verificationToken = process.env.BING_SITE_VERIFICATION;

  if (!verificationToken) {
    return new NextResponse('Bing site verification token not configured', {
      status: 503,
      headers: {
        'Content-Type': 'text/plain',
      },
    });
  }

  const html = `<meta name="msvalidate.01" content="${verificationToken}" />`;

  return new NextResponse(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html',
    },
  });
}
