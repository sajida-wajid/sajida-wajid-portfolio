import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { HAS_WHATSAPP, SITE_URL, WHATSAPP_NUMBER } from "@/lib/site";
import "./globals.css";

/*
 * SEO: full metadata, canonical + Open Graph/Twitter cards built from
 * NEXT_PUBLIC_SITE_URL (set it to your live address after deploying —
 * see README), Person + WebSite structured data, and font preloads for
 * the two faces used above the fold. Fonts are self-hosted with
 * font-display: swap (globals.css), so text paints immediately.
 */
const TITLE = "Sajida Wajid — Full-Stack Web Developer | Swift Code, Mansehra";
const DESCRIPTION =
  "Portfolio of Sajida Wajid, full-stack web developer and computer science teacher from Mansehra, Pakistan — about, services, portfolio with project details, resume, work experience and contact. React, Laravel, PHP, Node.js, Python and WordPress websites and data-driven web applications for clients in Pakistan, the UAE and Saudi Arabia.";
const OG_IMAGE = {
  url: "/images/ai/hero-girl.jpg",
  width: 900,
  height: 1125,
  alt: "Sajida Wajid — full-stack web developer, Swift Code Studio",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  applicationName: "Sajida Wajid — Swift Code Studio",
  authors: [{ name: "Sajida Wajid", url: SITE_URL }],
  creator: "Sajida Wajid",
  publisher: "Swift Code Studio",
  keywords: [
    "Sajida Wajid", "full-stack web developer", "Swift Code", "Mansehra",
    "React developer", "Laravel developer", "PHP", "Node.js", "Python",
    "WordPress", "web developer Pakistan", "remote web developer",
    "hire web developer", "website developer UAE", "website developer Saudi Arabia",
  ],
  category: "technology",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/images/brand/favicon-512.png", type: "image/png", sizes: "512x512" },
      { url: "/images/brand/favicon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/images/brand/favicon-32.png", type: "image/png", sizes: "32x32" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    siteName: "Sajida Wajid — Swift Code Studio",
    type: "profile",
    url: "/",
    title: "Sajida Wajid — Full-Stack Web Developer",
    description:
      "About, services, portfolio, resume and work experience of Sajida Wajid — fast, secure, data-driven websites and web applications, from Mansehra to Sharjah and Saudi Arabia.",
    locale: "en_US",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sajida Wajid — Full-Stack Web Developer",
    description:
      "Full-stack web developer & CS teacher. React · Laravel · PHP · Node.js · Python · WordPress.",
    images: [OG_IMAGE],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#060606",
  colorScheme: "dark",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Sajida Wajid",
      url: SITE_URL,
      image: `${SITE_URL}/images/ai/hero-girl.jpg`,
      jobTitle: "Full-Stack Web Developer",
      description:
        "Full-stack web developer and computer science teacher building websites and data-driven web applications for clients in Pakistan, the UAE and Saudi Arabia.",
      knowsLanguage: ["English", "Urdu"],
      email: "mailto:sajidawajid867@gmail.com",
      ...(HAS_WHATSAPP ? { telephone: `+${WHATSAPP_NUMBER}` } : {}),
      address: { "@type": "PostalAddress", addressLocality: "Mansehra", addressCountry: "PK" },
      alumniOf: { "@type": "CollegeOrUniversity", name: "Hazara University, Mansehra" },
      worksFor: { "@type": "Organization", name: "Swift Code" },
      knowsAbout: ["React", "Laravel", "PHP", "Node.js", "Python", "MySQL", "WordPress", "REST APIs", "Web Engineering"],
      sameAs: [
        "https://www.linkedin.com/in/sajida-wajid/",
        "https://www.behance.net/SWGraphicDesigner",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Sajida Wajid — Swift Code Studio",
      description: DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/#profilepage`,
      url: SITE_URL,
      name: TITLE,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#person` },
      mainEntity: { "@id": `${SITE_URL}/#person` },
    },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Above-the-fold fonts only; the rest load on demand with swap. */}
        <link
          rel="preload"
          href="/fonts/montserrat-var.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/poppins-400.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        {HAS_WHATSAPP ? (
          <link rel="preconnect" href="https://wa.me" />
        ) : null}
      </head>
      <body style={{ background: "#060606" }}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        {children}
      </body>
    </html>
  );
}
