import type { Metadata } from "next";
import { ThemeProvider } from "@/components/ThemeProvider";
import { SvgIcons } from "@/components/SvgIcons";
import { AppShellProvider } from "@/components/AppShellProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sales Outreach & Intelligence Portal",
  description: "AI-Powered B2B Client Research, Product Presentations & Client Meeting Booking",
  icons: {
    icon: [
      { url: "/logo-dark.png", type: "image/png" },
      { url: "/favicon.png", type: "image/png" },
    ],
    shortcut: "/logo-dark.png",
    apple: "/logo-dark.png",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-palette="ember" data-theme="light" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning>
        <SvgIcons />
        <ThemeProvider>
          <AppShellProvider>{children}</AppShellProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
