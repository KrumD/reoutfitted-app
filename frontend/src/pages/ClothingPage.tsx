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
  <div className="space-y-6">
    <div className="flex justify-between items-center">
      <h1 className="text-3xl font-bold">👕 Meine Garderobe</h1>
      <Link to="/outfit" className="text-blue-600 underline">
        Outfit bauen →
      </Link>
    </div>

    {/* Formular */}
    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-white shadow p-4 rounded">
      <select
        name="category"
        value={form.category}
        onChange={handleChange}
        className="border p-2 rounded"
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
        className="col-span-full"
      />

      <button className="bg-blue-600 text-white px-4 py-2 rounded col-span-full">
        Speichern
      </button>
    </form>

    {/* Liste */}
    {items.length === 0 ? (
      <p className="text-gray-500">Keine Kleidungsstücke gefunden.</p>
    ) : (
      <ul className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
        {items.map((item) => (
          <li key={item.id} className="border rounded p-3 flex gap-3 bg-white shadow-sm">
            {item.image_path && (
              <img
                src={item.image_path}
                className="w-16 h-16 object-cover rounded"
              />
            )}
            <span className="text-sm">
              <b>{item.category}</b><br />
              {item.colour}, {item.size}, {item.fabric}
            </span>
          </li>
        ))}
      </ul>
    )}
  </div>
);

}
