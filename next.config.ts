import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/hackathon",
        destination:
          "https://us06web.zoom.us/webinar/register/WN_bSvjBCCjQDWhwS-P5rpOYA",
        permanent: true,
      },
      {
        source: "/icc",
        destination:
          "https://us06web.zoom.us/webinar/register/WN_IlGOkzccSVisDjkodN_PWQ",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
