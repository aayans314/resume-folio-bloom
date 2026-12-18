import { useEffect, useRef } from "react";
import { sky } from "@/lib/sky";
import "./atmosphere.css";

// One fixed layer beneath the page. Stars are painted only on resize.
// Separate, sparse highlights can move without repainting the canvas.
const lights = Array.from({ length: 52 }, (_, i) => (
  <i
    key={i}
    style={{
      left: ((i * 61.803) % 100) + "%",
      top: ((i * 37.371 + 13) % 100) + "%",
      animationDelay: -(i % 17) + "s",
      animationDuration: 6 + (i % 7) + "s",
    }}
  />
));

export default function Atmosphere() {
  const layer = useRef<HTMLDivElement>(null);
  const stars = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = stars.current;
    const field = layer.current;
    const resize = new ResizeObserver(() => sky(canvas));
    resize.observe(canvas);
    const observer = new IntersectionObserver(([entry]) => {
      field.classList.toggle("resting", !entry.isIntersecting);
    });
    observer.observe(document.getElementById("chapters"));
    return () => {
      resize.disconnect();
      observer.disconnect();
    };
  }, []);
  return (
    <div className="night-sky resting" ref={layer} aria-hidden="true">
      <canvas ref={stars} />
      <div className="stardust">{lights}</div>
    </div>
  );
}
