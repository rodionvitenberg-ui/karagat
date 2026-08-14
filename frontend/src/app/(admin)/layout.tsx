import type { Metadata } from "next";
import "./admin.css";

export const metadata: Metadata = {
  title: "Карагат — Админка",
  robots: { index: false, follow: false },
};

/** Minimal root layout for the admin area.
 * The (panel) group adds the sidebar; /login stays chrome-free.
 */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className="admin-root">
      <body className="admin-root">{children}</body>
    </html>
  );
}