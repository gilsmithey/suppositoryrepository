import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Operations Dashboard",
  description: "Product quality and issue tracking",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-gray-50 text-gray-900">
        {children}
      </body>
    </html>
  );
}
