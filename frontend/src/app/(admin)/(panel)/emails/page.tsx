"use client";

import { useCallback, useEffect, useState } from "react";
import { hotelApi, type EmailTemplateRow } from "@/lib/admin/api";

export default function EmailsPage() {
  const [rows, setRows] = useState<EmailTemplateRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<EmailTemplateRow | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const page = await hotelApi.emailTemplates.list();
      setRows(page.results);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка загрузки шаблонов");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function save() {
    if (!editing) return;
    setError(null);
    setNotice(null);
    try {
      const body = { ...editing };
      delete (body as { updated_at?: string }).updated_at;
      await hotelApi.emailTemplates.update(editing.id, body);
      setNotice("Шаблон сохранён.");
      setEditing(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка сохранения");
    }
  }

  const label = (t: string) => (t === "guest" ? "Гостю (подтверждение)" : "Отелю (уведомление)");

  return (
    <>
      <header className="admin-header">
        <h1 className="admin-header__title">Шаблоны писем</h1>
      </header>

      {notice && <div className="admin-card" style={{ color: "#4CAF50", padding: "0.8em 1.2em" }}>{notice}</div>}
      {error && <div className="admin-card" style={{ color: "#E57373", padding: "0.8em 1.2em" }}>{error}</div>}

      {editing && (
        <div className="admin-card">
          <div className="admin-card__title">Редактирование: {label(editing.template_type)}</div>
          <div className="admin-form-field"><label>Тема (RU)</label><input className="admin-input" value={editing.subject_ru} onChange={(e) => setEditing({ ...editing, subject_ru: e.target.value })} /></div>
          <div className="admin-form-field"><label>Тема (EN)</label><input className="admin-input" value={editing.subject_en} onChange={(e) => setEditing({ ...editing, subject_en: e.target.value })} /></div>
          <div className="admin-form-field"><label>Тема (KY)</label><input className="admin-input" value={editing.subject_ky} onChange={(e) => setEditing({ ...editing, subject_ky: e.target.value })} /></div>
          <div className="admin-form-field"><label>Тело (RU)</label><textarea className="admin-textarea" style={{ minHeight: 140 }} value={editing.body_ru} onChange={(e) => setEditing({ ...editing, body_ru: e.target.value })} /></div>
          <div className="admin-form-field"><label>Тело (EN)</label><textarea className="admin-textarea" style={{ minHeight: 140 }} value={editing.body_en} onChange={(e) => setEditing({ ...editing, body_en: e.target.value })} /></div>
          <div className="admin-form-field"><label>Тело (KY)</label><textarea className="admin-textarea" style={{ minHeight: 140 }} value={editing.body_ky} onChange={(e) => setEditing({ ...editing, body_ky: e.target.value })} /></div>
          <div className="admin-form-field"><label>Активен</label><input type="checkbox" checked={editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} /></div>
          <p style={{ fontSize: "0.82em", color: "rgba(255,254,253,0.5)" }}>Доступные плейсхолдеры: {"{{first_name}}"}, {"{{last_name}}"}, {"{{full_name}}"}, {"{{email}}"}, {"{{phone}}"}, {"{{check_in}}"}, {"{{check_out}}"}, {"{{nights}}"}, {"{{adults}}"}, {"{{children}}"}, {"{{room_type}}"}, {"{{notes}}"}, {"{{subtotal}}"}, {"{{total_price}}"}</p>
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
          <p style={{ color: "rgba(255,254,253,0.5)" }}>Шаблонов пока нет.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr><th>Тип</th><th>Тема (RU)</th><th>Активен</th><th></th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{label(r.template_type)}</td>
                  <td>{r.subject_ru || r.subject_en}</td>
                  <td>{r.is_active ? "да" : "нет"}</td>
                  <td><button className="admin-btn" onClick={() => setEditing(r)}>Править</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
