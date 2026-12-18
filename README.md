# Aayan Shah · [Portfolio](https://aayanshah.me/)

An interactive portfolio built with React, TypeScript, Canvas and WebGL. A photon travels past a black hole to Earth, then follows the reader through an optical prism, a three-body orbit and a journey into an atom.

## Development

Node.js 22.6 or newer and npm

```sh
npm ci
npm run dev
npm test
npm run lint
npm run build
```

GitHub Pages builds and deploys `out/` from `main`. The project catalog in [src/data/projects.ts](src/data/projects.ts) supplies the spectrum filters, project links and deep links such as [the optical simulation](https://aayanshah.me/#project-optics).

## Field notes

The notebook reads `src/notes/YYYY-MM-DD-slug.md` at build time. The first line is a Markdown heading. Blank lines separate plain-text paragraphs. Entries appear newest first. Inline Markdown and HTML are displayed as text.

## Models and artwork

- The black hole scene integrates the [Schwarzschild photon orbit equation](https://www.astro.gla.ac.uk/users/martin/teaching/gr2/gr2_chap3.pdf) with fourth-order Runge–Kutta. A WebGL shader animates the disk at different orbital speeds by radius. The animation timing is illustrative, and the photon path and disk use separate display scales.
- The globe projects [NASA Goddard’s Blue Marble](https://commons.wikimedia.org/wiki/File:Land_ocean_ice_2048.jpg), by Reto Stöckli with enhancements by Robert Simmon, around Lalitpur.
- The experience section follows a Newtonian figure-eight orbit with two test particles. The skills illustrations use compressed distances and include a hypothetical string model.
- The optics demo illustrates a layer based on [Song et al.](https://www.nature.com/articles/s41467-024-55139-4). The validation results come from [my IMSEAM simulation](https://github.com/aayans314/imseam-codebase). The CPU demo runs the instruction subset in [my Fibonacci program](https://github.com/aayans314/Assembler-VHDL-2Pass-CPU/blob/main/Project/fibonacci.txt).
- [Euclidean Voronoi diagram](https://commons.wikimedia.org/wiki/File:Euclidean_Voronoi_diagram.svg) by Balu Ertl, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), rendered as PNG and WebP. [The Search](https://undraw.co/illustration/the-search_cjxa) and [Online Chat](https://undraw.co/illustration/online-chat_qx4x) are by unDraw.

## Visitor estimate

The production site uses [Count API](https://countapi.mileshilliard.com/) for the footer’s approximate browser count. A local storage flag prevents repeat increments in the same browser profile. The request uses a shared public counter key and omits cookies and the referrer. The service receives network requests directly from visitors. Local development and previews do not increment the counter.
