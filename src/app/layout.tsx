import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Limay SHS Planner",
  description: "Lesson Plan Builder for Limay Senior High School",
  icons: {
    icon: "/assets/lshs-logo.png",
  },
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
