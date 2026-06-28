import type { Metadata } from "next";
import "./globals.css";
import FeedbackWidget from "@/components/feedback/FeedbackWidget";

export const metadata: Metadata = {
  title: "Limay NHS - SHS Lesson Plan Builder",
  description: "Lesson Plan Builder for Limay National High School - Senior High School",
  icons: {
    icon: "./assets/favicon_io/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
        <FeedbackWidget />
      </body>
    </html>
  );
}
