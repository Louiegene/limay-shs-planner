import type { Metadata } from "next";
import "./globals.css";
import AppSidebar from "@/components/navigation/AppSidebar";
import AppFooter from "@/components/navigation/AppFooter";
import FeedbackWidget from "@/components/feedback/FeedbackWidget";
import FirstTimeApiKeyChecker from "@/components/ui/FirstTimeApiKeyChecker";

export const metadata: Metadata = {
  title: "Limay Senior High School | Project L.I.G.H.T. (ILAW Planner)",
  description: "Lesson Innovation and Generative Hub for Teachers: Limay Senior High School",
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
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('theme');
                  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  if (saved === 'dark' || (!saved && prefersDark)) {
                    document.documentElement.classList.add('dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200 relative antialiased">
        <AppSidebar />
        <div className="flex-1 flex flex-col w-full min-w-0 md:pl-64 transition-[padding] duration-200">
          <main className="flex-1 flex flex-col w-full min-w-0">
            {children}
          </main>
          <AppFooter />
        </div>
        <FeedbackWidget />
        <FirstTimeApiKeyChecker />
      </body>
    </html>
  );
}
