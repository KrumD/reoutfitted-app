export default function Hero() {
  return (
    <section className="bg-gray-50 py-20 text-center">
      <div className="max-w-3xl mx-auto px-4">
        <h1 className="text-4xl sm:text-5xl font-extrabold mb-6 text-gray-800">
          Dein digitaler Kleiderschrank
        </h1>
        <p className="text-gray-600 mb-8">
          Organisiere deine Kleidung und stelle neue Outfits zusammen.
        </p>
        <button
          className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors"
        >
          Jetzt starten
        </button>
      </div>
      <div className="mt-12">
        <img
          src="https://via.placeholder.com/600x300"
          alt="Placeholder"
          className="mx-auto rounded-md shadow-lg"
        />
      </div>
    </section>
  );
}
