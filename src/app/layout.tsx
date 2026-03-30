import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CampusMart | College Marketplace",
  description: "Buy, sell, and bid on college essentials within your campus.",
};

import { Navbar } from "@/components/marketplace/Navbar";
import { MobileMenu } from "@/components/marketplace/MobileMenu";
import ClientLayout from "./ClientLayout";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/contexts/AuthContext";
import { ChatProvider } from "@/contexts/ChatContext";


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-50 text-slate-900 pb-20 md:pb-0`}
      >
        <AuthProvider>
          <ChatProvider>
            <ClientLayout>
              <Navbar />
              <main className="min-h-screen">
                {children}
              </main>
              <MobileMenu />
              <Toaster position="top-center" richColors />
            </ClientLayout>
          </ChatProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
