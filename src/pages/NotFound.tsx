import { Link } from "react-router-dom";
import bgImage from "../../assets/hdbgg.jpg";
import ParticleBackground from "@/components/ParticleBackground";

const NotFound = () => {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-fixed bg-cover bg-center relative"
      style={{ backgroundImage: `url(${bgImage})` }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/70 to-black/85" />
      <ParticleBackground />
      <div className="text-center relative z-10">
        <h1 className="mb-4 text-4xl font-bold">404</h1>
        <p className="mb-4 text-xl">Page not found</p>
        <Link to="/" className="text-amber-200 underline hover:text-white">
          Back to the portfolio
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
