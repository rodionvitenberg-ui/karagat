"use client";

import { useEffect, useState } from "react";
import { adminApi, hotelApi, type BookingRow } from "@/lib/admin/api";

type Stats = {
  total: number;
  pending: number;
  confirmed: number;
  cancelled: number;
  revenue: number;
};

const emptyStats: Stats = { total: 0, pending: 0, confirmed: 0, cancelled: 0, revenue: 0 };

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>(emptyStats);
  const [recent, setRecent] = useState<BookingRow[]>([]);
  const [user, setUser] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const me = await adminApi.me();
        if (!cancelled) setUser(me.username);
        const bookings = await hotelApi.bookings.list();
        if (cancelled) return;
        const all = bookings.results;
        const nextStats: Stats = {
          total: all.length,
          pending: all.filter((b) => b.status === "pending").length,
          confirmed: all.filter((b) => b.status === "confirmed").length,
          cancelled: all.filter((b) => b.status === "cancelled").length,
          revenue: all.reduce((sum, b) => sum + Number(b.total_price || 0), 0),
        };
        setStats(nextStats);
        setRecent(all.slice(0, 8));
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Ошибка загрузки");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <div className="admin-card">Загрузка…</div>;
  if (error) return <div className="admin-card" style={{ color: "#E57373" }}>{error}</div>;

  const cards: { label: string; value: number; className: string }[] = [
    { label: "Всего заявок", value: stats.total, className: "" },
    { label: "Новые", value: stats.pending, className: "admin-badge admin-badge--pending" },
    { label: "Подтверждено", value: stats.confirmed, className: "admin-badge admin-badge--confirmed" },
    { label: "Отменено", value: stats.cancelled, className: "admin-badge admin-badge--cancelled" },
    { label: "Выручка, KGS", value: Math.round(stats.revenue), className: "" },
  ];

  return (
    <>
      <header className="admin-header">
        <h1 className="admin-header__title">Дашборд</h1>
        <span className="admin-header__user">{user}</span>
      </header>

      <div className="admin-grid admin-grid--2">
        {cards.map((c) => (
          <div key={c.label} className="admin-card">
            <div className="admin-card__title">{c.label}</div>
            <div style={{ fontSize: "2.2em", fontFamily: "'Cormorant Garamond', serif" }}>{c.value}</div>
          </div>
        ))}
      </div>

      <div className="admin-card">
        <div className="admin-card__title">Последние заявки</div>
        {recent.length === 0 ? (
          <p style={{ color: "rgba(255,254,253,0.5)" }}>Пока нет броней.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Гость</th>
                <th>Даты</th>
                <th>Тип</th>
                <th>Статус</th>
                <th>Сумма</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((b) => (
                <tr key={b.id}>
                  <td>{b.full_name}</td>
                  <td>{b.check_in} → {b.check_out}</td>
                  <td>{b.room_type_name || "—"}</td>
                  <td>
                    <span className={`admin-badge admin-badge--${b.status}`}>{b.status}</span>
                  </td>
                  <td>{b.total_price} KGS</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}