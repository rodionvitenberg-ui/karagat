"use client";

import { useCallback, useEffect, useState } from "react";
import { hotelApi, type DiscountRow } from "@/lib/admin/api";

export default function DiscountsPage() {
  const [rows, setRows] = useState<DiscountRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Partial<DiscountRow> | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const page = await hotelApi.discounts.list();
      setRows(page.results);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка загрузки скидок");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function startCreate() {
    setEditing({ code: "", title_en: "", title_ru: "", title_ky: "", percent: "0.00", valid_from: "", valid_to: "", min_nights: 1, is_active: true });
  }

  async function save() {
    if (!editing) return;
    setError(null);
    setNotice(null);
    try {
      const body = { ...editing };
      if (!body.code) body.code = null;
      if (editing.id) {
        await hotelApi.discounts.update(editing.id, body);
        setNotice("Скидка обновлена.");
      } else {
        await hotelApi.discounts.create(body);
        setNotice("Скидка создана.");
      }
      setEditing(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка сохранения");
    }
  }

  async function remove(id: number) {
    if (!confirm("Удалить скидку?")) return;
    try {
      await hotelApi.discounts.remove(id);
      await load();
      setNotice("Скидка удалена.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка удаления");
    }
  }

  return (
    <>
      <header className="admin-header">
        <h1 className="admin-header__title">Скидки</h1>
        <button className="admin-btn admin-btn--primary" onClick={startCreate}>+ Создать</button>
      </header>

      {notice && <div className="admin-card" style={{ color: "#4CAF50", padding: "0.8em 1.2em" }}>{notice}</div>}
      {error && <div className="admin-card" style={{ color: "#E57373", padding: "0.8em 1.2em" }}>{error}</div>}

      {editing && (
        <div className="admin-card">
          <div className="admin-card__title">{editing.id ? "Редактирование" : "Новая скидка"}</div>
          <div className="admin-grid admin-grid--2">
            <div className="admin-form-field"><label>Код (пусто = без кода)</label><input className="admin-input" value={editing.code ?? ""} onChange={(e) => setEditing({ ...editing, code: e.target.value })} /></div>
            <div className="admin-form-field"><label>Процент</label><input type="number" step="0.01" className="admin-input" value={editing.percent ?? ""} onChange={(e) => setEditing({ ...editing, percent: e.target.value })} /></div>
            <div className="admin-form-field"><label>Название (EN)</label><input className="admin-input" value={editing.title_en ?? ""} onChange={(e) => setEditing({ ...editing, title_en: e.target.value })} /></div>
            <div className="admin-form-field"><label>Название (RU)</label><input className="admin-input" value={editing.title_ru ?? ""} onChange={(e) => setEditing({ ...editing, title_ru: e.target.value })} /></div>
            <div className="admin-form-field"><label>Название (KY)</label><input className="admin-input" value={editing.title_ky ?? ""} onChange={(e) => setEditing({ ...editing, title_ky: e.target.value })} /></div>
            <div className="admin-form-field"><label>Мин. ночей</label><input type="number" className="admin-input" value={editing.min_nights ?? 1} onChange={(e) => setEditing({ ...editing, min_nights: Number(e.target.value) })} /></div>
            <div className="admin-form-field"><label>Действует с</label><input type="date" className="admin-input" value={editing.valid_from ?? ""} onChange={(e) => setEditing({ ...editing, valid_from: e.target.value || null })} /></div>
            <div className="admin-form-field"><label>Действует до</label><input type="date" className="admin-input" value={editing.valid_to ?? ""} onChange={(e) => setEditing({ ...editing, valid_to: e.target.value || null })} /></div>
            <div className="admin-form-field"><label>Активна</label><input type="checkbox" checked={!!editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} /></div>
          </div>
          <div style={{ display: "flex", gap: "0.5em" }}>
            <button className="admin-btn admin-btn--primary" onClick={save}>Сохранить</button>
            <button className="admin-btn" onClick={() => setEditing(null)}>Отмена</button>
          </div>
        </div>
      )}

      <div className="admin-card">
        <div className="admin-card__title">Список ({rows.length})</div>
        {loading ? (
          <p style={{ color: "rgba(255,254,253,0.5)" }}>Загрузка…</p>
        ) : rows.length === 0 ? (
          <p style={{ color: "rgba(255,254,253,0.5)" }}>Скидок пока нет.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr><th>Код</th><th>Название (RU)</th><th>%</th><th>Период</th><th>Мин. ночей</th><th>Активна</th><th></th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.code || "—"}</td>
                  <td>{r.title_ru || r.title_en}</td>
                  <td>{r.percent}%</td>
                  <td>{r.valid_from ? `${r.valid_from} → ${r.valid_to ?? "∞"}` : "—"}</td>
                  <td>{r.min_nights}</td>
                  <td>{r.is_active ? "да" : "нет"}</td>
                  <td>
                    <div style={{ display: "flex", gap: "0.5em" }}>
                      <button className="admin-btn" onClick={() => setEditing(r)}>Править</button>
                      <button className="admin-btn admin-btn--danger" onClick={() => remove(r.id)}>Удалить</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
