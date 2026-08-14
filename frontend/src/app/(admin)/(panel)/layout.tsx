"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { adminApi } from "@/lib/admin/api";

const nav = [
  { href: "/dashboard", label: "Дашборд" },
  { href: "/bookings", label: "Брони" },
  { href: "/room-types", label: "Типы номеров" },
  { href: "/inventory", label: "Номера (инвентарь)" },
  { href: "/discounts", label: "Скидки" },
  { href: "/emails", label: "Письма" },
  { href: "/translations", label: "Словари" },
  { href: "/media", label: "Медиа" },
];

/** Panel wrapper: sidebar + content area for authenticated admin pages. */
export default function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await adminApi.logout();
    } catch {
      // Even if the logout call fails (e.g. stale session), go to /login.
    }
    router.replace("/login");
    router.refresh();
  }

  return (
    <div className="admin-container">
      <aside className="admin-sidebar">
        <div className="admin-sidebar__brand">
          Карагат <span>Admin</span>
        </div>
        {nav.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`admin-sidebar__item${isActive ? " is-active" : ""}`}
            >
              {item.label}
            </Link>
          );
        })}
        <button
          type="button"
          className="admin-btn admin-sidebar__logout"
          onClick={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? "Выход…" : "Выйти"}
        </button>
      </aside>
      <main className="admin-content">{children}</main>
    </div>
  );
}