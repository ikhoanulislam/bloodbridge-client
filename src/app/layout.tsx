import { Toaster } from "sonner";
import "./final-polish.css";
import { ChatAssistant } from "@/components/chat/chat-assistant";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";
import "./animations.css";
import "./visual-refresh.css";
import "./theme.css";
import "./motion-experience.css";
import "./mobile-refinement.css";
import { MotionExperience } from "./motion-experience";
import { ThemeSwitch } from "./theme-switch";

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
      lang="en" suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{__html: "(function(){var p='system';try{p=localStorage.getItem('bloodbridge-theme')||'system'}catch(e){};if(p!=='dark'&&p!=='light')p='system';document.documentElement.dataset.bbTheme=(p==='dark'||(p==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches))?'dark':'light'})();"}} />
      </head>
      <body className="min-h-full">
        <Suspense fallback={null}>
          <MotionEffects />
        </Suspense>

        {children}
      <ThemeSwitch /><MotionExperience /><ChatAssistant /><Toaster position="top-center" closeButton toastOptions={{className:"bb-final-toast"}} /></body>
    </html>
  );
}