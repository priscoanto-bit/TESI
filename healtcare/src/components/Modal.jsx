export default function Modal({ title, children, onClose }) {
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15,23,42,.35)",
        display: "grid",
        placeItems: "center",
        zIndex: 50,
        padding: 16,
      }}
      onMouseDown={onClose}
    >
      <div
        className="card"
        style={{
          width: "min(720px, 100%)",
          maxHeight: "calc(100vh - 48px)",
          padding: 16,
          display: "grid",
          gridTemplateRows: "auto 1fr",
          overflow: "hidden",
        }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
          <div style={{ fontWeight: 900, fontSize: 16 }}>{title}</div>
          <button
            onClick={onClose}
            style={{
              border: "1px solid var(--border)",
              background: "#fff",
              borderRadius: 10,
              padding: "6px 10px",
              cursor: "pointer",
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ marginTop: 12, overflowY: "auto", paddingRight: 4 }}>
          {children}
        </div>
      </div>
    </div>
  );
}
