import type { Metadata } from "next";
import { Poppins, JetBrains_Mono } from "next/font/google";
import { SITE_CONFIG } from "@/data/portfolio";
import "./globals.css";

const siteUrl = "https://shrestha-krishna.com.np";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: {
    icon: [{ url: "/icon.png", sizes: "512x512", type: "image/png" }],
  },
  title: "Krishna Bala Shrestha (KRYSNA) | Data, QA, AI & UI",
  description:
    "Krishna Bala Shrestha (KRYSNA) is a Kathmandu-based BSc.IT student working across data analytics, manual QA, applied AI workflows and UI design.",
  alternates: {
    canonical: "/",
  },
  authors: [{ name: SITE_CONFIG.name, url: siteUrl }],
  creator: SITE_CONFIG.name,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  keywords: [
    "Krishna Bala Shrestha",
    "KRYSNA",
    "krysna-dev",
    "Data Analytics",
    "Manual QA Testing",
    "UI Design",
    "Applied AI",
    "Kathmandu",
  ],
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "KRYSNA | Krishna Bala Shrestha",
    title: "Krishna Bala Shrestha (KRYSNA) | Data, QA, AI & UI",
    description:
      "A Kathmandu-based BSc.IT student working across data analytics, manual QA, applied AI workflows and UI design.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "KRYSNA — Krishna Bala Shrestha, Data, QA, AI and UI",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Krishna Bala Shrestha (KRYSNA) | Data, QA, AI & UI",
    description:
      "A Kathmandu-based BSc.IT student working across data analytics, manual QA, applied AI workflows and UI design.",
    images: ["/opengraph-image"],
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: SITE_CONFIG.name,
      alternateName: SITE_CONFIG.brand,
      url: siteUrl,
      email: SITE_CONFIG.email,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Kathmandu",
        addressCountry: "NP",
        streetAddress: "Baluwatar",
      },
      affiliation: {
        "@type": "EducationalOrganization",
        name: "Lord Buddha Education Foundation",
      },
      alumniOf: {
        "@type": "EducationalOrganization",
        name: "Brihaspati Vidhya Sadan",
      },
      sameAs: [SITE_CONFIG.github, SITE_CONFIG.linkedin],
      knowsAbout: [
        "Data Analytics",
        "Manual QA Testing",
        "Applied AI",
        "UI/UX Design",
        "Python",
        "R",
        "SQL",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "KRYSNA | Krishna Bala Shrestha",
      publisher: { "@id": `${siteUrl}/#person` },
    },
    {
      "@type": "ProfilePage",
      "@id": `${siteUrl}/#profile`,
      url: siteUrl,
      name: "Krishna Bala Shrestha (KRYSNA) — Portfolio",
      isPartOf: { "@id": `${siteUrl}/#website` },
      mainEntity: { "@id": `${siteUrl}/#person` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${poppins.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans bg-[#0B0F10] text-[#F3F4F1] antialiased selection:bg-[#10B981] selection:text-[#0B0F10]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
        {children}
      </body>
    </html>
  );
}
