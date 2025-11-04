import type { Metadata } from "next";
import { AuthProvider } from "@/components/auth-provider";
import { Toaster } from "@/components/ui/toaster";
import { cn } from "@/lib/utils";
import "./globals.css";
// icons import removed (unused) — favicon served from /favicon.svg
import { Inter, Playfair_Display } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-headline",
  weight: ["600", "700", "800", "900"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "UniIlorin VehiclePass",
  description: "Vehicle Verification System for University of Ilorin",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Primary favicon (scalable SVG) */}
        <link rel="icon" href="/favicon.svg" />
        {/* Apple / iOS */}
        <link rel="apple-touch-icon" href="/favicon.svg" />
        {/* Web manifest for installable meta */}
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="theme-color" content="#800000" />
      </head>
      <body
        className={cn(
          "min-h-screen bg-background font-body antialiased",
          inter.variable,
          playfair.variable
        )}
      >
        <AuthProvider>
          {children}
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
