import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SG-FTT — Singapore Final Theory Test",
  description:
    "Prepare for the Singapore Final Theory Test with topic-wise learning and practice quizzes.",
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
      <body className="min-h-full flex flex-col bg-white dark:bg-zinc-950">
        <header className="border-b border-zinc-200 dark:border-zinc-800">
          <nav className="mx-auto flex max-w-4xl items-center px-6 py-4">
            <Link
              href="/"
              className="text-lg font-semibold text-zinc-950 hover:text-blue-600 dark:text-zinc-50 dark:hover:text-blue-400"
            >
              SG-FTT
            </Link>
          </nav>
        </header>
        <main className="flex-1 w-full max-w-4xl mx-auto px-6 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
