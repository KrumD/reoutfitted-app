import { Routes, Route } from "react-router-dom";
import ClothingPage from "./pages/ClothingPage";
import OutfitBuilderPage from "./pages/OutfitBuilderPage";
import NavBar from "./components/NavBar";
import Hero from "./components/Hero";
import Footer from "./components/Footer";

function App() {
  return (
    <div className="flex flex-col min-h-screen">
      <NavBar />
      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Hero />} />
          <Route path="/garderobe" element={<ClothingPage />} />
          <Route path="/outfit" element={<OutfitBuilderPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
