import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import ClothingPage from "./pages/ClothingPage";
import OutfitBuilderPage from "./pages/OutfitBuilderPage";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/garderobe" element={<ClothingPage />} />
        <Route path="/outfit" element={<OutfitBuilderPage />} />
      </Routes>
    </Router>
  );
}
