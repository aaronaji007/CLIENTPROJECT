import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MedyCare 2₹ism",
    short_name: "MedyCare",
    description: "MedicalCare Beyond Borders",
    start_url: "/",
    display: "browser",
    background_color: "#f7f5ee",
    theme_color: "#f7f5ee",
    icons: [
      {
        src: "/icon3.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon4.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
