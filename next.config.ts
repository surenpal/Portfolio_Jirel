import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const resumeFileName = "職務経歴書_ジレルスレンドラ.pdf";

const isDev = process.env.NODE_ENV === "development";

// Pages are prerendered, so a per-request nonce is not possible. Inline scripts
// stay allowed; every other source is limited to this site.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://github.com",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["sharp", "nodemailer", "pg"],
  experimental: {
    // Vercel rejects request bodies above 4.5 MB, so image uploads stop at 4 MB.
    serverActions: { bodySizeLimit: "4.4mb" },
  },
  images: {
    localPatterns: [{ pathname: "/images/**" }, { pathname: "/media/**" }],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
      {
        // Without this header the file would be saved as "resume.pdf".
        source: "/resume.pdf",
        headers: [{ key: "Content-Disposition", value: `attachment; filename="resume.pdf"; filename*=UTF-8''${encodeURIComponent(resumeFileName)}` }],
      },
    ];
  },
};

export default createNextIntlPlugin()(nextConfig);
