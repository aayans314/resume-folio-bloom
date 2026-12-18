import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowUpRight, Check, Copy, Radio } from "lucide-react";
import { personal } from "@/data/portfolio.json";
import { mountTelescope } from "./telescope";

function Telescope() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => mountTelescope(ref.current), []);
  return <canvas ref={ref} className="telescope" aria-hidden="true" />;
}

function Email({ address }: { address: string }) {
  const [message, setMessage] = useState("");
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(address);
      setMessage("Copied");
    } catch {
      setMessage("Select the address to copy");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(""), 2500);
  }
  return (
    <div className="email">
      <a href={"mailto:" + address}>{address}</a>
      <button
        type="button"
        onClick={copyEmail}
        title={message || "Copy email"}
        aria-label={"Copy " + address}
      >
        {message === "Copied" ? <Check size={18} /> : <Copy size={18} />}
      </button>
      <small role="status">{message}</small>
    </div>
  );
}

function Observers() {
  const [count, setCount] = useState<number>();
  useEffect(() => {
    if (!import.meta.env.PROD || !["aayanshah.me", "www.aayanshah.me"].includes(location.hostname)) return;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 5000);
    async function observe() {
      const key = "aayanshah_me_observers_d9b7743a";
      const action = localStorage.getItem(key) ? "get" : "hit";
      const response = await fetch("https://countapi.mileshilliard.com/api/v1/" + action + "/" + key, {
        credentials: "omit",
        referrerPolicy: "no-referrer",
        cache: "no-store",
        signal: controller.signal,
      });
      if (!response.ok) return;
      const result = await response.json();
      const total = Number(result.value);
      if (!Number.isSafeInteger(total) || total < 1) return;
      if (action === "hit") localStorage.setItem(key, "1");
      setCount(total);
    }
    // Storage and third-party requests can both be blocked. The footer still works without the count.
    observe()
      .catch(() => {})
      .finally(() => window.clearTimeout(timeout));
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, []);
  if (count === undefined) return null;
  return (
    <span
      className="observers"
      title="Estimated visitors since launch of the counter, counted once per browser"
    >
      <Radio size={16} aria-hidden="true" /> Observers <b>{count.toLocaleString("en-US")}</b>
    </span>
  );
}

export default function Contact() {
  return (
    <section className="chapter contact" id="contact">
      <div>
        <p className="eyebrow">05 / Contact</p>
        <h2>
          Get in <em>touch</em>
        </h2>
        <p>Send me a project idea, a chess puzzle, or anything interesting.</p>
        <Email address={personal.email} />
        <Email address={personal.dartmouthEmail} />
        <div className="outgoing">
          {[
            ["GitHub", personal.links.github],
            ["LinkedIn", personal.links.linkedin],
          ].map(([label, url]) => (
            <a key={label} href={url} target="_blank" rel="noreferrer">
              {label} <ArrowUpRight size={16} />
            </a>
          ))}
        </div>
      </div>
      <Telescope />
      <footer>
        © {new Date().getFullYear()} Aayan Shah
        <Observers />
        <a href="#top">
          Back to top <ArrowUp size={16} />
        </a>
      </footer>
    </section>
  );
}
