import React from "react";

export default function FieldNotes({ files }: { files: Record<string, string> }) {
  return Object.keys(files).sort().reverse().map((file) => {
    const [title, ...lines] = files[file].trim().split(/\r?\n/);
    const paragraphs = lines.join("\n").trim().split(/\n\s*\n/);
    const date = file.slice(file.lastIndexOf("/") + 1).slice(0, 10);
    return (
      <details key={file}>
        <summary>{title.replace(/^#\s+/, "")} · {date}</summary>
        {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
      </details>
    );
  });
}
