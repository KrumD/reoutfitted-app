import NavBar from "../components/NavBar";
import Hero from "../components/Hero";
import CallToAction from "../components/CallToAction";
import Footer from "../components/Footer";

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <NavBar />
      <main className="flex-grow">
        <Hero />
        <CallToAction />
      </main>
      <Footer />
    </div>
  );
}
