import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Fold from "./Fold";
import portrait from "../../assets/aayanFullBody.jpg";
import "./chapters.css";

export default function About({ active }: { active: boolean }) {
  const [open, setOpen] = useState(false);
  const profile = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!active) setOpen(false);
  }, [active]);

  useEffect(() => {
    if (!open) return;
    const el = profile.current;
    const panel = el.querySelector("#courses");
    // Only scroll the pinned profile, never the surrounding photon journey.
    const resize = new ResizeObserver(() => {
      const top = toggle.current.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop;
      el.scrollTop = Math.min(top, el.scrollHeight - el.clientHeight);
    });
    resize.observe(panel);
    return () => resize.disconnect();
  }, [open]);

  return (
    <div
      ref={profile}
      className="profile"
      aria-hidden={!active}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          toggle.current.focus();
        }
      }}
    >
      <figure>
        <img
          src={portrait}
          alt="Aayan in the Nepal team shirt at the 2023 International Physics Olympiad"
          width={492}
          height={875}
          loading="lazy"
        />
        <figcaption>Team Nepal · IPhO 2023</figcaption>
      </figure>
      <div className="profile-copy">
        <div className="profile-heading">
          <p className="eyebrow">00 / About me</p>
          <h2>
            From Lalitpur to <em>New England</em>
          </h2>
        </div>
        <p className="interests">
          I read about math and physics for fun. Outside class, I play chess and video games, watch movies,
          and build whatever idea I can’t shake.
        </p>
        <div className="degrees">
          <h3>
            Colby College <small>Class of 2028</small>
          </h3>
          <p>
            BA in Physics and Computer Science (AI) · Mathematics minor
            <br />
            4.07 / 4.3 GPA · Dana and Presidential Scholar
          </p>
          <h3>
            Dartmouth College <small>Class of 2029</small>
          </h3>
          <p>
            BE in Computer Engineering · Dual degree
            <br />
            4.00 GPA in my first term
          </p>
          <button
            ref={toggle}
            type="button"
            aria-expanded={open}
            aria-controls="courses"
            onClick={() => setOpen(!open)}
          >
            Coursework &amp; honors <ChevronDown size={16} />
          </button>
          <Fold id="courses" open={open}>
            <div className="courses">
              <h3>Physics &amp; math</h3>
              <p>
                Modern Physics I and II, Experiments in Modern Physics, Probability, Linear Algebra,
                Mathematical Reasoning, Vector Calculus
              </p>
              <h3>Computer science &amp; engineering</h3>
              <p>
                Data Structures and Algorithms, Computer Organization, Programming Languages, Theory of
                Computation, Introduction to Engineering, Systems, Software Design and Implementation
              </p>
              <h3>International Physics Olympiad</h3>
              <p>Honorable Mention, Team Nepal, 2023</p>
            </div>
          </Fold>
        </div>
      </div>
    </div>
  );
}
