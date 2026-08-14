"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { translationsApi, type TranslationRow } from "@/lib/admin/api";

type Locale = "en" | "ru" | "ky";
const LOCALES: Locale[] = ["en", "ru", "ky"];
const LOCALE_LABEL: Record<Locale, string> = { en: "English", ru: "Русский", ky: "Кыргызча" };

export default function TranslationsPage() {
  const [rows, setRows] = useState<TranslationRow[]>([]);
  const [locale, setLocale] = useState<Locale>("ru");
  const [search, setSearch] = useState("");
  const [section, setSection] = useState("all");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const page = await translationsApi.list("page_size=500");
      setRows(page.results);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка загрузки словарей");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const sections = useMemo(() => {
    const set = new Set(rows.map((r) => r.section).filter(Boolean));
    return ["all", ...Array.from(set).sort()];
  }, [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      if (section !== "all" && r.section !== section) return false;
      if (!q) return true;
      return (
        r.key.toLowerCase().includes(q) ||
        r.value_en.toLowerCase().includes(q) ||
        r.value_ru.toLowerCase().includes(q) ||
        r.value_ky.toLowerCase().includes(q)
      );
    });
  }, [rows, search, section]);

  async function updateRow(id: number, field: `value_${Locale}`, value: string) {
    setSavingId(id);
    setNotice(null);
    try {
      const updated = await translationsApi.update(id, { [field]: value });
      setRows((prev) => prev.map((r) => (r.id === id ? updated : r)));
      setNotice("Сохранено.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка сохранения");
    } finally {
      setSavingId(null);
    }
  }

  async function sync(direction: "pull" | "push") {
    setSyncing(true);
    setNotice(null);
    try {
      const res = await translationsApi.sync(direction);
      setNotice(
        direction === "pull"
          ? `Словари экспортированы в файлы (${res.written ?? 0} строк).`
          : `Словари импортированы из файлов (создано ${res.created ?? 0}, обновлено ${res.updated ?? 0}).`,
      );
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка синхронизации");
    } finally {
      setSyncing(false);
    }
  }

  return (
    <>
      <header className="admin-header">
        <h1 className="admin-header__title">Словари</h1>
        <div style={{ display: "flex", gap: "0.5em" }}>
          <button className="admin-btn" onClick={() => sync("push")} disabled={syncing}>
            Импорт из файлов
          </button>
          <button className="admin-btn admin-btn--primary" onClick={() => sync("pull")} disabled={syncing}>
            Экспорт в файлы
          </button>
        </div>
      </header>

      {notice && <div className="admin-card" style={{ color: "#4CAF50", padding: "0.8em 1.2em" }}>{notice}</div>}
      {error && <div className="admin-card" style={{ color: "#E57373", padding: "0.8em 1.2em" }}>{error}</div>}

      <div className="admin-card">
        <div className="admin-radio">
          {LOCALES.map((l) => (
            <label key={l}>
              <input type="radio" checked={locale === l} onChange={() => setLocale(l)} />
              {LOCALE_LABEL[l]}
            </label>
          ))}
        </div>

        <div className="admin-grid admin-grid--2">
          <div className="admin-form-field">
            <label htmlFor="search">Поиск</label>
            <input
              id="search"
              className="admin-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ключ или текст…"
            />
          </div>
          <div className="admin-form-field">
            <label htmlFor="section">Секция</label>
            <select id="section" className="admin-input" value={section} onChange={(e) => setSection(e.target.value)}>
              {sections.map((s) => (
                <option key={s} value={s}>{s === "all" ? "Все секции" : s}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <p style={{ color: "rgba(255,254,253,0.5)" }}>Загрузка…</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ width: "30%" }}>Ключ</th>
                <th>Значение ({LOCALE_LABEL[locale]})</th>
                <th style={{ width: "72px" }}></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => {
                const field = `value_${locale}` as const;
                return (
                  <tr key={row.id}>
                    <td>
                      <code style={{ fontSize: "0.85em", color: "rgba(255,254,253,0.55)" }}>{row.key}</code>
                    </td>
                    <td>
                      <textarea
                        className="admin-textarea"
                        style={{ minHeight: "56px" }}
                        defaultValue={row[field]}
                        onBlur={(e) => {
                          if (e.target.value !== row[field]) {
                            void updateRow(row.id, field, e.target.value);
                          }
                        }}
                      />
                    </td>
                    <td>{savingId === row.id ? "…" : ""}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        {!loading && filtered.length === 0 && (
          <p style={{ color: "rgba(255,254,253,0.5)" }}>Ничего не найдено.</p>
        )}
      </div>
    </>
  );
}
