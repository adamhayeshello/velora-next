import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "VÉLORA — The Art of Fragrance", short_name: "VÉLORA", start_url: "/", display: "standalone", background_color: "#fbf7ef", theme_color: "#2b1a10", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }] };
}
