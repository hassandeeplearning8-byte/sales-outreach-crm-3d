import type { NextConfig } from "next";

const securityHeaders = [
  // Prevent browsers from MIME-sniffing a response away from the declared content-type
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Prevent clickjacking attacks by blocking this app from being embedded in iframes on other origins
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // Stop leaking the referrer to external sites
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Allow only same-origin resources by default; permit specific CDNs if needed
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'", // unsafe-eval needed for Next.js dev mode
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: blob:",
      "connect-src 'self' https://generativelanguage.googleapis.com",
      "frame-ancestors 'none'",
    ].join("; "),
  },
  // Enable HSTS (only enforced by browsers when served over HTTPS)
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  // Restrict browser features access
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  images: {
    qualities: [75, 85],
    formats: ["image/webp"],
  },
  serverExternalPackages: ["mongoose"],
  async redirects() {
    return [
      { source: "/duplicates", destination: "/dashboard", permanent: false },
      { source: "/purchase-orders", destination: "/dashboard", permanent: false },
      { source: "/add-po", destination: "/dashboard", permanent: false },
      { source: "/quotation-comparison", destination: "/assistant", permanent: false },
      { source: "/import", destination: "/dashboard", permanent: false },
      { source: "/benchmarks", destination: "/assistant", permanent: false },
      { source: "/price-comparison", destination: "/assistant", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        // Apply security headers to all routes
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
