import { useState, useEffect, useRef } from "react";

const DEFAULT_USERS = ["Ángela", "Yeray", "Rubén", "Noe"];
const USER_COLORS = ["#E85D2F", "#4A7C59", "#8A6DB5", "#2F7EC4", "#B5600A", "#1A7A7A", "#A0522D", "#6B4C9A"];
const CUISINES = ["Española","Italiana","Japonesa","Mexicana","Asiática","Americana","Mediterránea","Fusión","Otra"];

const INITIAL_RESTAURANTS = [
  { id: 1, name: "El Rincón de Pepe", cuisine: "Española", location: "Centro", address: "Calle Mayor 12, Elche", lat: 38.2669, lng: -0.6983, addedBy: "Ángela", addedAt: "2024-11-01", notes: "Nos lo recomendaron en el trabajo, dicen que el arroz es brutal", visitors: ["Ángela", "Yeray"], ratings: { "Ángela": 4, "Yeray": 5 }, userNotes: { "Ángela": "El arroz con bogavante, increíble.", "Yeray": "Muy buena relación calidad-precio." }, status: "visited", wantToGo: ["Rubén", "Noe"] },
  { id: 2, name: "Sushi Nagoya", cuisine: "Japonesa", location: "Barrio del Mar", address: "Avenida del Mar 5, Elche", lat: 38.2710, lng: -0.6901, addedBy: "Ángela", addedAt: "2024-11-15", notes: "Chef japonés, menú omakase los fines de semana", visitors: [], ratings: {}, userNotes: {}, status: "pending", wantToGo: ["Ángela", "Yeray", "Rubén", "Noe"] },
  { id: 3, name: "La Trattoria", cuisine: "Italiana", location: "Ensanche", address: "Calle del Ensanche 22, Elche", lat: 38.2640, lng: -0.7020, addedBy: "Rubén", addedAt: "2024-12-03", notes: "Pasta fresca hecha a mano, reserva con antelación", visitors: ["Rubén"], ratings: { "Rubén": 3 }, userNotes: { "Rubén": "Bien pero un poco caro para lo que es." }, status: "visited", wantToGo: ["Noe"] },
];

function avgRating(ratings) {
  const vals = Object.values(ratings);
  if (!vals.length) return null;
  return (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1);
}
function userColor(name, users) {
  const idx = users.indexOf(name);
  return USER_COLORS[(idx < 0 ? 0 : idx) % USER_COLORS.length];
}

function StarRating({ value, onChange, readonly = false, size = 20 }) {
  const [hover, setHover] = useState(0);
  return (
    <div style={{ display: "flex", gap: 2 }}>
      {[1,2,3,4,5].map(s => (
        <span key={s} onClick={() => !readonly && onChange && onChange(s)} onMouseEnter={() => !readonly && setHover(s)} onMouseLeave={() => !readonly && setHover(0)}
          style={{ cursor: readonly ? "default" : "pointer", fontSize: size, color: s <= (hover || value || 0) ? "#E85D2F" : "#C8C0B8", transition: "color 0.12s" }}>★</span>
      ))}
    </div>
  );
}

function Badge({ children, color = "#4A7C59", bg = "#E8F2EC" }) {
  return <span style={{ display: "inline-flex", alignItems: "center", padding: "2px 8px", borderRadius: 20, fontSize: 11, fontWeight: 600, letterSpacing: "0.04em", color, background: bg }}>{children}</span>;
}

function Avatar({ name, size = 28, users }) {
  const color = userColor(name, users);
  return (
    <div title={name} style={{ width: size, height: size, borderRadius: "50%", background: color, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.38, fontWeight: 700, flexShrink: 0 }}>
      {name[0].toUpperCase()}
    </div>
  );
}

