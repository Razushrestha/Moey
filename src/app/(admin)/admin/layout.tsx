import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "../../(public)/[locale]/globals.css";

const montserrat = Montserrat({
  subsets: ["latin", "latin-ext"],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Administration — Association Moey",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${montserrat.variable} h-full`}>
      <body className="min-h-full bg-sand-50 font-sans text-ink-900 antialiased">
        {children}
      </body>
    </html>
  );
}
