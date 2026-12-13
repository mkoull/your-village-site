import type { Metadata } from "next";
import localFont from "next/font/local";
import SiteAnalytics from "@/components/layout/SiteAnalytics";
import { VillageProvider } from "@/components/village/VillageProvider";
import VillageDock from "@/components/village/VillageDock";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

// Use the same Latin variable fonts in every build without a network fetch.
const newsreader = localFont({
  src: [
    { path: "./fonts/newsreader.woff2", weight: "300 600", style: "normal" },
    { path: "./fonts/newsreader-italic.woff2", weight: "300 600", style: "italic" },
  ],
  adjustFontFallback: "Times New Roman",
  variable: "--font-newsreader",
  display: "swap",
});

const jakarta = localFont({
  src: "./fonts/plus-jakarta-sans.woff2",
  weight: "300 600",
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Your Village — Support for you and your family",
    template: "%s — Your Village",
  },
  description:
    "Find the support that fits your life. Explore meals, nannies, mental health, household help and community with Your Village.",
  metadataBase: new URL(SITE_URL),
  openGraph: {
    title: "Your Village — Support for you and your family",
    description:
      "Find the support that fits your life. Explore meals, nannies, mental health, household help and community with Your Village.",
    type: "website",
    locale: "en_AU",
    url: SITE_URL,
    siteName: "Your Village",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Your Village — Support for you and your family",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Your Village — Support for you and your family",
    description:
      "Find the support that fits your life. Explore meals, nannies, mental health, household help and community with Your Village.",
    images: ["/opengraph-image"],
  },
  icons: {
    icon: "/favicon.svg?v=3",
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Your Village",
  description:
    "A place for mothers and families to explore practical help, childcare, mental health support and community at every stage of life.",
  url: SITE_URL,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${newsreader.variable} ${jakarta.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteJsonLd),
          }}
        />
      </head>
      <body>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <VillageProvider>
          <Navbar />
          <main id="main-content" tabIndex={-1}>
            {children}
          </main>
          <Footer />
          <VillageDock />
        </VillageProvider>
        <SiteAnalytics />
      </body>
    </html>
  );
}