function Modal({ title, onClose, children, wide = false }) {
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(28,25,23,0.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: "#FAFAF8", borderRadius: 16, padding: 28, width: "100%", maxWidth: wide ? 680 : 520, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(28,25,23,0.25)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: 20, color: "#1C1917", fontFamily: "Georgia, serif" }}>{title}</h2>
          <button onClick={onClose} style={{ border: "none", background: "none", fontSize: 22, cursor: "pointer", color: "#8A8278", lineHeight: 1 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function RestaurantForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial || { name: "", cuisine: "Española", location: "", address: "", notes: "" });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const inp = { width: "100%", padding: "9px 12px", borderRadius: 8, border: "1.5px solid #E8E4DF", fontSize: 14, color: "#1C1917", background: "#fff", outline: "none", boxSizing: "border-box", fontFamily: "system-ui, sans-serif" };
  const lbl = { fontSize: 12, fontWeight: 600, color: "#8A8278", letterSpacing: "0.06em", marginBottom: 4, display: "block" };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div><label style={lbl}>NOMBRE *</label><input style={inp} value={form.name} onChange={e => set("name", e.target.value)} placeholder="Ej: Casa Pepe" /></div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div><label style={lbl}>TIPO DE COCINA</label><select style={inp} value={form.cuisine} onChange={e => set("cuisine", e.target.value)}>{CUISINES.map(c => <option key={c}>{c}</option>)}</select></div>
        <div><label style={lbl}>ZONA</label><input style={inp} value={form.location} onChange={e => set("location", e.target.value)} placeholder="Ej: Centro" /></div>
      </div>
      <div><label style={lbl}>DIRECCIÓN (para el mapa)</label><input style={inp} value={form.address} onChange={e => set("address", e.target.value)} placeholder="Ej: Calle Mayor 12, Elche" /></div>
      <div><label style={lbl}>NOTAS</label><textarea style={{ ...inp, resize: "vertical", minHeight: 70 }} value={form.notes} onChange={e => set("notes", e.target.value)} placeholder="¿Por qué lo queréis probar? Platos estrella..." /></div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 6 }}>
        <button onClick={onClose} style={{ padding: "9px 20px", borderRadius: 8, border: "1.5px solid #E8E4DF", background: "#fff", cursor: "pointer", fontSize: 14 }}>Cancelar</button>
        <button onClick={() => form.name.trim() && onSave(form)} style={{ padding: "9px 20px", borderRadius: 8, border: "none", background: form.name.trim() ? "#E85D2F" : "#E8E4DF", color: form.name.trim() ? "#fff" : "#8A8278", cursor: form.name.trim() ? "pointer" : "not-allowed", fontSize: 14, fontWeight: 600 }}>
          {initial ? "Guardar cambios" : "Añadir restaurante"}
        </button>
      </div>
    </div>
  );
}

