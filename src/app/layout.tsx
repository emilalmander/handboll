import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import { Scene } from "@/components/scene";
import { ServiceWorker } from "@/components/service-worker";
import { EmptyFieldNudge } from "@/components/empty-field-nudge";
import { ViewSwitcher } from "@/components/view-switcher";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const barlow = Barlow_Condensed({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: "GAMEPLAN",
    template: "%s · GAMEPLAN",
  },
  description: "Ditt personliga verktyg för utveckling inom handboll.",
  applicationName: "GAMEPLAN",
  appleWebApp: {
    capable: true,
    title: "GAMEPLAN",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#04070f",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="sv" className={`${inter.variable} ${barlow.variable} h-full antialiased`}>
      <body className="min-h-full">
        {/* Ramen används bara av den tillfälliga vyväljaren – annars påverkar den inte layouten. */}
        <div id="device-stage">
          <div id="device">
            <div id="device-scroll">
              <Scene />
              <div className="relative z-[1] min-h-dvh">{children}</div>
            </div>
          </div>
        </div>
        <EmptyFieldNudge />
        <ViewSwitcher />
        <ServiceWorker />
      </body>
    </html>
  );
}
