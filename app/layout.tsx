import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tactical Algebra Ops — Pro",
  description: "Gamified Algebra missions with logs, badges, 3D avatar, and AI-style hints",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
