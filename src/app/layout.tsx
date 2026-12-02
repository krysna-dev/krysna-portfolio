import type { Metadata } from "next";
import { Poppins, JetBrains_Mono } from "next/font/google";
import "./globals.css";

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
  title: "KRYSNA — Krishna Bala Shrestha | Data Analytics, Manual QA, UI & AI",
  description:
    "Portfolio of Krishna Bala Shrestha (KRYSNA): BSc.IT undergraduate specializing in Data Analytics, Manual QA Testing, Applied AI Workflows, and UI/Brand Design.",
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
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${poppins.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans bg-[#0B0F10] text-[#F3F4F1] antialiased selection:bg-[#10B981] selection:text-[#0B0F10]">
        {children}
      </body>
    </html>
  );
}
