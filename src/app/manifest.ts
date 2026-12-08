import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "GymZ",
    short_name: "GymZ",
    description: "Plan your week, log every set, and keep the numbers going up.",
    start_url: "/train",
    display: "standalone",
    background_color: "#f4f6fb",
    theme_color: "#2357e8",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
