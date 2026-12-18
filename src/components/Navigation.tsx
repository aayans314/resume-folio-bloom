import { useEffect, useRef, useState } from "react";
import { ArrowDownLeft, X } from "lucide-react";

const sections = [
  ["top", "Intro"],
  ["about", "About"],
  ["projects", "Projects"],
  ["experience", "Experience"],
  ["skills", "Skills"],
  ["notes", "Notes"],
  ["contact", "Contact"],
];

export default function Navigation() {
  const [open, setOpen] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState("top");

  useEffect(() => {
    if (!open) return;
    const targets = sections.map(([id]) => document.getElementById(id));
    function update() {
      const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      const here = targets.filter((el) => el?.getBoundingClientRect().top <= innerHeight * 0.36);
      setActive(end ? "contact" : (here[here.length - 1]?.id ?? "top"));
    }
    function outside(e: Event) {
      if (!nav.current?.contains(e.target as Node)) setOpen(false);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);

  return (
    <nav className="section-menu" ref={nav} aria-label="Sections">
      <button
        ref={toggle}
        type="button"
        className="menu-toggle"
        aria-expanded={open}
        aria-controls="sections"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen(!open)}
      >
        <svg className="menu-ring" viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="23" pathLength="100" />
        </svg>
        {open ? (
          <X size={20} />
        ) : (
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 7h16M4 12h16M9 17h11" />
          </svg>
        )}
      </button>
      <div id="sections" hidden={!open}>
        {sections.map(([id, label], i) => (
          <a
            key={id}
            href={"#" + id}
            onClick={() => setOpen(false)}
            aria-current={id === active ? "location" : undefined}
          >
            <span aria-hidden="true">{i === 0 ? "✦" : "0" + (i - 1)}</span>
            {label}
            <ArrowDownLeft size={17} />
          </a>
        ))}
      </div>
    </nav>
  );
}
