import Link from "next/link";
import { AdminLoginForm } from "./AdminLoginForm";

export default function AdminLoginPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2em",
      }}
    >
      <div className="admin-card" style={{ maxWidth: 380, width: "100%" }}>
        <div className="admin-sidebar__brand" style={{ textAlign: "center", marginBottom: "0.5em" }}>
          Карагат <span>Admin</span>
        </div>
        <p style={{ textAlign: "center", color: "rgba(255,254,253,0.6)", marginBottom: "1.5em" }}>
          Вход в панель управления отелем
        </p>

        <AdminLoginForm />

        <div style={{ textAlign: "center", marginTop: "1.25em" }}>
          <Link href="/" style={{ color: "#B78B45", fontSize: "0.9em" }}>
            ← Вернуться на сайт
          </Link>
        </div>
      </div>
    </main>
  );
}
