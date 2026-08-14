"use client";

import { useCallback, useEffect, useState } from "react";
import { hotelApi, type RoomRow, type RoomTypeRow } from "@/lib/admin/api";

export default function InventoryPage() {
  const [rooms, setRooms] = useState<RoomRow[]>([]);
  const [types, setTypes] = useState<RoomTypeRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Partial<RoomRow> | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [r, t] = await Promise.all([hotelApi.rooms.list(), hotelApi.roomTypes.list()]);
      setRooms(r.results);
      setTypes(t.results);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка загрузки инвентаря");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function startCreate() {
    setEditing({ room_type: types[0]?.id, number: "", floor: 1, is_active: true });
  }

  async function save() {
    if (!editing) return;
    setError(null);
    setNotice(null);
    try {
      if (editing.id) {
        await hotelApi.rooms.update(editing.id, editing);
        setNotice("Номер обновлён.");
      } else {
        await hotelApi.rooms.create(editing);
        setNotice("Номер создан.");
      }
      setEditing(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка сохранения");
    }
  }

  async function remove(id: number) {
    if (!confirm("Удалить номер?")) return;
    try {
      await hotelApi.rooms.remove(id);
      await load();
      setNotice("Номер удалён.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка удаления");
    }
  }

  const typeName = (id: number | null | undefined) => {
    if (!id) return "—";
    const t = types.find((x) => x.id === id);
    return t ? t.name_ru || t.name_en : `#${id}`;
  };

  return (
    <>
      <header className="admin-header">
        <h1 className="admin-header__title">Номера (инвентарь)</h1>
        <button className="admin-btn admin-btn--primary" onClick={startCreate}>+ Номер</button>
      </header>

      {notice && <div className="admin-card" style={{ color: "#4CAF50", padding: "0.8em 1.2em" }}>{notice}</div>}
      {error && <div className="admin-card" style={{ color: "#E57373", padding: "0.8em 1.2em" }}>{error}</div>}

      {editing && (
        <div className="admin-card">
          <div className="admin-card__title">{editing.id ? "Редактирование номера" : "Новый номер"}</div>
          <div className="admin-grid admin-grid--2">
            <div className="admin-form-field">
              <label>Тип</label>
              <select className="admin-input" value={editing.room_type ?? ""} onChange={(e) => setEditing({ ...editing, room_type: e.target.value ? Number(e.target.value) : undefined })}>
                {types.map((t) => <option key={t.id} value={t.id}>{t.name_ru || t.name_en}</option>)}
              </select>
            </div>
            <div className="admin-form-field"><label>Номер</label><input className="admin-input" value={editing.number ?? ""} onChange={(e) => setEditing({ ...editing, number: e.target.value })} /></div>
            <div className="admin-form-field"><label>Этаж</label><input type="number" className="admin-input" value={editing.floor ?? ""} onChange={(e) => setEditing({ ...editing, floor: e.target.value ? Number(e.target.value) : null })} /></div>
            <div className="admin-form-field"><label>Активен</label><input type="checkbox" checked={!!editing.is_active} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} /></div>
          </div>
          <div style={{ display: "flex", gap: "0.5em" }}>
            <button className="admin-btn admin-btn--primary" onClick={save}>Сохранить</button>
            <button className="admin-btn" onClick={() => setEditing(null)}>Отмена</button>
          </div>
        </div>
      )}

      <div className="admin-card">
        <div className="admin-card__title">Список ({rooms.length})</div>
        {loading ? (
          <p style={{ color: "rgba(255,254,253,0.5)" }}>Загрузка…</p>
        ) : rooms.length === 0 ? (
          <p style={{ color: "rgba(255,254,253,0.5)" }}>Номеров пока нет.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr><th>Номер</th><th>Тип</th><th>Этаж</th><th>Активен</th><th></th></tr>
            </thead>
            <tbody>
              {rooms.map((r) => (
                <tr key={r.id}>
                  <td>{r.number}</td>
                  <td>{typeName(r.room_type)}</td>
                  <td>{r.floor ?? "—"}</td>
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
