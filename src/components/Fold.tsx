import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

// Keep the live demo in the document only until its closing motion finishes.
export default function Fold({ open, id, children }: { open: boolean; id?: string; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(open);

  useLayoutEffect(() => {
    const el = panel.current;
    el.inert = !open;
    if (open) {
      setMounted(true);
      return;
    }
    if (!mounted) return;
    const transition = el
      .getAnimations()
      .find((a) => a instanceof CSSTransition && a.transitionProperty === "grid-template-rows");
    if (!transition) {
      setMounted(false);
      return;
    }
    const done = () => setMounted(false);
    transition.addEventListener("finish", done);
    transition.addEventListener("cancel", done);
    return () => {
      transition.removeEventListener("finish", done);
      transition.removeEventListener("cancel", done);
    };
  }, [open, mounted]);

  return (
    <div className="fold" ref={panel} id={id} data-open={open}>
      <div>{(open || mounted) && children}</div>
    </div>
  );
}
