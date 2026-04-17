import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EquiParse Pro",
  description: "Financial analysis powered by Claude AI",
};

export default function RootLayout({ children }: { children: React.ReactNode }): JSX.Element {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
