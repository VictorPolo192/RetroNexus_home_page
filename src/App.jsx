import { UIProvider } from "./context/UIContext";
import Navbar from "./components/Navbar/Navbar";
import Hero from "./components/Hero/Hero";
import Communities from "./components/Communities/Communities";
import SpoilerShield from "./components/SpoilerShield/SpoilerShield";
import HowItWorks from "./components/HowItWorks/HowItWorks";
import Activity from "./components/Activity/Activity";
import HallOfFame from "./components/HallOfFame/HallOfFame";
import FinalCta from "./components/FinalCta/FinalCta";
import Footer from "./components/Footer/Footer";
import CommunityDrawer from "./components/Communities/CommunityDrawer";
import ExploreModal from "./components/Explore/ExploreModal";
import AuthModal from "./components/Auth/AuthModal";
import RulesModal from "./components/Footer/RulesModal";
import Toasts from "./components/ui/Toasts";
import BackToTop from "./components/ui/BackToTop";

export default function App() {
  return (
    <UIProvider>
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <Navbar />
      <main id="contenido">
        <Hero />
        <Communities />
        <SpoilerShield />
        <HowItWorks />
        <Activity />
        <HallOfFame />
        <FinalCta />
      </main>
      <Footer />

      {/* Ventanas y avisos */}
      <CommunityDrawer />
      <ExploreModal />
      <AuthModal />
      <RulesModal />
      <Toasts />
      <BackToTop />
    </UIProvider>
  );
}
