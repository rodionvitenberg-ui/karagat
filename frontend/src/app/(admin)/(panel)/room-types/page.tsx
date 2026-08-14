"use client";

import { useCallback, useEffect, useState } from "react";
import { hotelApi, type RoomTypeRow } from "@/lib/admin/api";

const empty: Omit<RoomTypeRow, "id" | "rooms"> = {
  slug: "",
  name_en: "",
  name_ru: "",
  name_ky: "",
  description_en: "",
  description_ru: "",
  description_ky: "",
  size_m2: null,
  max_guests: 2,
  bed_type_en: "",
  bed_type_ru: "",
  bed_type_ky: "",
  base_price: "0.00",
  currency: "KGS",
  images: [],
  amenities_en: [],
  amenities_ru: [],
  amenities_ky: [],
  sort_order: 0,
  is_active: true,
};

export default function RoomTypesPage() {
  const [rows, setRows] = useState<RoomTypeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Partial<RoomTypeRow> | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const page = await hotelApi.roomTypes.list();
      setRows(page.results);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка загрузки типов номеров");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function startCreate() {
    setEditing({ ...empty, rooms: [] });
  }

  async function save() {
    if (!editing) return;
    setNotice(null);
    setError(null);
    try {
      const body = { ...editing };
      delete (body as { rooms?: unknown }).rooms;
      if (body.id) {
        await hotelApi.roomTypes.update(body.id, body);
        setNotice("Тип номера обновлён.");
      } else {
        await hotelApi.roomTypes.create(body);
        setNotice("Тип номера создан.");
      }
      setEditing(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка сохранения");
    }
  }

  async function remove(id: number) {
    if (!confirm("Удалить тип номера?")) return;
    try {
      await hotelApi.roomTypes.remove(id);
      await load();
      setNotice("Тип номера удалён.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка удаления");
    }
  }

  return (
    <>
      <header className="admin-header">
        <h1 className="admin-header__title">Типы номеров</h1>
        <button className="admin-btn admin-btn--primary" onClick={startCreate}>+ Создать</button>
      </header>

      {notice && <div className="admin-card" style={{ color: "#4CAF50", padding: "0.8em 1.2em" }}>{notice}</div>}
      {error && <div className="admin-card" style={{ color: "#E57373", padding: "0.8em 1.2em" }}>{error}</div>}

      {editing && (
        <div className="admin-card">
          <div className="admin-card__title">{editing.id ? "Редактирование" : "Новый тип номера"}</div>
          <div className="admin-grid admin-grid--2">
            <div className="admin-form-field"><label>Slug</label><input className="admin-input" value={editing.slug} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} /></div>
            <div className="admin-form-field"><label>Цена за ночь, KGS</label><input className="admin-input" value={editing.base_price} onChange={(e) => setEditing({ ...editing, base_price: e.target.value })} /></div>
            <div className="admin-form-field"><label>Название (EN)</label><input className="admin-input" value={editing.name_en} onChange={(e) => setEditing({ ...editing, name_en: e.target.value })} /></div>
            <div className="admin-form-field"><label>Название (RU)</label><input className="admin-input" value={editing.name_ru} onChange={(e) => setEditing({ ...editing, name_ru: e.target.value })} /></div>
            <div className="admin-form-field"><label>Название (KY)</label><input className="admin-input" value={editing.name_ky} onChange={(e) => setEditing({ ...editing, name_ky: e.target.value })} /></div>
            <div className="admin-form-field"><label>Макс. гостей</label><input type="number" className="admin-input" value={editing.max_guests} onChange={(e) => setEditing({ ...editing, max_guests: Number(e.target.value) })} /></div>
            <div className="admin-form-field"><label>Площадь, м²</label><input type="number" className="admin-input" value={editing.size_m2 ?? ""} onChange={(e) => setEditing({ ...editing, size_m2: e.target.value ? Number(e.target.value) : null })} /></div>
            <div className="admin-form-field"><label>Кровать (EN)</label><input className="admin-input" value={editing.bed_type_en} onChange={(e) => setEditing({ ...editing, bed_type_en: e.target.value })} /></div>
            <div className="admin-form-field"><label>Кровать (RU)</label><input className="admin-input" value={editing.bed_type_ru} onChange={(e) => setEditing({ ...editing, bed_type_ru: e.target.value })} /></div>
            <div className="admin-form-field"><label>Кровать (KY)</label><input className="admin-input" value={editing.bed_type_ky} onChange={(e) => setEditing({ ...editing, bed_type_ky: e.target.value })} /></div>
          </div>
          <div className="admin-form-field"><label>Описание (RU)</label><textarea className="admin-textarea" value={editing.description_ru} onChange={(e) => setEditing({ ...editing, description_ru: e.target.value })} /></div>
          <div className="admin-form-field"><label>Описание (EN)</label><textarea className="admin-textarea" value={editing.description_en} onChange={(e) => setEditing({ ...editing, description_en: e.target.value })} /></div>
          <div className="admin-form-field"><label>Описание (KY)</label><textarea className="admin-textarea" value={editing.description_ky} onChange={(e) => setEditing({ ...editing, description_ky: e.target.value })} /></div>
          <div className="admin-form-field"><label>Удобства (RU, через запятую)</label><input className="admin-input" defaultValue={(editing.amenities_ru ?? []).join(", ")} onBlur={(e) => setEditing({ ...editing, amenities_ru: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} /></div>
          <div className="admin-form-field"><label>Активен</label><input type="checkbox" checked={editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} /></div>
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
          <p style={{ color: "rgba(255,254,253,0.5)" }}>Типов номеров пока нет.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr><th>Название (RU)</th><th>Slug</th><th>Цена</th><th>Гостей</th><th>Активен</th><th></th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>{r.name_ru || r.name_en}</td>
                  <td><code style={{ fontSize: "0.85em", color: "rgba(255,254,253,0.55)" }}>{r.slug}</code></td>
                  <td>{r.base_price} {r.currency}</td>
                  <td>{r.max_guests}</td>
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
