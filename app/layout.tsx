import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Frame — Creative Agent",
  description:
    "An AI creative workspace powered by fal Agent SDK.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}