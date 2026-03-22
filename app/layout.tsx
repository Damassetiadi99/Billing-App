import "./globals.css";
import { Geist, JetBrains_Mono } from "next/font/google";
import Sidebar from "./components/Sidebar";
import UIStateBridge from "./components/UIStateBridge";
import Providers from "./providers";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-sans"
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono"
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={`${geist.variable} ${jetbrainsMono.variable}`}>
      <body>
        <Providers>
          <UIStateBridge />
          <div className="layout">
            <Sidebar />
            <main className="content">{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  );
}