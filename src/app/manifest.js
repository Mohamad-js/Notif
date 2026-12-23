export default function manifest() {
   return {
      id: "/",
      name: "Signal",
      short_name: "Signal",
      description: "Your notification workspace",
      start_url: "/",
      scope: "/",
      display: "standalone",
      background_color: "#f5f5ef",
      theme_color: "#142b25",
      icons: [
         { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
         { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" }
      ]
   };
}
