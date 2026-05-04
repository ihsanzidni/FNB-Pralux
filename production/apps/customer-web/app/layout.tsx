import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pralux Customer Ordering",
  description: "Customer-facing self order flow for F&B brands.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
