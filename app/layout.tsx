import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { GoogleAnalytics } from '@next/third-parties/google'


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://devloom.xyz"),
  title: {
    template: "%s | DevLoom",
    default: "DevLoom - Free Developer Tools Directory",
  },
  description: "Fast, simple, and powerful online tools for developers. Free utilities for JSON, encoding, text manipulation, code generation, and database schemas.",
  keywords: ["developer tools", "online tools", "json formatter", "regex tester", "free dev utilities", "code playground", "Rohit Sharma"],
  authors: [{ name: "Rohit Sharma", url: "https://devloom.xyz" }],
  creator: "Rohit Sharma",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://devloom.xyz",
    title: "DevLoom - Free Developer Tools Directory",
    description: "Fast, simple, and powerful online tools for developers. Free utilities for JSON, encoding, text manipulation, code generation, and database schemas.",
    siteName: "DevLoom",
  },
  twitter: {
    card: "summary_large_image",
    title: "DevLoom - Free Developer Tools Directory",
    description: "Fast, simple, and powerful online tools for developers. Free utilities for JSON, encoding, text manipulation, code generation, and database schemas.",
    creator: "@RohitSharma",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "DevLoom",
    "url": "https://devloom.xyz",
    "description": "Fast, simple, and powerful online tools for developers. Free utilities for JSON, encoding, text manipulation, code generation, and database schemas.",
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": "https://devloom.xyz/?q={search_term_string}"
      },
      "query-input": "required name=search_term_string"
    }
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Header />
          <main className="flex-1 flex flex-col">{children}</main>
          <Footer />
        </ThemeProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
      <GoogleAnalytics gaId="G-W3M56WHZKB" />
    </html>
  );
}
