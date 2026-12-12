import type { Metadata } from "next";
import { Cairo, IBM_Plex_Sans_Arabic, Geist } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const cairo = Cairo({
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
    default: "شِفاء ميديكال | متجر المستلزمات والأجهزة الطبية",
    template: "%s | شِفاء ميديكال",
  },
  description:
    "متجر شِفاء ميديكال للمستلزمات والأجهزة الطبية. اكتشف مجموعة متنوعة من المنتجات الطبية.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={cn("font-sans", geist.variable)}>
      <body
        className={`${cairo.variable} ${ibmPlex.variable} font-body antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
