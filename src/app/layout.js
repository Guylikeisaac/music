import { Archivo } from "next/font/google";
import "./globals.css";
import "./intro.css";
import LaunchOverlay from "@/components/LaunchOverlay";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font" });

export const metadata = {
  title: "Moodwave",
  description: "Moodwave reads your facial expression through your camera and plays songs from Apple Music that match your mood.",
};

export const viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={archivo.variable}>
      <body>
        {children}
        <LaunchOverlay />
      </body>
    </html>
  );
}
