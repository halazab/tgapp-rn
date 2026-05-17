import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Zebra TG Member Adder",
  description: "Scrape members from source groups and add them to target groups using multiple accounts.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
