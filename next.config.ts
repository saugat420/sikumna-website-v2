import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/email",
        destination:
          "https://us06web.zoom.us/webinar/register/2017974279505/WN_XOfwclZsTuienitvDXFhZw",
        permanent: false,
      },
      {
        source: "/whatsapp",
        destination:
          "https://us06web.zoom.us/webinar/register/5017974279651/WN_XOfwclZsTuienitvDXFhZw",
        permanent: false,
      },
      {
        source: "/instagram",
        destination:
          "https://us06web.zoom.us/webinar/register/8217974279775/WN_XOfwclZsTuienitvDXFhZw",
        permanent: false,
      },
      {
        source: "/facebook",
        destination:
          "https://us06web.zoom.us/webinar/register/6617974279889/WN_XOfwclZsTuienitvDXFhZw",
        permanent: false,
      },
      {
        source: "/youtube",
        destination:
          "https://us06web.zoom.us/webinar/register/7917974280004/WN_XOfwclZsTuienitvDXFhZw",
        permanent: false,
      },
      {
        source: "/masterclass-workflow",
        destination:
          "https://us06web.zoom.us/webinar/register/8117974280176/WN_XOfwclZsTuienitvDXFhZw",
        permanent: false,
      },
      {
        source: "/course-workflow",
        destination:
          "https://us06web.zoom.us/webinar/register/2617974280297/WN_XOfwclZsTuienitvDXFhZw",
        permanent: false,
      },
      {
        source: "/thanks",
        destination:
          "https://us06web.zoom.us/webinar/register/4317974284914/WN_XOfwclZsTuienitvDXFhZw",
        permanent: false,
      },
      {
        source: "/whatsapp-group",
        destination: "https://chat.whatsapp.com/EyrlAn9MRbbK35ZiwbGXMe",
        permanent: false,
      },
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
