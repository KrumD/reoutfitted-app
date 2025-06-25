import { useState } from "react";
import { clothingMock } from "../mock/clothingMock";
import type { ClothingItem } from "../mock/clothingMock";
import { CATEGORIES } from "../constants";
import { Link } from "react-router-dom";

export default function OutfitBuilderPage() {
  const [selection, setSelection] = useState<Record<string, ClothingItem | null>>(
    () => Object.fromEntries(CATEGORIES.map(c => [c, null]))
  );

  const choose = (cat: string, item: ClothingItem) =>
    setSelection(prev => ({ ...prev, [cat]: item }));

  const saveOutfit = () => {
    const ids = Object.values(selection).filter(Boolean).map(i => i!.id);
    alert("Gespeichert (Mock). IDs: " + ids.join(", "));
    // Später: fetch("/outfits", { method:"POST", body: JSON.stringify({user_id:1, clothing_ids: ids}) })
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-2">Outfit zusammenstellen</h1>
      <Link to="/" className="underline text-blue-600">← zurück zur Garderobe</Link>

      {/* Auswahl */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
        {CATEGORIES.map(cat => (
          <div key={cat} className="border rounded p-2">
            <h2 className="font-semibold text-center mb-2">{cat}</h2>
            {clothingMock.filter(i => i.category === cat).map(item => (
              <button key={item.id}
                      onClick={() => choose(cat, item)}
                      className={"border rounded w-full flex flex-col items-center p-2 " +
                                 (selection[cat]?.id === item.id ? "ring-2 ring-blue-500" : "")}>
                <img src={item.image_path} className="w-20 h-20 object-cover mb-1" />
                <span className="text-xs">{item.colour}</span>
              </button>
            ))}
          </div>
        ))}
      </div>

      {/* Übersicht */}
      <h2 className="text-xl font-semibold mt-8 mb-2">Deine Auswahl</h2>
      <ul className="flex flex-wrap gap-4">
        {Object.entries(selection).map(([cat, item]) => (
          <li key={cat} className="border p-2 rounded w-40 text-center">
            <b>{cat}</b><br />
            {item
              ? <img src={item.image_path} className="mx-auto w-16 h-16 object-cover" />
              : <span className="text-gray-400 text-sm">–</span>}
          </li>
        ))}
      </ul>

      <button onClick={saveOutfit}
              className="mt-6 bg-green-600 text-white px-6 py-2 rounded">
        Outfit speichern (Mock)
      </button>
    </div>
  );
}
