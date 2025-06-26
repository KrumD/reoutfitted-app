import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

interface Outfit {
  id: number;
  clothing_item_ids: number[];
  event_tag?: string;
  weather_tag?: string;
  liked?: boolean;
  is_public?: boolean;
  geo_bucket?: string;
}

export default function OutfitListPage() {
  const [outfits, setOutfits] = useState<Outfit[]>([]);

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL ?? "http://localhost:8000"}/outfits`)
      .then((r) => r.json())
      .then(setOutfits)
      .catch((e) => console.error("Fehler beim Laden:", e));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold mb-4">Gespeicherte Outfits</h1>
      <Link to="/" className="underline text-blue-600">← Zur Garderobe</Link>

      <ul className="mt-6 space-y-4">
        {outfits.map((o) => (
          <li key={o.id} className="border rounded p-3">
            <b>Outfit #{o.id}</b><br />
            Kleidung: {o.clothing_item_ids.join(", ")}<br />
            Anlass: {o.event_tag ?? "–"}, Wetter: {o.weather_tag ?? "–"}
          </li>
        ))}
      </ul>
    </div>
  );
}
