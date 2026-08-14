"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminApi, ApiError } from "@/lib/admin/api";

export function AdminLoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await adminApi.login(username, password);
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Не удалось войти. Попробуйте ещё раз.");
      }
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="admin-form-field">
        <label htmlFor="username">Логин</label>
        <input
          id="username"
          className="admin-input"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
          required
        />
      </div>

      <div className="admin-form-field">
        <label htmlFor="password">Пароль</label>
        <input
          id="password"
          className="admin-input"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />
      </div>

      {error && (
        <p style={{ color: "#E57373", fontSize: "0.88em", margin: "0.5em 0 1em" }}>
          {error}
        </p>
      )}

      <button type="submit" className="admin-btn admin-btn--primary" style={{ width: "100%", justifyContent: "center" }} disabled={loading}>
        {loading ? "Вход…" : "Войти"}
      </button>
    </form>
  );
}