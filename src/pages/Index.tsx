import { useEffect } from "react";
import Navigation from "@/components/Navigation";
import Hero from "@/components/Hero";
import Projects from "@/components/Projects";
import Experience from "@/components/Experience";
import Skills from "@/components/Skills";
import Notes from "@/components/Notes";
import Contact from "@/components/Contact";
import Atmosphere from "@/components/Atmosphere";
import { WaveBand } from "@/components/Waves";

export default function Index() {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function press(event: MouseEvent) {
      if (reduced.matches || !(event.target instanceof Element)) return;
      const control = event.target.closest("button, a, summary, .prism-ray");
      if (!control) return;
      // Leave the projected coordinates of orbiting bodies and map pins alone.
      const face = control.querySelector(".globe-light, .orbit-world") ?? control;
      const frames =
        face instanceof SVGElement
          ? [{ opacity: 1 }, { opacity: 0.48, offset: 0.32 }, { opacity: 1 }]
          : [{ scale: 1 }, { scale: 0.95, offset: 0.32 }, { scale: 1 }];
      face.animate(frames, { duration: 240, easing: "ease-out" });
    }
    document.addEventListener("click", press, true);
    return () => document.removeEventListener("click", press, true);
  }, []);

  return (
    <>
      <a className="jump" href="#projects">
        Skip to projects
      </a>
      <Navigation />
      <main>
        <Atmosphere />
        <Hero />
        <div id="chapters">
          <Projects />
          <WaveBand />
          <Experience />
          <Skills />
          <Notes />
          <Contact />
        </div>
      </main>
    </>
  );
}
