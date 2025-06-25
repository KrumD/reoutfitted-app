import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import ClothingPage from "./pages/ClothingPage";
import OutfitBuilderPage from "./pages/OutfitBuilderPage";

function App() {
  return (
    <Router>
      <div className="p-4">
        <h1 className="text-2xl font-bold mb-4">👕 ReOutfitted</h1>
        <nav className="mb-4 space-x-4">
          <Link to="/" className="text-blue-600 hover:underline">Meine Garderobe</Link>
          <Link to="/outfit" className="text-blue-600 hover:underline">Outfit zusammenstellen</Link>
        </nav>
        <Routes>
          <Route path="/" element={<ClothingPage />} />
          <Route path="/outfit" element={<OutfitBuilderPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
