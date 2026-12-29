import type { NextConfig } from "next";

// GitHub Pages remains a static export. Vercel uses the server runtime so
// authenticated dashboard routes and server-side data access can be added.
const isGitHubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  ...(isGitHubPages ? { output: "export" as const } : {}),
  trailingSlash: true,
  basePath: isGitHubPages ? "/giddytech-solutions" : "",
  images: { unoptimized: true },
  outputFileTracingIncludes: {
    "/api/dashboard/quotations/[id]/pdf": ["./node_modules/pdfkit/data/**/*"]
  }
};

export default nextConfig;
