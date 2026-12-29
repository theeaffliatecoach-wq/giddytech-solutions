import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

const basePath = process.env.GITHUB_PAGES === "true" ? "/giddytech-solutions" : "";

export const metadata: Metadata = {
  title: "GiddyTech Solutions | Software Engineering",
  description:
    "Independent software engineering consultancy building practical web applications, backend systems, integrations and business automation.",
  applicationName: "GiddyTech Solutions",
  icons: {
    icon: [{ url: `${basePath}/icon.svg?v=2`, type: "image/svg+xml" }],
    shortcut: [`${basePath}/icon.svg?v=2`]
  }
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <ClerkProvider>{children}</ClerkProvider>
      </body>
    </html>
  );
}
