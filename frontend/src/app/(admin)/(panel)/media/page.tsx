"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { mediaApi, type MediaRow } from "@/lib/admin/api";
import {
  buildMediaRegistry,
  mediaManifest,
  mediaSections,
  type MediaRegistryRow,
} from "@/lib/admin/mediaManifest";

type Section = string;

const SECTIONS: Record<Section, string> = {
  brand: "Бренд",
  home: "Главная",
  about: "О нас",
  gallery: "Галерея",
  location: "Расположение",
  book: "Бронирование",
  rooms: "Номера",
};

const sectionLabel = (s: string): string => SECTIONS[s] ?? s;

export default function MediaPage() {
  const [rows, setRows] = useState<MediaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [section, setSection] = useState<Section>("all");
  const [search, setSearch] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const [pendingKey, setPendingKey] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const page = await mediaApi.list("page_size=500");
      setRows(page.results);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка загрузки медиа");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const registry = useMemo<MediaRegistryRow[]>(() => buildMediaRegistry(rows), [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return registry.filter((r) => {
      if (section !== "all" && r.section !== section) return false;
      if (!q) return true;
      return (
        r.key.toLowerCase().includes(q) ||
        r.label.toLowerCase().includes(q) ||
        (r.file ?? "").toLowerCase().includes(q)
      );
    });
  }, [registry, section, search]);

  const uploadedCount = registry.filter((r) => r.uploaded).length;

  async function uploadFor(file: File, key: string) {
    if (!key.trim()) {
      setError("Укажите ключ.");
      return;
    }
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("key", key.trim());
      fd.append("section", key.trim().split(".")[0]);
      fd.append("file", file);
      await mediaApi.create(fd);
      setNotice(`Загружено: ${key.trim()}`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка загрузки файла");
    } finally {
      setUploading(false);
      setPendingKey(null);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  function triggerUpload(key: string) {
    setPendingKey(key);
    fileInput.current?.click();
  }

  async function updateAlt(id: number, alt_ru: string) {
    try {
      const updated = await mediaApi.update(id, { alt_ru });
      setRows((prev) => prev.map((r) => (r.id === id ? updated : r)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка сохранения alt");
    }
  }

  return (
    <>
      <header className="admin-header">
        <h1 className="admin-header__title">Медиа</h1>
        <span style={{ color: "rgba(255,254,253,0.6)", fontSize: "0.9em" }}>
          {mediaManifest.length} ключей · {uploadedCount} загружено
        </span>
      </header>

      {notice && <div className="admin-card" style={{ color: "#4CAF50", padding: "0.8em 1.2em" }}>{notice}</div>}
      {error && <div className="admin-card" style={{ color: "#E57373", padding: "0.8em 1.2em" }}>{error}</div>}

      <div className="admin-card">
        <div className="admin-grid admin-grid--2">
          <div className="admin-form-field">
            <label htmlFor="mediaSearch">Поиск</label>
            <input
              id="mediaSearch"
              className="admin-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ключ, блок, файл…"
            />
          </div>
          <div className="admin-form-field">
            <label htmlFor="mediaSection">Секция</label>
            <select id="mediaSection" className="admin-input" value={section} onChange={(e) => setSection(e.target.value)}>
              <option value="all">Все секции</option>
              {mediaSections.map((s) => (
                <option key={s} value={s}>{sectionLabel(s)}</option>
              ))}
            </select>
          </div>
        </div>

        <input
          ref={fileInput}
          type="file"
          accept="image/*,video/*"
          style={{ display: "none" }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f && pendingKey) void uploadFor(f, pendingKey);
          }}
          disabled={uploading}
        />
      </div>

      <div className="admin-card">
        <div className="admin-card__title">Все медиа-блоки сайта ({filtered.length})</div>
        {loading ? (
          <p style={{ color: "rgba(255,254,253,0.5)" }}>Загрузка…</p>
        ) : filtered.length === 0 ? (
          <p style={{ color: "rgba(255,254,253,0.5)" }}>Ничего не найдено.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ textAlign: "left", padding: "0.5em 0.7em", color: "rgba(255,254,253,0.5)", fontSize: "0.8em", textTransform: "uppercase" }}>Ключ</th>
                <th style={{ textAlign: "left", padding: "0.5em 0.7em", color: "rgba(255,254,253,0.5)", fontSize: "0.8em", textTransform: "uppercase" }}>Сейчас на сайте</th>
                <th style={{ textAlign: "left", padding: "0.5em 0.7em", color: "rgba(255,254,253,0.5)", fontSize: "0.8em", textTransform: "uppercase" }}>Статус</th>
                <th style={{ textAlign: "left", padding: "0.5em 0.7em", color: "rgba(255,254,253,0.5)", fontSize: "0.8em", textTransform: "uppercase" }}>Файл / Alt</th>
                <th style={{ width: 90 }}></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.key} style={{ borderTop: "1px solid rgba(255,254,253,0.08)" }}>
                  <td style={{ padding: "0.6em 0.7em" }}>
                    <div style={{ fontSize: "0.85em", color: "rgba(255,254,253,0.9)" }}>{r.label}</div>
                    <code style={{ fontSize: "0.78em", color: "rgba(255,254,253,0.5)" }}>{r.key}</code>
                  </td>
                  <td style={{ padding: "0.6em 0.7em" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.6em" }}>
                      <img
                        src={r.src}
                        alt={r.alt_ru || r.key}
                        style={{ width: 72, height: 50, objectFit: "cover", borderRadius: 4, background: "rgba(255,254,253,0.06)" }}
                        onError={(e) => { (e.target as HTMLImageElement).style.opacity = "0.15"; }}
                      />
                      <code style={{ fontSize: "0.72em", color: "rgba(255,254,253,0.45)", wordBreak: "break-all" }}>{r.src}</code>
                    </div>
                  </td>
                  <td style={{ padding: "0.6em 0.7em" }}>
                    {r.uploaded ? (
                      <span className="admin-badge admin-badge--confirmed">Загружено</span>
                    ) : (
                      <span className="admin-badge admin-badge--cancelled">Статичный</span>
                    )}
                  </td>
                  <td style={{ padding: "0.6em 0.7em" }}>
                    {r.uploaded ? (
                      <>
                        <div style={{ fontSize: "0.8em", color: "rgba(255,254,253,0.55)", marginBottom: "0.3em" }}>{r.file}</div>
                        <input
                          className="admin-input"
                          style={{ padding: "0.35em 0.6em", fontSize: "0.85em" }}
                          defaultValue={r.alt_ru}
                          placeholder="Alt (RU)"
                          onBlur={(e) => {
                            if (r.dbId && e.target.value !== r.alt_ru) void updateAlt(r.dbId, e.target.value);
                          }}
                        />
                      </>
                    ) : (
                      <span style={{ fontSize: "0.8em", color: "rgba(255,254,253,0.4)" }}>—</span>
                    )}
                  </td>
                  <td style={{ padding: "0.6em 0.7em" }}>
                    <button className="admin-btn" onClick={() => triggerUpload(r.key)} disabled={uploading}>
                      {r.uploaded ? "Заменить" : "Загрузить"}
                    </button>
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
