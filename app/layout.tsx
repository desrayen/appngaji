import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import Script from "next/script";
import AyatAksi from "@/components/AyatAksi";
import { AuthProvider } from "@/components/Auth";
import HeaderNav from "@/components/HeaderNav";
import ServiceWorker from "@/components/ServiceWorker";
import {
  GOOGLE_TAG_ID,
  GOOGLE_SITE_VERIFICATION,
  SHORT_NAME,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  THEME_COLOR,
} from "@/lib/site";
import "./globals.css";

// LPMQ Isep Misbah, font mushaf standar Indonesia dari Lajnah Pentashihan Mushaf Al-Qur'an (Kemenag)
const arab = localFont({
  src: "./fonts/lpmq.woff2",
  display: "swap",
  variable: "--font-arab",
  weight: "400",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  applicationName: SHORT_NAME,
  authors: [{ name: "AppNgaji", url: `${SITE_URL}/` }],
  verification: { google: GOOGLE_SITE_VERIFICATION },
  appleWebApp: { capable: true, title: SHORT_NAME, statusBarStyle: "default" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: THEME_COLOR,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" dir="ltr" className={arab.variable}>
      <body id="top">
        <AuthProvider>
        <header className="header-nav">
          <HeaderNav />
        </header>
        {children}
        <footer className="wrap cf">
          <span className="copyright">{`Copyright © ${new Date().getFullYear()}.`}</span>
          <span className="privasi">
            <Link href="/" prefetch={false}>
              {SITE_NAME}
            </Link>
            <Link href="/kebijakan-privasi/" prefetch={false}>
              Kebijakan Privasi
            </Link>
            <Link href="/syarat-ketentuan/" prefetch={false}>
              Syarat &amp; Ketentuan
            </Link>
          </span>
        </footer>
        <AyatAksi />
        </AuthProvider>
        <ServiceWorker />
        {GOOGLE_TAG_ID ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtm.js?id=${GOOGLE_TAG_ID}`}
              strategy="afterInteractive"
            />
            <Script id="gtag" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());`}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
