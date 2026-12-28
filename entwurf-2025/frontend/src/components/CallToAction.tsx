import { Link } from "react-router-dom";

export default function CallToAction() {
  return (
    <section className="bg-blue-50 py-16 text-center">
      <h2 className="text-3xl font-bold mb-4 text-gray-800">
        Bereit deine Outfits zu organisieren?
      </h2>
      <p className="text-gray-600 mb-6">
        Melde dich an und starte noch heute mit deinem digitalen Kleiderschrank.
      </p>
      <Link
        to="/garderobe"
        className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors"
      >
        Jetzt loslegen
      </Link>
    </section>
  );
}
