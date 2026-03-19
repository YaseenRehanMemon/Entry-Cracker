import { NextResponse } from 'next/server';

// Google Search Console verification
// To use: Add your verification token to environment variable GOOGLE_SITE_VERIFICATION
// Then access: https://mcq360.com/api/site-verification/google

export async function GET() {
  const verificationToken = process.env.GOOGLE_SITE_VERIFICATION;

  if (!verificationToken) {
    return new NextResponse('Google site verification token not configured', {
      status: 503,
      headers: {
        'Content-Type': 'text/plain',
      },
    });
  }

  // Return the verification HTML that Google expects
  const html = `google-site-verification: ${verificationToken}`;

  return new NextResponse(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html',
    },
  });
}
