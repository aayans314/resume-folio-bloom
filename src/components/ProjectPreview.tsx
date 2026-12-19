import { useId, useRef, useState } from "react";
import { ArrowUpRight, Expand, X, ZoomIn, ZoomOut } from "lucide-react";
import poster from "../../assets/AvayLable Poster.png";
import "./projectPreview.css";

const images = import.meta.glob<string>("../../assets/previews/*.{png,jpg}", {
  eager: true,
  import: "default",
  query: "?url",
});
const thumbs = import.meta.glob<string>("../../assets/previews/thumb/*.webp", {
  eager: true,
  import: "default",
  query: "?url",
});

const captions: Record<string, string> = {
  optics: "Matrix calculation and simulated optical output",
  seatnav: "Feldberg Library demo · simulated occupancy",
  cpu: "Processor simulation waveforms",
  sajag: "Hackathon simulation · video preview",
  avaylable: "Colby project poster",
  arxiv: "Research paper PDF illustration",
  "monte-carlo": "Stock price prediction fan chart",
  pathreview: "Pull request #447",
  textapp: "Online chat illustration · unDraw",
  pathfinder: "Sign-in screen",
  retrovault: "Video walkthrough preview",
  voronoi: "Euclidean Voronoi diagram",
  search: "Search illustration · unDraw",
  affine: "Affine cipher demo",
  "codepath-ai": "TakeMeter · test set confusion matrix",
  "codepath-software": "CineLog · watchlist pull request",
};

export default function ProjectPreview({
  id,
  name,
  expanded = false,
}: {
  id: string;
  name: string;
  expanded?: boolean;
}) {
  const titleId = useId();
  const viewer = useRef<HTMLDialogElement>(null);
  const pane = useRef<HTMLDivElement>(null);
  const [opened, setOpened] = useState(false);
  const [zoom, setZoom] = useState(false);
  const base = "../../assets/previews/";
  const thumb = thumbs[base + "thumb/" + id + ".webp"];
  const isPoster = id === "avaylable";
  const original = isPoster ? poster : (images[base + id + ".png"] ?? images[base + id + ".jpg"]);
  if (!thumb || !original) return null;
  const caption = captions[id];
  return (
    <>
      <button
        className="project-preview"
        type="button"
        aria-haspopup="dialog"
        title={caption}
        aria-label={`Enlarge ${name} · ${caption}`}
        onClick={() => {
          setOpened(true);
          viewer.current.showModal();
        }}
      >
        <img src={expanded ? original : thumb} alt={name + " · " + caption} loading="lazy" decoding="async" />
        <span>
          {isPoster && "View poster"} <Expand aria-hidden="true" size={16} />
        </span>
      </button>
      <dialog
        ref={viewer}
        className="preview-viewer"
        aria-labelledby={titleId}
        onClick={(e) => {
          if (e.target === viewer.current) viewer.current.close();
        }}
        onClose={() => {
          setZoom(false);
          setOpened(false);
        }}
      >
        <div className="preview-toolbar">
          <div id={titleId}>
            <strong>{name}</strong>
            <p>
              {id === "voronoi" ? (
                <>
                  <a
                    href="https://commons.wikimedia.org/wiki/File:Euclidean_Voronoi_diagram.svg"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {caption}
                  </a>{" "}
                  by Balu Ertl ·{" "}
                  <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">
                    CC BY-SA 4.0
                  </a>
                </>
              ) : (
                caption
              )}
            </p>
          </div>
          <button
            type="button"
            aria-label={zoom ? "Fit to window" : "Zoom in"}
            onClick={() => {
              pane.current.scrollTo(0, 0);
              setZoom(!zoom);
            }}
          >
            {zoom ? <ZoomOut /> : <ZoomIn />}
          </button>
          <a href={original} target="_blank" rel="noreferrer" aria-label="Open original image in new tab">
            <ArrowUpRight />
          </a>
          <button type="button" aria-label="Close preview" onClick={() => viewer.current.close()}>
            <X />
          </button>
        </div>
        <div
          ref={pane}
          className="preview-pane"
          data-zoom={zoom}
          tabIndex={zoom ? 0 : -1}
          aria-label={caption}
        >
          {opened && <img src={original} alt={name + " · " + caption} />}
        </div>
      </dialog>
    </>
  );
}
