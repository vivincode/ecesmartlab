import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";
import { MotionProvider } from "@/components/ui/motion-provider";

export const metadata: Metadata = {
  title: "PSG iTech SmartLab",
  description:
    "Browse laboratory components, submit project borrow requests, reserve lab benches, and manage equipment returns at PSG Institute of Technology and Applied Research (PSG iTech).",
  keywords: [
    "PSG iTech",
    "PSG Institute of Technology and Applied Research",
    "component lending",
    "engineering lab inventory",
    "college hardware checkout",
    "laboratory booking",
    "smartlab",
  ],
  icons: {
    icon: "/images/psgitech-crest.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-white text-slate-900 antialiased">
        <MotionProvider>
          <ToastProvider>{children}</ToastProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
