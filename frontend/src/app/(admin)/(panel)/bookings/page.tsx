"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { hotelApi, type BookingRow } from "@/lib/admin/api";

type Status = "pending" | "confirmed" | "cancelled";

const STATUS_LABEL: Record<Status, string> = {
  pending: "pending",
  confirmed: "confirmed",
  cancelled: "cancelled",
};

const blank: Partial<BookingRow> = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  check_in: "",
  check_out: "",
  adults: 2,
  children: 0,
  notes: "",
  status: "pending",
};

export default function BookingsPage() {
  const [rows, setRows] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const page = await hotelApi.bookings.list();
      setRows(page.results);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка загрузки броней");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((b) => {
      if (filter !== "all" && b.status !== filter) return false;
      if (!q) return true;
      return (
        b.full_name.toLowerCase().includes(q) ||
        b.email.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q)
      );
    });
  }, [rows, filter, search]);

  async function setStatus(id: number, status: Status) {
    try {
      const updated = await hotelApi.bookings.update(id, { status });
      setRows((prev) => prev.map((b) => (b.id === id ? updated : b)));
      setNotice("Статус обновлён.");
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка обновления статуса");
    }
  }

  return (
    <>
      <header className="admin-header">
        <h1 className="admin-header__title">Брони</h1>
      </header>

      {notice && <div className="admin-card" style={{ color: "#4CAF50", padding: "0.8em 1.2em" }}>{notice}</div>}
      {error && <div className="admin-card" style={{ color: "#E57373", padding: "0.8em 1.2em" }}>{error}</div>}

      <div className="admin-card">
        <div className="admin-grid admin-grid--2">
          <div className="admin-form-field">
            <label htmlFor="searchBookings">Поиск</label>
            <input
              id="searchBookings"
              className="admin-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="имя, email, телефон…"
            />
          </div>
          <div className="admin-form-field">
            <label htmlFor="filterBookings">Статус</label>
            <select id="filterBookings" className="admin-input" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">Все</option>
              <option value="pending">pending</option>
              <option value="confirmed">confirmed</option>
              <option value="cancelled">cancelled</option>
            </select>
          </div>
        </div>

        {loading ? (
          <p style={{ color: "rgba(255,254,253,0.5)" }}>Загрузка…</p>
        ) : filtered.length === 0 ? (
          <p style={{ color: "rgba(255,254,253,0.5)" }}>Броней нет.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Гость</th>
                <th>Даты</th>
                <th>Тип</th>
                <th>Сумма</th>
                <th>Статус</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => (
                <>
                  <tr key={b.id}>
                    <td>{b.full_name}<br /><span style={{ fontSize: "0.82em", color: "rgba(255,254,253,0.5)" }}>{b.email}</span></td>
                    <td>{b.check_in} → {b.check_out} ({b.nights} н.)</td>
                    <td>{b.room_type_name || "—"}</td>
                    <td>{b.total_price} KGS</td>
                    <td>
                      <span className={`admin-badge admin-badge--${b.status}`}>{STATUS_LABEL[b.status]}</span>
                    </td>
                    <td>
                      <button className="admin-btn" onClick={() => setExpanded(expanded === b.id ? null : b.id)}>
                        {expanded === b.id ? "Скрыть" : "Подробнее"}
                      </button>
                    </td>
                  </tr>
                  {expanded === b.id && (
                    <tr key={`${b.id}-detail`}>
                      <td colSpan={6}>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6em 2em", fontSize: "0.9em" }}>
                          <div><strong>Телефон:</strong> {b.phone}</div>
                          <div><strong>Взрослые:</strong> {b.adults} | <strong>Дети:</strong> {b.children}</div>
                          <div><strong>Создано:</strong> {new Date(b.created_at).toLocaleString("ru-RU")}</div>
                          <div><strong>Подитог:</strong> {b.subtotal} KGS</div>
                          <div><strong>Скидка:</strong> {b.discount_percent}% (−{b.discount_amount} KGS)</div>
                          <div><strong>Итого:</strong> {b.total_price} KGS</div>
                          {b.notes && <div style={{ gridColumn: "1 / -1" }}><strong>Примечания:</strong> {b.notes}</div>}
                        </div>
                        <div style={{ display: "flex", gap: "0.5em", marginTop: "1em" }}>
                          {b.status !== "confirmed" && (
                            <button className="admin-btn admin-btn--primary" onClick={() => setStatus(b.id, "confirmed")}>
                              Подтвердить
                            </button>
                          )}
                          {b.status !== "cancelled" && (
                            <button className="admin-btn admin-btn--danger" onClick={() => setStatus(b.id, "cancelled")}>
                              Отменить
                            </button>
                          )}
                          {b.status !== "pending" && (
                            <button className="admin-btn" onClick={() => setStatus(b.id, "pending")}>
                              Вернуть в ожидание
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
