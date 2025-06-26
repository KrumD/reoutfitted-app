/* --------------------  src/pages/ClothingPage.tsx  -------------------- */
import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Link } from "react-router-dom";
import { CATEGORIES } from "../constants";

/* ---------- Typen ---------- */
interface ClothingItem {
  id: number;
  category: string;
  colour: string;
  size: string;
  fabric: string;
  image_path?: string;
}

interface FormState {
  user_id: number;
  category: string;
  colour: string;
  size: string;
  fabric: string;
  image?: File;
}

/* ---------- API-Prefix ---------- */
// Läuft ein Vite-Proxy, funktioniert "/clothing" weiterhin.
// Fallback direkt aufs Backend-Port, falls Proxy fehlt.
const API = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

/* -------------------- Komponente -------------------- */
export default function ClothingPage() {
  /* --- State ------------------------------------------------------- */
  const [items, setItems] = useState<ClothingItem[]>([]);
  const [form, setForm] = useState<FormState>({
    user_id: 1,
    category: CATEGORIES[0],
    colour: "",
    size: "",
    fabric: "",
    image: undefined,
  });

  /* --- Daten laden ------------------------------------------------- */
  useEffect(() => {
    fetch(`${API}/clothing`)
      .then((r) => r.json())
      .then((data) => {
        console.log("Geladene Items:", data);
        setItems(data);
      })
      .catch((e) => console.error("Fetch /clothing fehlgeschlagen:", e));
  }, []);

  /* --- Handler ----------------------------------------------------- */
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleFile = (e: ChangeEvent<HTMLInputElement>) =>
    setForm((p) => ({ ...p, image: e.target.files?.[0] }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const data = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (v) data.append(k, v as string | Blob);
    });

    await fetch(`${API}/clothing`, { method: "POST", body: data });
    // Liste neu laden
    const fresh = await fetch(`${API}/clothing`).then((r) => r.json());
    setItems(fresh);
    // Felder zurücksetzen
    setForm({ ...form, colour: "", size: "", fabric: "", image: undefined });
  };

  /* ------------------------ UI ------------------------------------ */
  return (
    <div className="max-w-lg mx-auto p-4">
      <h1 className="text-2xl font-bold mb-2">Meine Garderobe</h1>

      <Link to="/outfit" className="underline text-blue-600">
        Outfit bauen →
      </Link>

      {/* Formular */}
      <form onSubmit={handleSubmit} className="space-y-2 mb-6 mt-4">
        <select
          name="category"
          value={form.category}
          onChange={handleChange}
          className="w-full border p-2 rounded"
        >
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>

        {["colour", "size", "fabric"].map((f) => (
          <input
            key={f}
            name={f}
            placeholder={f}
            value={form[f as keyof FormState] as string}
            onChange={handleChange}
            className="w-full border p-2 rounded"
          />
        ))}

        <input
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="w-full"
        />

        <button className="bg-blue-600 text-white px-4 py-2 rounded">
          Speichern
        </button>
      </form>

      {/* Liste */}
      {items.length === 0 ? (
        <p className="text-gray-500">Keine Kleidungsstücke gefunden.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.id} className="border rounded p-2 flex gap-3">
              {item.image_path && (
                <img
                  src={item.image_path}
                  className="w-16 h-16 object-cover rounded"
                />
              )}
              <span>
                <b>{item.category}</b> – {item.colour}, {item.size},{" "}
                {item.fabric}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
