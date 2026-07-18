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
  title: "SG Theory — Singapore Basic & Final Theory Tests",
  description:
    "Prepare for Singapore's Basic and Final Theory Tests with focused practice questions and quizzes.",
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
      <body className="min-h-full flex flex-col bg-background">
        <header className="border-b border-zinc-200">
          <nav className="mx-auto flex max-w-4xl items-center px-6 py-4">
            <Link
              href="/"
              className="rounded-sm text-lg font-semibold text-zinc-950 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              SG Theory
            </Link>
            <Link
              href="/progress"
              className="ml-auto rounded-sm text-sm font-medium text-zinc-600 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Progress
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
