import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "VANTAGE", description: "Motorsport telemetry, vehicle dynamics and race strategy, one full synthetic lap." };
export const viewport: Viewport = { themeColor: "#07090A", width: "device-width", initialScale: 1 };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
