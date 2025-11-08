import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Musee — Album Reviews",
  description: "Discover and review your favorite albums",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}

