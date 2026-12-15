import type { Metadata } from "next";
import { Inter, Source_Serif_4 } from "next/font/google";
import "../../(public)/[locale]/globals.css";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin", "latin-ext"],
  variable: "--font-source-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Administration — Association Moey",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${inter.variable} ${sourceSerif.variable} h-full`}>
      <body className="min-h-full bg-sand-50 font-sans text-ink-900 antialiased">
        {children}
      </body>
    </html>
  );
}
