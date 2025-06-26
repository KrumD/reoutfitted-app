import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import ClothingPage from "./pages/ClothingPage";
import OutfitBuilderPage from "./pages/OutfitBuilderPage";
import OutfitListPage from "./pages/OutfitListPage";

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-100 text-gray-900">
        {/* HEADER */}
        <header className="bg-white shadow px-4 py-4 mb-6">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <span>👕</span> ReOutfitted
            </h1>
            <nav className="space-x-4 text-blue-600 text-sm">
              <Link to="/" className="hover:underline">Meine Garderobe</Link>
              <Link to="/outfit" className="hover:underline">Outfit zusammenstellen</Link>
              <Link to="/outfits" className="hover:underline">Outfits ansehen</Link>
            </nav>
          </div>
        </header>

        {/* CONTENT */}
       <main className="max-w-6xl mx-auto px-4 pb-12">
          <Routes>
            <Route path="/" element={<ClothingPage />} />
            <Route path="/outfit" element={<OutfitBuilderPage />} />
            <Route path="/outfits" element={<OutfitListPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
