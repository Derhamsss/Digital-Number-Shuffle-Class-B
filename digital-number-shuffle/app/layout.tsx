import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "Digital Number Shuffle | Stock Presentation", description: "Random presentation order selector for five Bursa Malaysia company groups." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
