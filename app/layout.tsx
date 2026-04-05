import type { Metadata, Viewport } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Suspense } from "react";
import "./globals.css";
import SessionProvider from "@/components/providers/SessionProvider";
import { PromoProvider } from "@/components/providers/PromoProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { ToastProvider } from "@/components/ui/Toast";

const baseUrl = "https://mcq360.com";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    template: "%s | MCQ360 - MDCAT & ECAT Preparation",
    default: "MCQ360 - Pakistan's Best MDCAT & ECAT MCQ Practice Platform",
  },
  description:
    "Practice MCQs from KIPS, STEP, Stars & Dogar books for MDCAT & ECAT. Chapter-wise practice, instant feedback, AI explanations.",
  keywords: [
    "MDCAT preparation",
    "ECAT preparation",
    "MCQ practice",
    "entry test pakistan",
    "medical entry test",
    "engineering entry test",
    "chapter wise MCQs",
    "past papers MCQs",
    "KIPS books",
    "STEP books",
    "Stars Academy",
    "Dogar books",
  ],
  authors: [{ name: "MCQ360 Team", url: baseUrl }],
  creator: "MCQ360",
  publisher: "MCQ360",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_PK",
    alternateLocale: ["en_US", "en_IN"],
    url: baseUrl,
    siteName: "MCQ360",
    title: "MCQ360 - MDCAT & ECAT MCQ Practice Platform",
    description:
      "Practice MCQs from top entry test books. Prepare for MDCAT & ECAT with chapter-wise practice and AI explanations.",
    images: [
      {
        url: `${baseUrl}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "MCQ360 - MDCAT & ECAT Preparation Platform",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@mcq360",
    creator: "@mcq360",
    title: "MCQ360 - MDCAT & ECAT MCQ Practice",
    description:
      "MCQs for MDCAT & ECAT. Chapter-wise practice with instant feedback.",
    images: [`${baseUrl}/og-image.png`],
  },
  icons: {
    icon: [
      { url: "/favicon-dark.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
    shortcut: "/favicon.ico",
  },
  manifest: "/site.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "MCQ360",
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0f172a" },
  ],
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "MCQ360",
    "description": "Pakistan's best MDCAT & ECAT MCQ practice platform with 16,000+ questions from top entry test books",
    "url": baseUrl,
    "potentialAction": {
      "@type": "SearchAction",
      "target": `${baseUrl}/library?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
    "publisher": {
      "@type": "Organization",
      "name": "MCQ360",
      "url": baseUrl,
      "logo": {
        "@type": "ImageObject",
        "url": `${baseUrl}/logo-dark.svg`,
        "width": 200,
        "height": 60,
      },
    },
  };

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    "name": "MCQ360",
    "url": baseUrl,
    "description": "Leading MCQ practice platform for Pakistani entry tests - MDCAT & ECAT",
    "foundingDate": "2024",
    "founders": [
      {
        "@type": "Person",
        "name": "MCQ360 Team",
      },
    ],
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "PK",
      "addressRegion": "Punjab",
      "addressLocality": "Lahore",
    },
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "customer support",
      "email": "support@mcq360.com",
      "availableLanguage": ["English", "Urdu"],
    },
    "sameAs": [
      "https://www.facebook.com/mcq360",
      "https://www.instagram.com/mcq360",
      "https://twitter.com/mcq360",
    ],
  };

  return (
    <html lang="en-PK" suppressHydrationWarning>
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5813501302238197"
          crossOrigin="anonymous"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const t = localStorage.getItem('theme') || 'system';
                const d = t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
                if (d) document.documentElement.classList.add('dark');
              } catch {}
            `,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen bg-surface-primary text-text-primary antialiased font-sans">
        <SessionProvider>
          <ThemeProvider>
            <ToastProvider>
              <Suspense fallback={children}>
                <PromoProvider>{children}</PromoProvider>
              </Suspense>
            </ToastProvider>
          </ThemeProvider>
        </SessionProvider>
      </body>
      {process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_GA_ID ? (
        <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />
      ) : null}
    </html>
  );
}
