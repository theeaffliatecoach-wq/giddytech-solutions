import type { NextConfig } from "next";

// GitHub Pages project sites are served from /<repository-name>/.
// Keep local development at the domain root; set GITHUB_PAGES=true in CI.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: process.env.GITHUB_PAGES === "true" ? "/giddytech-solutions" : "",
  images: { unoptimized: true }
};

export default nextConfig;
