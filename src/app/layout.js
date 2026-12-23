import "./globals.css";

export const metadata = {
   title: "Signal — Notification workspace",
   description: "An installable notification workspace.",
   appleWebApp: { capable: true, title: "Signal", statusBarStyle: "default" },
   icons: { apple: "/icons/icon-192.png" },
};

export const viewport = { themeColor: "#142b25" };

export default function RootLayout({ children }) {
   return <html lang="en"><body>{children}</body></html>;
}
