import { ChatAssistant } from "@/components/chat/chat-assistant";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";
import "./animations.css";
import "./visual-refresh.css";

import { MotionEffects } from "@/components/animations/motion-effects";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "BloodBridge | Donate. Connect. Save.",
    template: "%s | BloodBridge",
  },
  description:
    "BloodBridge connects blood donors with people in need across Bangladesh. Find donors, create donation requests and make every drop count.",
  applicationName: "BloodBridge",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <Suspense fallback={null}>
          <MotionEffects />
        </Suspense>

        {children}
      <ChatAssistant /></body>
    </html>
  );
}