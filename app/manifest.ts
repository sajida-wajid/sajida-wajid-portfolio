import type { MetadataRoute } from "next";

/** Web app manifest — installable shortcut with her logo and theme. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sajida Wajid — Swift Code Studio",
    short_name: "Sajida Wajid",
    description:
      "Portfolio of Sajida Wajid, full-stack web developer — services, portfolio, resume and contact.",
    start_url: "/",
    display: "standalone",
    background_color: "#060606",
    theme_color: "#060606",
    icons: [
      { src: "/images/brand/favicon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/images/brand/favicon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
