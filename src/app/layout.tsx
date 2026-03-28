import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { TRPCProvider } from "@/components/providers/TRPCProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Instant Plotter AI｜アパート建築ボリュームシミュレーター",
  description:
    "土地情報を入力するだけで、アパート建築の概算ボリューム・収益・利回りを数秒で可視化。設計事務所への正式依頼前の事前検討にご活用ください。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
          <TRPCProvider>{children}</TRPCProvider>
        </body>
    </html>
  );
}
