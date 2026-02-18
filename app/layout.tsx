import type { Metadata } from "next";
import { AppNav } from "@/components/app-nav";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "OpsDeck | Inventory + Events",
  description: "Unified assessment platform for inventory management and event scheduling",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="app-glow" />
        <header className="topbar">
          <div className="topbar-inner">
            <div className="brand">
              <span className="brand-mark" aria-hidden="true">
                OD
              </span>
              <div>
                <p className="brand-name">OpsDeck</p>
                <p className="brand-subtitle">Inventory + Events Control Surface</p>
              </div>
            </div>
            <AppNav />
          </div>
        </header>
        <main className="main-content">{children}</main>
        <Toaster position="bottom-right" richColors closeButton />
      </body>
    </html>
  );
}
