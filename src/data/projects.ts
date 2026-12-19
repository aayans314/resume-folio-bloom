export const spectrum = [
  { name: "Hackathons", nm: 650, color: "#ff7d72" },
  { name: "Math & quant", nm: 590, color: "#ffc463" },
  { name: "Software", nm: 535, color: "#87e999" },
  { name: "AI & ML", nm: 495, color: "#65e5f2" },
  { name: "Hardware", nm: 465, color: "#78adff" },
  { name: "Research", nm: 420, color: "#b299ff" },
] as const;

export type Field = (typeof spectrum)[number]["name"];

export interface Project {
  id: string;
  field: Field;
  alsoIn?: Field[];
  name: string;
  summary: string;
  links: Record<string, string>;
  feature?: {
    context: string;
    story: string;
    action: string;
    demo?: boolean;
  };
}

const github = (repo: string) => `https://github.com/aayans314/${repo}`;

export const projects: Project[] = [
  {
    id: "optics",
    field: "Research",
    alsoIn: ["AI & ML"],
    name: "Optoelectronic neural network",
    summary: "A simulated neural network that reads handwritten digits using light for matrix–vector multiplication.",
    links: {
      GitHub: github("imseam-codebase"),
      "Input hardware PDF": github("imseam-codebase/blob/main/IMSEAM_Project_Input_Hardware_Integration.pdf"),
      "Original Nature Communications paper": "https://www.nature.com/articles/s41467-024-55139-4",
      "Fischer Group": "https://www.imseam.uni-heidelberg.de/en/fischer",
    },
    feature: {
      context: "Heidelberg University · IMSEAM · 2026",
      action: "Try the optics",
      demo: true,
      story: "In the Fischer Group, Dr. Alexander Song and Dr. Sai Nikhilesh Murty Kottapalli advised me on building a physical neural network. LEDs encode the input, a mask weights each ray, and photodiodes sum the light. I built the touchscreen input and simulated the optical layers with 3D ray tracing. Across 10,000 MNIST digits, switching from continuous digital weights to simulated one-bit photomasks took accuracy from 89.93% to 89.51%.",
    },
  },
  {
    id: "seatnav",
    field: "Hardware",
    name: "SeatNav",
    summary: "A radar-based seat map for Dartmouth’s Feldberg Library. It distinguishes empty seats from short absences.",
    links: {
      "Interactive map": "https://seatnav.onrender.com/?demo",
      "Dartmouth project site": "https://journeys.dartmouth.edu/seatnav/",
      GitHub: github("seatnav"),
    },
    feature: {
      context: "Dartmouth · ENGS 21",
      action: "Explore the map",
      demo: true,
      story: "I led software and firmware on our three-person team, from the ESP32 sensors to the FastAPI server and web map. Six units sent 63,618 check-ins over 5.3 days. We measured 96.8% uptime and identified two sensors that needed recalibration. The demo uses simulated occupancy on the real floor plan.",
    },
  },
  {
    id: "cpu",
    field: "Hardware",
    name: "16-bit RISC CPU & assembler",
    summary: "A VHDL processor running on an FPGA, with a two-pass assembler written in Python.",
    links: {
      "CPU on GitHub": github("RISC-CPU-VHDL-Core"),
      "Assembler on GitHub": github("Assembler-VHDL-2Pass-CPU"),
    },
    feature: {
      context: "Computer architecture · FPGA",
      action: "Step through code",
      demo: true,
      story: "The assembler resolves labels on its first pass and generates ROM images on its second. Inside the processor, a nine-state controller coordinates the registers, ALU and memory. I tested recursive calls in simulation and ran a number-guessing game on the board.",
    },
  },
  {
    id: "sajag",
    field: "AI & ML",
    alsoIn: ["Hackathons"],
    name: "Sajag",
    summary: "A hackathon concept that simulates flood alerts and rescue coordination in Nepal.",
    links: {
      "Video walkthrough": "https://youtu.be/ZBMVM6sMS1M?si=Y49_zYj1wOpfIHbR",
      GitHub: github("AI-Hackathon"),
    },
    feature: {
      context: "Dartmouth · AI at 70 Hackathon · 2026",
      action: "Watch simulation",
      demo: true,
      story: "Our hackathon simulation pairs river forecasts with satellite imagery and lets a reviewer check proposed alerts. On ten years of historical data from Betrawati, our model flagged 25 of 30 danger-level crossings, one fewer than a simple high-water rule. It reduced false alarms from 14.5 to 11.7 days a year.",
    },
  },
  {
    id: "avaylable",
    field: "Software",
    name: "AvayLable",
    summary: "A campus skill-sharing prototype that matches Colby drivers with student riders.",
    links: { GitHub: github("AvayLable_Locus") },
    feature: {
      context: "Colby · SureStart · 2025",
      action: "Read the story",
      story: "We started with rides so Colby students could find a driver on campus. I migrated the client from Flutter to React Native and built the PostgreSQL data model for profiles, chat and reviews.",
    },
  },
  {
    id: "arxiv",
    name: "arXiv experiment extractor",
    field: "Research",
    summary: "Turning optics papers into structured experiment records with Docling and Pydantic.",
    links: { GitHub: github("arxiv-parser") },
  },
  {
    id: "monte-carlo",
    name: "Monte Carlo simulation",
    field: "Math & quant",
    summary: "Random walks and stock price fan charts using geometric Brownian motion.",
    links: { GitHub: github("Monte-Carlo-GBM") },
  },
  {
    id: "pathreview",
    name: "PathReview",
    field: "Software",
    summary: "A pull request to replace a hardcoded metric with a live Redis count.",
    links: { "GitHub PR #447": "https://github.com/ascherj/pathreview/pull/447" },
  },
  {
    id: "textapp",
    name: "TextApp",
    field: "Software",
    summary: "An encrypted Android messenger hosted on a single virtual server.",
    links: { GitHub: github("textapp") },
  },
  {
    id: "pathfinder",
    name: "Pathfinder",
    field: "Hackathons",
    summary: "A career planner that reschedules milestones as deadlines change. US–Nepal Hackathon 2026.",
    links: {
      "Live site": "https://pathfinder-samatva.vercel.app/",
      GitHub: github("Pathfinder-Samatva"),
    },
  },
  {
    id: "retrovault",
    name: "RetroVault",
    field: "Hackathons",
    summary: "A Windows 98–inspired time machine for personal finances. BostonHacks 2025.",
    links: {
      Video: "https://www.youtube.com/watch?v=KhDKBrNkBqo",
      Devpost: "https://devpost.com/software/retro-vault",
      GitHub: github("RetroVault"),
    },
  },
  {
    id: "voronoi",
    name: "Voronoi Game",
    field: "Math & quant",
    summary: "Competing for territory on a graph with weighted heuristics and opponent blocking.",
    links: { GitHub: github("Voronoi-Game") },
  },
  {
    id: "search",
    name: "Tiny Search Engine",
    field: "Software",
    summary: "A crawler, indexer and query engine built in C with my Dartmouth team.",
    links: { GitHub: github("AYA-engs50-module4") },
  },
  {
    id: "affine",
    name: "Affine encryption",
    field: "Math & quant",
    summary: "An interactive look at modular arithmetic through a classical cipher.",
    links: {
      Demo: "https://aayans314.github.io/affine-encryption/",
      GitHub: github("affine-encryption"),
    },
  },
  {
    id: "codepath-ai",
    name: "CodePath AI 201",
    field: "AI & ML",
    summary: "Four experiments in retrieval, tool use, text classification and content provenance.",
    links: {
      "Unofficial Guide": github("ai201-project1-unofficial-guide-starter"),
      FitFindr: github("ai201-project2-fitfindr-starter"),
      TakeMeter: github("ai201-project3-takemeter"),
      "TakeMeter video": "https://youtu.be/Irhnw9r8WPo",
      "Provenance Guard": github("ai201-project4-provenance-guard"),
    },
  },
  {
    id: "codepath-software",
    name: "CodePath engineering exercises",
    field: "Software",
    summary: "Debugging a music app and reviewing code for a movie tracker.",
    links: {
      Mixtape: github("ai201-project5-mixtape-starter"),
      CineLog: github("ai201-project6-cinelog-starter"),
    },
  },
];
