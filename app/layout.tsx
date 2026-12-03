import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/lib/store";
import Header from "@/components/Header";
import LoginModal from "@/components/LoginModal";
import Footer from "@/components/Footer";
import { BRAND } from "@/lib/data";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });
const sans = Figtree({ subsets: ["latin"], variable: "--font-figtree" });

export const metadata: Metadata = {
  title: `${BRAND} – Electrician and AC repair at home`,
  description: "Book a verified electrician or AC technician, pick a slot, and track your booking.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>
        <AppProvider>
          <Header />
          <main className="min-h-[70vh]">{children}</main>
          <Footer />
          <LoginModal />
        </AppProvider>
      </body>
    </html>
  );
}
