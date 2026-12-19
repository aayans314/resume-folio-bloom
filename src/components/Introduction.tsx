import React from "react";
import { ArrowDownRight, Github, Linkedin, Mail } from "lucide-react";
import { personal } from "../data/portfolio.json";

export default function Introduction() {
  return (
    <>
      <p className="greeting">Hi, I’m</p>
      <h1>
        Aayan <em>Shah</em>
      </h1>
      <p className="lede">
        I study physics and computer science at <strong>Colby</strong> and computer engineering at{" "}
        <strong>Dartmouth</strong>.
      </p>
      <div className="hero-actions">
        <a className="primary" href="#projects">
          Explore projects <ArrowDownRight size={19} />
        </a>
        <a href={personal.links.github} target="_blank" rel="noreferrer" aria-label="GitHub">
          <Github />
        </a>
        <a href={personal.links.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
          <Linkedin />
        </a>
        <a href={"mailto:" + personal.email} aria-label="Email Aayan">
          <Mail />
        </a>
      </div>
    </>
  );
}
