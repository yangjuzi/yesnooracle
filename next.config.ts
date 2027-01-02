import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Origin fallback. The CDN must also handle www before connecting via TLS.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www[.]yesnooracle[.]dev" }],
        destination: "https://yesnooracle.dev/:path*",
        permanent: true,
      },
      {
        source: "/decision-wheel-tool.html",
        destination: "/yes-no-wheel.html",
        permanent: true,
      },
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/pendulum.html", destination: "/pendulum", permanent: true },
      {
        source: "/yes-no-button.html",
        destination: "/yes-no-button",
        permanent: true,
      },
      {
        source: "/crystal-ball.html",
        destination: "/crystal-ball",
        permanent: true,
      },
      // Blog articles moved into the /blog/ subdirectory with keyword slugs.
      {
        source: "/blog-2.html",
        destination: "/blog/ask-better-questions.html",
        permanent: true,
      },
      {
        source: "/blog-4.html",
        destination: "/blog/divination-personal-growth.html",
        permanent: true,
      },
      {
        source: "/blog-5.html",
        destination: "/blog/yes-no-tools-comparison.html",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
