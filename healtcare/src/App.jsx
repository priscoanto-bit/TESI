import { NavLink, Outlet } from "react-router-dom";

export default function App() {
  return (
    <div className="appShell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brandLogo" />
          <div>
            <div className="brandTitle">Hospital Admin</div>
            <div className="brandSub">FastAPI + Supabase</div>
          </div>
        </div>

        <nav className="nav">
          <NavLink to="/" end className={({ isActive }) => (isActive ? "active" : "")}>
            Dashboard
          </NavLink>
          <NavLink to="/patients" className={({ isActive }) => (isActive ? "active" : "")}>
            Patients
          </NavLink>
          <NavLink to="/staff" className={({ isActive }) => (isActive ? "active" : "")}>
            Staff
          </NavLink>
          <NavLink to="/appointments" className={({ isActive }) => (isActive ? "active" : "")}>
            Appointments
          </NavLink>
          <NavLink to="/referti" className={({ isActive }) => (isActive ? "active" : "")}>
            Referti
          </NavLink>

          <div style={{ marginTop: 8, fontSize: 12, color: "var(--muted)" }}>
            Struttura
          </div>
          <NavLink to="/hospitals" className={({ isActive }) => (isActive ? "active" : "")}>
            🏥 Elenco ospedali
          </NavLink>
          <NavLink to="/hospitals/manage" className={({ isActive }) => (isActive ? "active" : "")}>
            🛠️ Gestione ospedali
          </NavLink>
          <NavLink to="/departments" className={({ isActive }) => (isActive ? "active" : "")}>
            🧩 Elenco dipartimenti
          </NavLink>
          <NavLink to="/departments/manage" className={({ isActive }) => (isActive ? "active" : "")}>
            🧭 Gestione dipartimenti
          </NavLink>
          <NavLink to="/doctors" className={({ isActive }) => (isActive ? "active" : "")}>
            🩺 Elenco dottori
          </NavLink>
          <NavLink to="/doctors/manage" className={({ isActive }) => (isActive ? "active" : "")}>
            🧑‍⚕️ Gestione dottori
          </NavLink>
        </nav>

        <div style={{ marginTop: 16 }} className="card">
          <div className="cardTitle">Environment</div>
          <div className="cardValue" style={{ fontSize: 14, fontWeight: 700 }}>
            {import.meta.env.VITE_API_BASE_URL}
          </div>
          <div className="cardHint">API base URL</div>
        </div>
      </aside>

      <section className="content">
        <div className="topbar">
          <div>
            <h1 className="h1">Dashboard</h1>
            <small>Panoramica rapida e accesso alle sezioni principali</small>
          </div>

          <div className="search">
            <span style={{ color: "var(--muted)" }}>⌘</span>
            <input placeholder="Cerca paziente / staff / appuntamento / ospedale / dipartimento / dottore..." />
          </div>

          <div className="pill">● Online</div>
        </div>

        <Outlet />
      </section>
    </div>
  );
}