function RestaurantDetail({ r, onClose, currentUser, onUpdate, users }) {
  const [myRating, setMyRating] = useState(r.ratings[currentUser] || 0);
  const [myNote, setMyNote] = useState(r.userNotes[currentUser] || "");
  const [editingReview, setEditingReview] = useState(false);
  const iHaveGone = r.visitors.includes(currentUser);
  const iWantToGo = r.wantToGo.includes(currentUser);
  const avg = avgRating(r.ratings);

  function toggleVisit() {
    const updated = { ...r };
    if (iHaveGone) {
      updated.visitors = r.visitors.filter(v => v !== currentUser);
      const { [currentUser]: _a, ...ra } = r.ratings; updated.ratings = ra;
      const { [currentUser]: _b, ...rb } = r.userNotes; updated.userNotes = rb;
      if (updated.visitors.length === 0) updated.status = "pending";
    } else {
      updated.visitors = [...r.visitors, currentUser];
      updated.status = "visited";
      updated.wantToGo = r.wantToGo.filter(v => v !== currentUser);
      setEditingReview(true);
    }
    onUpdate(updated);
  }

  function toggleWant() {
    onUpdate({ ...r, wantToGo: iWantToGo ? r.wantToGo.filter(v => v !== currentUser) : [...r.wantToGo, currentUser] });
  }

  function saveReview() {
    const updated = { ...r };
    if (myRating) updated.ratings = { ...r.ratings, [currentUser]: myRating };
    if (myNote.trim()) updated.userNotes = { ...r.userNotes, [currentUser]: myNote.trim() };
    onUpdate(updated);
    setEditingReview(false);
  }

  const sLbl = { fontSize: 11, fontWeight: 700, color: "#8A8278", letterSpacing: "0.08em", marginBottom: 8, display: "block" };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
          <Badge color={r.status === "visited" ? "#4A7C59" : "#8A6030"} bg={r.status === "visited" ? "#E8F2EC" : "#FFF3E0"}>{r.status === "visited" ? "✓ Visitado" : "⏳ Pendiente"}</Badge>
          <Badge color="#6B6460" bg="#F0EDE9">{r.cuisine}</Badge>
        </div>
        {r.location && <p style={{ margin: "0 0 4px", fontSize: 13, color: "#8A8278" }}>📍 {r.location}{r.address ? ` · ${r.address}` : ""}</p>}
        {avg && (
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 8 }}>
            <span style={{ fontSize: 24, fontWeight: 700, color: "#E85D2F" }}>{avg}</span>
            <StarRating value={Math.round(avg)} readonly size={15} />
            <span style={{ fontSize: 12, color: "#8A8278" }}>({Object.keys(r.ratings).length} valoración{Object.keys(r.ratings).length !== 1 ? "es" : ""})</span>
          </div>
        )}
      </div>

      {r.notes && <div style={{ background: "#F5F2EE", borderRadius: 10, padding: "12px 14px" }}><span style={sLbl}>NOTAS</span><p style={{ margin: 0, fontSize: 14, color: "#1C1917", lineHeight: 1.5 }}>{r.notes}</p></div>}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div style={{ background: "#F5F2EE", borderRadius: 10, padding: "12px 14px" }}>
          <span style={sLbl}>HAN IDO</span>
          {r.visitors.length ? <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>{r.visitors.map(v => <Avatar key={v} name={v} users={users} />)}</div> : <p style={{ margin: 0, fontSize: 13, color: "#C8C0B8" }}>Nadie todavía</p>}
        </div>
        <div style={{ background: "#F5F2EE", borderRadius: 10, padding: "12px 14px" }}>
          <span style={sLbl}>QUIEREN IR</span>
          {r.wantToGo.length ? <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>{r.wantToGo.map(v => <Avatar key={v} name={v} users={users} />)}</div> : <p style={{ margin: 0, fontSize: 13, color: "#C8C0B8" }}>Ninguno</p>}
        </div>
      </div>

      {r.visitors.length > 0 && (
        <div>
          <span style={sLbl}>OPINIONES DE QUIÉN HA IDO</span>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {r.visitors.map(v => (
              <div key={v} style={{ display: "flex", gap: 10, alignItems: "flex-start", background: "#F5F2EE", borderRadius: 10, padding: "10px 12px" }}>
                <Avatar name={v} size={32} users={users} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                    <span style={{ fontSize: 14, fontWeight: 600, color: "#1C1917" }}>{v}</span>
                    {r.ratings[v] ? <StarRating value={r.ratings[v]} readonly size={13} /> : <span style={{ fontSize: 12, color: "#C8C0B8" }}>Sin valorar</span>}
                  </div>
                  {r.userNotes[v] ? <p style={{ margin: 0, fontSize: 13, color: "#5A5652", lineHeight: 1.4 }}>{r.userNotes[v]}</p> : <p style={{ margin: 0, fontSize: 13, color: "#C8C0B8", fontStyle: "italic" }}>Sin comentario</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ borderTop: "1.5px solid #E8E4DF", paddingTop: 16 }}>
        <span style={sLbl}>TU ACCIÓN · {currentUser}</span>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
          <button onClick={toggleVisit} style={{ padding: "8px 14px", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer", border: "1.5px solid " + (iHaveGone ? "#4A7C59" : "#E8E4DF"), background: iHaveGone ? "#E8F2EC" : "#fff", color: iHaveGone ? "#4A7C59" : "#1C1917" }}>
            {iHaveGone ? "✓ He ido" : "Marcar que he ido"}
          </button>
          {!iHaveGone && (
            <button onClick={toggleWant} style={{ padding: "8px 14px", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer", border: "1.5px solid " + (iWantToGo ? "#E85D2F" : "#E8E4DF"), background: iWantToGo ? "#FEF0EB" : "#fff", color: iWantToGo ? "#E85D2F" : "#1C1917" }}>
              {iWantToGo ? "♥ Quiero ir" : "Quiero ir"}
            </button>
          )}
        </div>
        {iHaveGone && (
          <div style={{ background: "#F5F2EE", borderRadius: 10, padding: "12px 14px" }}>
            <span style={sLbl}>TU VALORACIÓN</span>
            {!editingReview && r.ratings[currentUser] ? (
              <div>
                <StarRating value={r.ratings[currentUser]} readonly size={15} />
                {r.userNotes[currentUser] && <p style={{ margin: "6px 0 8px", fontSize: 13, color: "#5A5652" }}>{r.userNotes[currentUser]}</p>}
                <button onClick={() => setEditingReview(true)} style={{ fontSize: 12, color: "#E85D2F", background: "none", border: "none", cursor: "pointer", padding: 0 }}>Editar valoración</button>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <StarRating value={myRating} onChange={setMyRating} />
                <textarea placeholder="Tu opinión..." value={myNote} onChange={e => setMyNote(e.target.value)}
                  style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1.5px solid #E8E4DF", fontSize: 13, resize: "vertical", minHeight: 60, boxSizing: "border-box" }} />
                <button onClick={saveReview} style={{ alignSelf: "flex-start", padding: "7px 16px", borderRadius: 8, background: "#E85D2F", color: "#fff", border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>Guardar</button>
              </div>
            )}
          </div>
        )}
      </div>
      <p style={{ margin: 0, fontSize: 11, color: "#C8C0B8" }}>Añadido por {r.addedBy} · {r.addedAt}</p>
    </div>
  );
}

function MapView({ restaurants }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const [mapReady, setMapReady] = useState(false);
  const withCoords = restaurants.filter(r => r.lat && r.lng);

  useEffect(() => {
    if (mapInstanceRef.current) return;
    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css"; link.rel = "stylesheet";
      link.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css";
      document.head.appendChild(link);
    }
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js";
    script.onload = () => setMapReady(true);
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    if (!mapReady || !mapRef.current || mapInstanceRef.current) return;
    const L = window.L;
    const center = withCoords.length > 0
      ? [withCoords.reduce((s, r) => s + r.lat, 0) / withCoords.length, withCoords.reduce((s, r) => s + r.lng, 0) / withCoords.length]
      : [38.2669, -0.6983];
    const map = L.map(mapRef.current).setView(center, 14);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap contributors" }).addTo(map);
    mapInstanceRef.current = map;
    addMarkers(L, map);
  }, [mapReady]);

  useEffect(() => {
    if (!mapReady || !mapInstanceRef.current) return;
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];
    addMarkers(window.L, mapInstanceRef.current);
  }, [restaurants, mapReady]);

  function addMarkers(L, map) {
    withCoords.forEach(r => {
      const isVisited = r.status === "visited";
      const avg = avgRating(r.ratings);
      const icon = L.divIcon({
        className: "",
        html: `<div style="background:${isVisited ? "#4A7C59" : "#E85D2F"};color:white;border-radius:50% 50% 50% 0;width:32px;height:32px;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:700;border:2px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);transform:rotate(-45deg)"><span style="transform:rotate(45deg)">${isVisited ? "✓" : "·"}</span></div>`,
        iconSize: [32, 32], iconAnchor: [16, 32], popupAnchor: [0, -36],
      });
      const marker = L.marker([r.lat, r.lng], { icon }).addTo(map).bindPopup(`
        <div style="font-family:system-ui,sans-serif;min-width:160px">
          <strong style="font-size:14px;color:#1C1917">${r.name}</strong><br>
          <span style="font-size:12px;color:#8A8278">${r.cuisine}${r.location ? " · " + r.location : ""}</span><br>
          ${avg ? `<span style="color:#E85D2F;font-weight:700">★ ${avg}</span><br>` : ""}
          <span style="font-size:11px;color:${isVisited ? "#4A7C59" : "#8A6030"};font-weight:600">${isVisited ? "✓ Visitado" : "Pendiente"}</span>
          ${r.visitors.length ? `<br><span style="font-size:11px;color:#8A8278">Han ido: ${r.visitors.join(", ")}</span>` : ""}
        </div>`);
      markersRef.current.push(marker);
    });
  }

  return (
    <div style={{ position: "relative", flex: 1 }}>
      {withCoords.length === 0 && (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "#F5F2EE", zIndex: 10, flexDirection: "column", gap: 8 }}>
          <span style={{ fontSize: 40 }}>🗺</span>
          <p style={{ color: "#8A8278", fontSize: 14, margin: 0 }}>Añade una dirección a los restaurantes para verlos en el mapa</p>
        </div>
      )}
      <div ref={mapRef} style={{ width: "100%", height: "100%", minHeight: 500 }} />
      <div style={{ position: "absolute", bottom: 16, right: 16, background: "rgba(255,255,255,0.95)", borderRadius: 10, padding: "10px 14px", boxShadow: "0 2px 12px rgba(0,0,0,0.12)", zIndex: 999, fontSize: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}><span style={{ width: 12, height: 12, borderRadius: "50%", background: "#4A7C59", display: "inline-block" }} /><span style={{ color: "#4A7C59", fontWeight: 600 }}>Visitado</span></div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ width: 12, height: 12, borderRadius: "50%", background: "#E85D2F", display: "inline-block" }} /><span style={{ color: "#E85D2F", fontWeight: 600 }}>Pendiente</span></div>
      </div>
    </div>
  );
}

function ManageUsers({ users, onSave, onClose }) {
  const [list, setList] = useState([...users]);
  const [newName, setNewName] = useState("");
  function add() { const n = newName.trim(); if (n && !list.includes(n)) { setList([...list, n]); setNewName(""); } }
  function remove(u) { if (list.length > 1) setList(list.filter(x => x !== u)); }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {list.map(u => (
          <div key={u} style={{ display: "flex", alignItems: "center", gap: 10, background: "#F5F2EE", borderRadius: 8, padding: "8px 12px" }}>
            <Avatar name={u} size={30} users={list} />
            <span style={{ flex: 1, fontSize: 14, color: "#1C1917" }}>{u}</span>
            <button onClick={() => remove(u)} style={{ background: "none", border: "none", cursor: "pointer", color: "#C8C0B8", fontSize: 18, lineHeight: 1 }}>×</button>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <input value={newName} onChange={e => setNewName(e.target.value)} onKeyDown={e => e.key === "Enter" && add()} placeholder="Nombre del nuevo miembro..."
          style={{ flex: 1, padding: "9px 12px", borderRadius: 8, border: "1.5px solid #E8E4DF", fontSize: 14, outline: "none" }} />
        <button onClick={add} style={{ padding: "9px 16px", borderRadius: 8, background: "#1C1917", color: "#fff", border: "none", cursor: "pointer", fontSize: 14, fontWeight: 600 }}>+ Añadir</button>
      </div>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", borderTop: "1.5px solid #E8E4DF", paddingTop: 14 }}>
        <button onClick={onClose} style={{ padding: "9px 20px", borderRadius: 8, border: "1.5px solid #E8E4DF", background: "#fff", cursor: "pointer", fontSize: 14 }}>Cancelar</button>
        <button onClick={() => onSave(list)} style={{ padding: "9px 20px", borderRadius: 8, background: "#E85D2F", color: "#fff", border: "none", cursor: "pointer", fontSize: 14, fontWeight: 600 }}>Guardar</button>
      </div>
    </div>
  );
}

export default function App() {
  const [users, setUsers] = useState(DEFAULT_USERS);
  const [currentUser, setCurrentUser] = useState(DEFAULT_USERS[0]);
  const [restaurants, setRestaurants] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState("lista");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [showUsers, setShowUsers] = useState(false);
  const [detail, setDetail] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      const savedUsers = localStorage.getItem("la-lista-users");
      const savedRestaurants = localStorage.getItem("la-lista-restaurants");
      if (savedUsers) { const u = JSON.parse(savedUsers); setUsers(u); setCurrentUser(u[0]); }
      if (savedRestaurants) setRestaurants(JSON.parse(savedRestaurants));
      else setRestaurants(INITIAL_RESTAURANTS);
    } catch { setRestaurants(INITIAL_RESTAURANTS); }
    setLoaded(true);
  }, []);

  useEffect(() => { if (loaded) localStorage.setItem("la-lista-restaurants", JSON.stringify(restaurants)); }, [restaurants, loaded]);
  useEffect(() => { if (loaded) localStorage.setItem("la-lista-users", JSON.stringify(users)); }, [users, loaded]);

  function showToast(msg) { setToast(msg); setTimeout(() => setToast(null), 2200); }

  function addRestaurant(form) {
    const r = { id: Date.now(), ...form, addedBy: currentUser, addedAt: new Date().toISOString().slice(0,10), visitors: [], ratings: {}, userNotes: {}, status: "pending", wantToGo: [currentUser], lat: null, lng: null };
    setRestaurants(prev => [r, ...prev]);
    setShowAdd(false);
    showToast("Restaurante añadido ✓");
  }

  function updateRestaurant(updated) {
    setRestaurants(prev => prev.map(r => r.id === updated.id ? updated : r));
    if (detail?.id === updated.id) setDetail(updated);
    showToast("Guardado ✓");
  }

  function saveUsers(newUsers) {
    setUsers(newUsers);
    if (!newUsers.includes(currentUser)) setCurrentUser(newUsers[0]);
    setShowUsers(false);
    showToast("Grupo actualizado ✓");
  }

  const filtered = restaurants.filter(r => {
    if (filter === "pending" && r.status !== "pending") return false;
    if (filter === "visited" && r.status !== "visited") return false;
    if (filter === "mine" && !r.wantToGo.includes(currentUser) && !r.visitors.includes(currentUser)) return false;
    if (search && !r.name.toLowerCase().includes(search.toLowerCase()) && !(r.location || "").toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const counts = {
    all: restaurants.length,
    pending: restaurants.filter(r => r.status === "pending").length,
    visited: restaurants.filter(r => r.status === "visited").length,
    mine: restaurants.filter(r => r.wantToGo.includes(currentUser) || r.visitors.includes(currentUser)).length,
  };

  if (!loaded) return <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}><p style={{ color: "#8A8278" }}>Cargando...</p></div>;

  return (
    <div style={{ minHeight: "100vh", background: "#FAFAF8", fontFamily: "system-ui, -apple-system, sans-serif", display: "flex", flexDirection: "column" }}>
      <header style={{ background: "#1C1917", padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 100 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 20, color: "#FAFAF8", fontFamily: "Georgia, serif", fontWeight: 400 }}>🍽 La Lista</h1>
          <p style={{ margin: 0, fontSize: 11, color: "#8A8278", marginTop: 1 }}>{restaurants.length} restaurantes</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Avatar name={currentUser} size={26} users={users} />
          <select value={currentUser} onChange={e => setCurrentUser(e.target.value)} style={{ background: "#2C2926", color: "#FAFAF8", border: "none", borderRadius: 6, padding: "4px 6px", fontSize: 13, cursor: "pointer" }}>
            {users.map(u => <option key={u}>{u}</option>)}
          </select>
          <button onClick={() => setShowUsers(true)} title="Gestionar grupo" style={{ background: "#2C2926", color: "#FAFAF8", border: "none", borderRadius: 6, padding: "5px 8px", fontSize: 13, cursor: "pointer" }}>👥</button>
          <button onClick={() => setShowAdd(true)} style={{ background: "#E85D2F", color: "#fff", border: "none", borderRadius: 8, padding: "7px 13px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>+ Añadir</button>
        </div>
      </header>

      <div style={{ background: "#1C1917", borderTop: "1px solid #2C2926", display: "flex", justifyContent: "center" }}>
        {[{ key: "lista", label: "📋 Lista" }, { key: "mapa", label: "🗺 Mapa" }].map(({ key, label }) => (
          <button key={key} onClick={() => setTab(key)} style={{ padding: "10px 32px", background: "none", border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600, color: tab === key ? "#E85D2F" : "#8A8278", borderBottom: tab === key ? "2px solid #E85D2F" : "2px solid transparent", transition: "all 0.15s" }}>{label}</button>
        ))}
      </div>

      {tab === "lista" && (
        <>
          <div style={{ padding: "14px 16px 0", maxWidth: 680, margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
            <input type="text" placeholder="Buscar por nombre o zona..." value={search} onChange={e => setSearch(e.target.value)}
              style={{ width: "100%", padding: "9px 14px", borderRadius: 10, border: "1.5px solid #E8E4DF", fontSize: 14, background: "#fff", outline: "none", boxSizing: "border-box", marginBottom: 12, color: "#1C1917" }} />
            <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 2 }}>
              {[{ key:"all", label:"Todos" }, { key:"pending", label:"⏳ Pendientes" }, { key:"visited", label:"✓ Visitados" }, { key:"mine", label:"♥ Los míos" }].map(({ key, label }) => (
                <button key={key} onClick={() => setFilter(key)} style={{ padding: "6px 12px", borderRadius: 20, fontSize: 13, whiteSpace: "nowrap", border: "1.5px solid " + (filter===key?"#E85D2F":"#E8E4DF"), background: filter===key?"#FEF0EB":"#fff", color: filter===key?"#E85D2F":"#8A8278", cursor: "pointer", fontWeight: filter===key?600:400 }}>
                  {label} <span style={{ fontSize: 11, opacity: 0.8 }}>({counts[key]})</span>
                </button>
              ))}
            </div>
          </div>
          <main style={{ padding: "12px 16px 32px", maxWidth: 680, margin: "0 auto", width: "100%", boxSizing: "border-box" }}>
            {filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "48px 0", color: "#8A8278" }}>
                <p style={{ fontSize: 40, margin: "0 0 12px" }}>🍽</p>
                <p style={{ fontSize: 16, margin: 0 }}>{search ? "Sin resultados" : "Nada aquí todavía"}</p>
                {!search && <p style={{ fontSize: 13, marginTop: 6 }}>Añade el primer restaurante con el botón de arriba</p>}
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 12 }}>
                {filtered.map(r => {
                  const avg = avgRating(r.ratings);
                  const iWant = r.wantToGo.includes(currentUser);
                  const iGone = r.visitors.includes(currentUser);
                  return (
                    <div key={r.id} onClick={() => setDetail(r)}
                      style={{ background: "#fff", borderRadius: 12, padding: "14px 16px", cursor: "pointer", border: "1.5px solid #E8E4DF", boxShadow: "0 1px 4px rgba(28,25,23,0.04)", transition: "border-color 0.15s, box-shadow 0.15s" }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor="#E85D2F"; e.currentTarget.style.boxShadow="0 2px 12px rgba(232,93,47,0.10)"; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor="#E8E4DF"; e.currentTarget.style.boxShadow="0 1px 4px rgba(28,25,23,0.04)"; }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5, flexWrap: "wrap" }}>
                            <h3 style={{ margin: 0, fontSize: 16, color: "#1C1917", fontFamily: "Georgia, serif", fontWeight: 600 }}>{r.name}</h3>
                            <Badge color={r.status==="visited"?"#4A7C59":"#8A6030"} bg={r.status==="visited"?"#E8F2EC":"#FFF3E0"}>{r.status==="visited"?"✓ Visitado":"Pendiente"}</Badge>
                            {iWant && !iGone && <Badge color="#E85D2F" bg="#FEF0EB">♥ Quieres ir</Badge>}
                            {iGone && <Badge color="#4A7C59" bg="#E8F2EC">Has ido</Badge>}
                          </div>
                          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                            <span style={{ fontSize: 12, color: "#8A8278" }}>{r.cuisine}</span>
                            {r.location && <span style={{ fontSize: 12, color: "#8A8278" }}>· 📍 {r.location}</span>}
                            {avg && <span style={{ fontSize: 12, color: "#E85D2F", fontWeight: 700 }}>★ {avg} <span style={{ color: "#C8C0B8", fontWeight: 400 }}>({Object.keys(r.ratings).length})</span></span>}
                          </div>
                        </div>
                        {r.visitors.length > 0 && (
                          <div style={{ display: "flex", marginLeft: 10 }}>
                            {r.visitors.slice(0,4).map((v, i) => <div key={v} style={{ marginLeft: i>0?-6:0 }}><Avatar name={v} size={26} users={users} /></div>)}
                          </div>
                        )}
                      </div>
                      {r.notes && <p style={{ margin: "8px 0 0", fontSize: 12, color: "#8A8278", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.notes}</p>}
                    </div>
                  );
                })}
              </div>
            )}
          </main>
        </>
      )}

      {tab === "mapa" && (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minHeight: "calc(100vh - 100px)" }}>
          <MapView restaurants={restaurants} users={users} />
        </div>
      )}

      {showAdd && <Modal title="Añadir restaurante" onClose={() => setShowAdd(false)}><RestaurantForm onSave={addRestaurant} onClose={() => setShowAdd(false)} /></Modal>}
      {showUsers && <Modal title="👥 Gestionar grupo" onClose={() => setShowUsers(false)}><ManageUsers users={users} onSave={saveUsers} onClose={() => setShowUsers(false)} /></Modal>}
      {detail && <Modal title={detail.name} onClose={() => setDetail(null)} wide><RestaurantDetail r={detail} currentUser={currentUser} onClose={() => setDetail(null)} onUpdate={updateRestaurant} users={users} /></Modal>}

      {toast && <div style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", background: "#1C1917", color: "#FAFAF8", padding: "10px 20px", borderRadius: 100, fontSize: 13, fontWeight: 600, zIndex: 2000, boxShadow: "0 4px 20px rgba(0,0,0,0.3)" }}>{toast}</div>}
    </div>
  );
}
