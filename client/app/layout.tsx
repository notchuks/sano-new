import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";
import { StoreProvider } from "./StoreProvider";

import { cn } from "@/lib/utils";
import { ReactNode } from "react";

const fontSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: '--font-sans',
});

interface Props {
  readonly children: ReactNode;
}


export const metadata: Metadata = {
  title: "CarePulse",
  description: "A Healthcare Management App.",
};

export default function RootLayout({
  children,
}: Props) {
  return (
    <StoreProvider>
      <html lang="en" suppressHydrationWarning>
        <body
          className={cn("min-h-screen bg-dark-300 font-sans antialiased", fontSans.variable)}
        >
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
          >
            {children}
          </ThemeProvider>
        </body>
      </html>
    </StoreProvider>
  );
}
