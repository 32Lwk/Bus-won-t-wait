import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "バスは待ってくれない",
  description: "チームビルディングカードゲーム",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}

