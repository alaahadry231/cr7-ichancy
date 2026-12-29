import type { Metadata, Viewport } from "next";
import { Cairo, Tajawal } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import VisitTracker from "@/components/VisitTracker";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import SnowEffect from "@/components/SnowEffect";
import SantaSleigh from "@/components/SantaSleigh";
import { Suspense } from "react";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  weight: ["400", "600", "700", "800"],
});

const tajawal = Tajawal({
  variable: "--font-tajawal",
  subsets: ["arabic"],
  weight: ["400", "500", "700"],
});

export const viewport: Viewport = {
  themeColor: "#140507",
};

export const metadata: Metadata = {
  title: "AshrafTek Ichancy | البكجات الرياضية، البوتات، وتحليل المباريات",
  description: "منصتك الأولى لأفضل البكجات الرياضية الموثوقة، أحدث البوتات المعتمدة، وتحليل مباريات اليوم بالذكاء الاصطناعي.",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "AshrafTek Ichancy",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`${cairo.variable} ${tajawal.variable} antialiased min-h-screen flex flex-col`}>
        <ServiceWorkerRegister />
        <SnowEffect />
        <SantaSleigh />

        <Suspense fallback={null}>
          <VisitTracker />
        </Suspense>

        <Suspense fallback={<div className="h-16 border-b border-border bg-background/80"></div>}>
          <Navbar />
        </Suspense>

        <main className="flex-grow">
          {children}
        </main>

        <Footer />
      </body>
    </html>
  );
}