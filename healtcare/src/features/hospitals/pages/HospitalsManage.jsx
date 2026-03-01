import { useMemo, useState } from "react";
import {
  useCreateHospital,
  useDeleteHospital,
  useHospitals,
  useUpdateHospital,
} from "../hooks";

function formatAddress(address) {
  if (!address) return "-";
  if (typeof address === "string") return address;

  const line1 =
    address.line1 || address.street || address.address_line1 || "";
  const line2 =
    address.line2 || address.address_line2 || address.line_2 || "";
  const city = address.city || "";
  const province = address.province || address.state || "";
  const postal =
    address.postal_code || address.postalCode || address.zip || address.cap || "";
  const country = address.country || "";

  const parts = [line1, line2, city, province, postal, country]
    .map((s) => String(s).trim())
    .filter(Boolean);

  return parts.length ? parts.join(", ") : "-";
}

function getAddressValue(address, key) {
  if (!address) return "";
  if (typeof address === "string") {
    return key === "line1" ? address : "";
  }

  const map = {
    line1: ["line1", "street", "address_line1"],
    line2: ["line2", "address_line2", "line_2"],
    city: ["city"],
    province: ["province", "state"],
    postal_code: ["postal_code", "postalCode", "zip", "cap"],
    country: ["country"],
  };

  const keys = map[key] || [];
  for (const k of keys) {
    if (address[k]) return address[k];
  }
  return "";
}

function HospitalForm({
  initialHospital,
  mode,
  onSubmit,
  isPending,
  submitLabel,
}) {
  const [name, setName] = useState(() => initialHospital?.name ?? "");
  const [phone, setPhone] = useState(() => initialHospital?.phone ?? "");
  const [line1, setLine1] = useState(() =>
    getAddressValue(initialHospital?.address, "line1")
  );
  const [line2, setLine2] = useState(() =>
    getAddressValue(initialHospital?.address, "line2")
  );
  const [city, setCity] = useState(() =>
    getAddressValue(initialHospital?.address, "city")
  );
  const [province, setProvince] = useState(() =>
    getAddressValue(initialHospital?.address, "province")
  );
  const [postalCode, setPostalCode] = useState(() =>
    getAddressValue(initialHospital?.address, "postal_code")
  );
  const [country, setCountry] = useState(() =>
    getAddressValue(initialHospital?.address, "country")
  );

  function handleSubmit(e) {
    e.preventDefault();

    if (!name.trim()) {
      alert("Il nome ospedale è obbligatorio");
      return;
    }

    const address = {
      line1: line1 || null,
      line2: line2 || null,
      city: city || null,
      province: province || null,
      postal_code: postalCode || null,
      country: country || null,
    };

    const hasAddress = Object.values(address).some(Boolean);

    const payload = {
      name: name.trim(),
      phone: phone || null,
      address: hasAddress ? address : null,
    };

    onSubmit(payload);
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
      <div className="card" style={{ padding: 12 }}>
        <div className="cardTitle">Dati ospedale</div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <label>
            <small>Nome</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>

          <label>
            <small>Telefono</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+39 ..."
            />
          </label>

          <label style={{ gridColumn: "1 / -1" }}>
            <small>Indirizzo</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
              placeholder="Via Roma 1"
            />
          </label>

          <label style={{ gridColumn: "1 / -1" }}>
            <small>Indirizzo (seconda linea)</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={line2}
              onChange={(e) => setLine2(e.target.value)}
              placeholder="Scala / Piano / Interno"
            />
          </label>

          <label>
            <small>Città</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Milano"
            />
          </label>

          <label>
            <small>Provincia / Stato</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              placeholder="MI"
            />
          </label>

          <label>
            <small>CAP</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              placeholder="20100"
            />
          </label>

          <label>
            <small>Nazione</small>
            <input
              className="search"
              style={{ width: "100%" }}
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="Italia"
            />
          </label>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
        <button
          type="submit"
          className="pill"
          style={{
            cursor: "pointer",
            borderColor: "rgba(37,99,235,.35)",
            color: "var(--accent)",
            fontWeight: 800,
            background: "#fff",
          }}
          disabled={isPending}
        >
          {isPending ? "Salvataggio..." : submitLabel}
        </button>
      </div>

      <div className="pill">
        Modalità: <strong>{mode === "edit" ? "Modifica" : "Creazione"}</strong>
      </div>
    </form>
  );
}

