import type { Metadata } from "next";

import {
  Noto_Kufi_Arabic,
  IBM_Plex_Sans_Arabic,
  Geist,
} from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { DirectionProvider } from "@/components/ui/direction";
import GoogleProvider from "@/components/providers/google-provider";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

const kufi = Noto_Kufi_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["600", "700"],
  variable: "--font-display-family",
  display: "swap",
});

const ibmPlex = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body-family",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: " ZE Brand | متجر المستلزمات والأجهزة الطبية",
    template: "%s |  ZE Brand",
  },
  description:
    "متجر ZE Brand  للمستلزمات والأجهزة الطبية. اكتشف مجموعة متنوعة من المنتجات الطبية.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={cn("font-sans", geist.variable)}>
      <body
        className={`${kufi.variable} ${ibmPlex.variable} font-body antialiased`}
      >
        <DirectionProvider>
          <GoogleProvider>{children}</GoogleProvider>
        </DirectionProvider>
      </body>
    </html>
  );
}
