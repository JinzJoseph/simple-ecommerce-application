import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LittleOak — Thoughtful toys for little explorers",
  description:
    "Discover beautifully made wooden toys and soft companions, chosen for curious little minds.",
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
