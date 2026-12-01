import type { Metadata } from "next";
import { Newsreader, Instrument_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { SiteProvider } from "@/components/site-provider";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { InquiryModalRoot } from "@/components/inquiry-modal";
import { ScrollTriggerRefresh } from "@/components/scroll-trigger-refresh";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { GlobalUtilities } from "@/components/global-utilities";
import { ThemeProvider } from "@/components/theme-provider";
import { CookieBanner } from "@/components/cookie-banner";
import { UTMTracker } from "@/components/utm-tracker";
import { Suspense } from "react";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  display: "swap",
});

const instrument = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
  display: "swap",
});

const plex = IBM_Plex_Mono({
  variable: "--font-plex",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.medycaretourism.com",
  ),
  alternates: {
    canonical: "./",
  },
  title: {
    default: "MedyCare 2₹ism — MedicalCare Beyond Borders",
    template: "%s — MedyCare 2₹ism",
  },
  description:
    "MedyCare 2₹ism — MedicalCare Beyond Borders. A premier medical tourism and healthcare concierge connecting international patients with world-class accredited hospitals, top specialists, and seamless care coordination across borders.",
  openGraph: {
    type: "website",
    siteName: "MedyCare 2₹ism",
    title: "MedyCare 2₹ism — MedicalCare Beyond Borders",
    description:
      "Premier medical tourism and healthcare concierge connecting patients across Australia, India, and internationally with accredited hospitals and end-to-end care coordination.",
    url: "https://www.medycaretourism.com",
    images: [
      {
        url: "/images/medycare-logo-white.png",
        width: 1200,
        height: 630,
        alt: "MedyCare 2₹ism — MedicalCare Beyond Borders",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MedyCare 2₹ism — MedicalCare Beyond Borders",
    description:
      "Coordinated international healthcare across Australia and India — vetted hospitals, board-certified specialists, and one dedicated case lead.",
    images: ["/images/medycare-logo-white.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.png", type: "image/png" },
      { url: "/images/medycare-logo.png", type: "image/png" },
    ],
    apple: "/images/medycare-logo.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${instrument.variable} ${plex.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-sans transition-colors duration-300">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <ScrollTriggerRefresh />
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-sm focus:bg-ink focus:px-4 focus:py-2 focus:font-medium focus:text-paper"
          >
            Skip to content
          </a>
          <SiteProvider>
            <Header />
            <main id="main" className="flex-1">
              {children}
            </main>
            <Footer />
            <InquiryModalRoot />
            <Analytics />
            <SpeedInsights />
            <GlobalUtilities />
            <CookieBanner />
            <Suspense fallback={null}>
              <UTMTracker />
            </Suspense>
          </SiteProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
