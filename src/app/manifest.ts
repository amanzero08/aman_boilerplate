import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: process.env.NEXT_PUBLIC_APP_NAME ?? "My App",
    short_name: process.env.NEXT_PUBLIC_APP_NAME ?? "My App",
    description: "Next.js PWA Boilerplate",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f1e8",
    theme_color: "#6b2520",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icons/icon-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

