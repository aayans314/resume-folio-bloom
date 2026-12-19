import { readdirSync, readFileSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Plugin } from "vite";
import Introduction from "../src/components/Introduction";
import FieldNotes from "../src/components/FieldNotes";
import { stops } from "../src/data/experience";
import { personal } from "../src/data/portfolio.json";
import { projects } from "../src/data/projects";
import { levels } from "../src/data/skills";

const url = "https://aayanshah.me/";
const colleges = ["Colby College", "Dartmouth College"];
const profile = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url,
  name: personal.name + " | " + personal.title,
  isPartOf: { "@type": "WebSite", name: personal.name, url },
  mainEntity: {
    "@type": "Person",
    "@id": url + "#person",
    name: personal.name,
    url,
    sameAs: [personal.links.github, personal.links.linkedin],
    affiliation: colleges.map((name) => ({ "@type": "CollegeOrUniversity", name })),
    knowsAbout: ["Physics", "Computer science", "Computer engineering", "Optical computing", "Machine learning"],
  },
};

// The interactive app replaces this readable version when its module loads.
function renderPortfolio() {
  const files = readdirSync("src/notes").filter((file) => /^\d{4}-\d{2}-\d{2}-.*\.md$/.test(file));
  const notes = Object.fromEntries(files.map((file) => [file, readFileSync("src/notes/" + file, "utf8")]));
  return renderToStaticMarkup(
    <main className="static-portfolio">
      <header className="sky">
        <div className="sky-backdrop" />
        <img src="/assets/disk.webp" alt="" />
        <div className="intro"><Introduction /></div>
      </header>
      <div className="static-copy">
        <section id="about">
          <h2>About me</h2>
          <p>
            I’m from Lalitpur, Nepal. I’m pursuing a dual degree in physics and computer science at Colby College
            and computer engineering at Dartmouth College. I represented Nepal at the 2023 International Physics
            Olympiad in Japan and earned an honorable mention.
          </p>
        </section>
        <section id="projects">
          <h2>Projects</h2>
          {projects.map(({ id, name, summary, links, feature }) => (
            <article key={id} id={"project-" + id}>
              <h3>{name}</h3>
              <p>{summary}</p>
              {feature && <details><summary>{feature.context}</summary><p>{feature.story}</p></details>}
              <div>
                {Object.entries(links).map(([label, href]) => (
                  <a key={label} href={href} aria-label={name + " · " + label}>{label}</a>
                ))}
              </div>
            </article>
          ))}
        </section>
        <section id="experience">
          <h2>Experience</h2>
          {stops.map(({ title, role, period, text, extra, campus }) => (
            <article key={title}>
              <h3>{title}</h3>
              <p>{role} · {period}</p>
              <p>{text} {extra} {campus}</p>
            </article>
          ))}
        </section>
        <section id="skills">
          <h2>Skills</h2>
          {levels.filter(({ tools }) => tools.length).map(({ field, tools }) => (
            <p key={field}><strong>{field}</strong> · {tools.join(", ")}</p>
          ))}
        </section>
        {files.length > 0 && (
          <section id="notes">
            <h2>Field notes</h2>
            <FieldNotes files={notes} />
          </section>
        )}
        <section id="contact">
          <h2>Get in touch</h2>
          <a href={"mailto:" + personal.email}>{personal.email}</a>
          <a href={"mailto:" + personal.dartmouthEmail}>{personal.dartmouthEmail}</a>
          <a href={personal.links.github}>GitHub</a>
          <a href={personal.links.linkedin}>LinkedIn</a>
        </section>
      </div>
    </main>
  );
}

export function staticPortfolio(): Plugin {
  return {
    name: "static-portfolio",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        return {
          html: html.replace("<!--portfolio-->", renderPortfolio),
          tags: [{
            tag: "script",
            attrs: { type: "application/ld+json" },
            children: JSON.stringify(profile).replace(/</g, "\\u003c"),
            injectTo: "head",
          }],
        };
      },
    },
  };
}
