import type { Metadata } from "next";
import { Cairo, Tajawal } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import VisitTracker from "@/components/VisitTracker";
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

export const metadata: Metadata = {
  title: "CR7 ICHANCY | البكجات الرياضية، البوتات، وتحليل المباريات",
  description: "منصتك الأولى لأفضل البكجات الرياضية الموثوقة، أحدث البوتات المعتمدة، وتحليل مباريات اليوم بالذكاء الاصطناعي.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`${cairo.variable} ${tajawal.variable} antialiased min-h-screen flex flex-col`}>
        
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