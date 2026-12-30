import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from 'sonner';

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Dhawan Institute - IIT-JEE Coaching",
  description: "Dhawan Institute coaching management portal for IIT-JEE Main and Advanced preparation.",
  keywords: "Dhawan Institute, IIT-JEE coaching, JEE Main, JEE Advanced, engineering entrance preparation",
  robots: {
    index: false,
    follow: false,
  },
  icons: {
    icon: '/favicon.svg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full min-w-0 flex-col overflow-x-clip font-sans">
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
