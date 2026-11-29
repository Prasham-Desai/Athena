import type { Metadata, Viewport } from "next";
import { Playfair_Display, DM_Sans } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { AppShell } from "@/components/layout/app-shell";
import { DataSeeder } from "@/components/data-seeder";
import { Toaster } from "@/components/ui/toaster";
import { FontSizeManager } from "@/components/font-size-manager";
import { FONT_SIZE_SCRIPT } from "@/lib/font-size";
import { TutorialOverlay } from "@/components/tutorial-overlay";
import { TimerProvider } from "@/components/providers/timer-provider";
import { TouchProvider } from "@/components/providers/touch-provider";
import { NavigationProgressBar } from "@/components/shared/navigation-progress-bar";
import { AuthGuard } from "@/components/auth-guard";

/* Display: an elegant high-contrast serif for titles and figures. */
const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

/* Text: a soft, highly legible sans for everything you interact with. */
const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FBF4F0" },
    { media: "(prefers-color-scheme: dark)", color: "#150D1A" },
  ],
};

// The web manifest is generated from src/app/manifest.ts and linked automatically.
export const metadata: Metadata = {
  title: {
    default: "Athena",
    template: "%s · Athena",
  },
  description: "A premium study management dashboard for tracking subjects, revisions, daily planning, and analytics. Wisdom in every session.",
  keywords: ["athena", "study tracker", "study planner", "revision tracker", "productivity", "student"],
  icons: {
    icon: [{ url: "/logo.svg", type: "image/svg+xml" }],
    apple: "/pwa-icon.svg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Athena",
    startupImage: ["/pwa-icon.svg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${playfair.variable} ${dmSans.variable}`}
    >
      <head>
        {/* Restores the saved text size before first paint, so pages never resize after loading. */}
        <script dangerouslySetInnerHTML={{ __html: FONT_SIZE_SCRIPT }} />
      </head>
      <body className="min-h-dvh">
        <TouchProvider>
          <NavigationProgressBar />
          <Providers>
            <AuthGuard
              shell={
                <>
                  <FontSizeManager />
                  <DataSeeder />
                  <TutorialOverlay />
                  <TimerProvider />
                  <AppShell>{children}</AppShell>
                </>
              }
            >
              {children}
            </AuthGuard>
            <Toaster />
          </Providers>
        </TouchProvider>
      </body>
    </html>
  );
}
