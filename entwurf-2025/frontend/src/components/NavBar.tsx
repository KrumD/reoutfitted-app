import { Link } from "react-router-dom";

export default function NavBar() {
  return (
    <header className="bg-white shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-16">
        <Link to="/" className="text-xl font-bold text-gray-800">
          ReOutfitted
        </Link>
        <nav className="space-x-4">
          <Link
            to="/"
            className="text-gray-600 hover:text-gray-900 transition-colors"
          >
            Home
          </Link>
          <Link
            to="/garderobe"
            className="text-gray-600 hover:text-gray-900 transition-colors"
          >
            Garderobe
          </Link>
          <Link
            to="/outfit"
            className="text-gray-600 hover:text-gray-900 transition-colors"
          >
            Outfit-Builder
          </Link>
        </nav>
      </div>
    </header>
  );
}