export function HospitalsManage() {
  const { data, isLoading, error } = useHospitals();
  const create = useCreateHospital();
  const update = useUpdateHospital();
  const del = useDeleteHospital();

  const [selectedId, setSelectedId] = useState(null);
  const [confirmName, setConfirmName] = useState("");

  const rows = useMemo(() => data ?? [], [data]);
  const selected = rows.find((h) => h.id === selectedId) ?? null;

  const isEdit = Boolean(selected);

  function resetSelection() {
    setSelectedId(null);
    setConfirmName("");
  }

  async function handleCreate(payload) {
    try {
      await create.mutateAsync(payload);
      resetSelection();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleUpdate(payload) {
    if (!selected?.id) return;
    try {
      await update.mutateAsync({ hospitalId: selected.id, payload });
      resetSelection();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleDelete() {
    if (!selected?.id) return;
    try {
      await del.mutateAsync({ hospitalId: selected.id });
      resetSelection();
    } catch (err) {
      console.error(err);
    }
  }

  const deleteEnabled =
    selected &&
    confirmName.trim().toLowerCase() === (selected.name ?? "").toLowerCase();

  if (isLoading) return <div style={{ padding: 16 }}>Caricamento...</div>;

  if (error) {
    const msg =
      error?.response?.data?.detail || error?.message || "Errore nel caricamento";
    return <div style={{ padding: 16, color: "crimson" }}>{msg}</div>;
  }

  return (
    <div style={{ padding: 16 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
        }}
      >
        <h2 style={{ margin: 0 }}>Hospitals — Gestione controllata</h2>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            className="pill"
            style={{
              cursor: "pointer",
              borderColor: "rgba(37,99,235,.35)",
              color: "var(--accent)",
              fontWeight: 800,
              background: "#fff",
            }}
            onClick={resetSelection}
          >
            + Nuovo ospedale
          </button>
        </div>
      </div>

      <div style={{ height: 12 }} />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.1fr 1fr",
          gap: 16,
          alignItems: "start",
        }}
      >
        <div className="card" style={{ padding: 12 }}>
          <div className="cardTitle">Elenco ospedali</div>

          <table className="table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Telefono</th>
                <th>Indirizzo</th>
                <th style={{ width: 90 }}>Seleziona</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((h, idx) => (
                <tr
                  key={h.id ?? idx}
                  style={{
                    background:
                      h.id && h.id === selectedId ? "rgba(37,99,235,.05)" : "",
                  }}
                >
                  <td style={{ fontWeight: 700 }}>{h.name ?? "-"}</td>
                  <td>{h.phone ?? "-"}</td>
                  <td>{formatAddress(h.address)}</td>
                  <td>
                    <button
                      className="pill"
                      style={{
                        cursor: "pointer",
                        padding: "6px 10px",
                        lineHeight: 1,
                        color: "var(--accent)",
                        borderColor: "rgba(37,99,235,.25)",
                        background: "#fff",
                      }}
                      onClick={() => {
                        setSelectedId(h.id ?? null);
                        setConfirmName("");
                      }}
                      disabled={!h.id}
                    >
                      Modifica
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          <HospitalForm
            key={selected?.id ?? "new-hospital"}
            initialHospital={selected}
            mode={isEdit ? "edit" : "create"}
            onSubmit={isEdit ? handleUpdate : handleCreate}
            isPending={isEdit ? update.isPending : create.isPending}
            submitLabel={isEdit ? "Salva modifiche" : "Crea ospedale"}
          />

          {isEdit ? (
            <div className="card" style={{ padding: 12, marginTop: 12 }}>
              <div className="cardTitle">Eliminazione controllata</div>
              <div style={{ display: "grid", gap: 10 }}>
                <div style={{ color: "var(--muted)" }}>
                  Per eliminare, digita il nome ospedale esatto:
                </div>
                <input
                  className="search"
                  style={{ width: "100%" }}
                  value={confirmName}
                  onChange={(e) => setConfirmName(e.target.value)}
                  placeholder={selected?.name ?? ""}
                />
                <button
                  className="pill"
                  style={{
                    cursor: deleteEnabled ? "pointer" : "not-allowed",
                    borderColor: "rgba(220,38,38,.35)",
                    color: "var(--bad)",
                    fontWeight: 800,
                    background: "#fff",
                  }}
                  onClick={() => {
                    if (!deleteEnabled) return;
                    const ok = window.confirm(
                      `Confermi eliminazione di ${selected?.name ?? "ospedale"}?`
                    );
                    if (!ok) return;
                    handleDelete();
                  }}
                  disabled={!deleteEnabled || del.isPending}
                >
                  {del.isPending ? "Eliminazione..." : "Elimina ospedale"}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
