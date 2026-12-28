import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GiddyTech Solutions | Software Engineering",
  description:
    "Independent software engineering consultancy building practical web applications, backend systems, integrations and business automation.",
  applicationName: "GiddyTech Solutions",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: ["/icon.svg"]
  }
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
