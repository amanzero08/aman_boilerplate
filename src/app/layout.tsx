import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { fontVariables } from "@/lib/fonts";
import { getTheme } from "@/themes";
import { DEFAULT_THEME } from "../../theme.config";
import "./globals.css";

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_APP_NAME ?? "My App",
  description: "Next.js PWA Boilerplate",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: process.env.NEXT_PUBLIC_APP_NAME ?? "My App",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const theme = getTheme(DEFAULT_THEME);
  const forcedTheme = theme.mode === "both" ? undefined : theme.mode;

  return (
    <html
      lang="id"
      data-theme={DEFAULT_THEME}
      suppressHydrationWarning
      className={`${fontVariables} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme={theme.mode === "dark" ? "dark" : "light"}
          forcedTheme={forcedTheme}
          enableSystem={theme.mode === "both"}
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
