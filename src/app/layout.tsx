import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NEERFIN",
  description: "Fresh seafish delivered to your doorstep.",
  icons: {
    icon: "/images/neerfin-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // <html lang="en">
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
