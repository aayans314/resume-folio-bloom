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
    summary: "How much accuracy does a digit classifier lose when its weights become one-bit optical masks?",
    links: {
      GitHub: github("imseam-codebase"),
      "Input hardware notes": github("imseam-codebase/blob/main/IMSEAM_Project_Input_Hardware_Integration.pdf"),
      "Original Nature Communications paper": "https://www.nature.com/articles/s41467-024-55139-4",
      "Fischer Group": "https://www.imseam.uni-heidelberg.de/en/fischer",
    },
    feature: {
      context: "Research intern · Heidelberg University · 2026",
      action: "Try the optics",
      demo: true,
      story: "We trained a digit classifier on MNIST. It scored 89.93% on 10,000 test images. We mapped the learned weights to grayscale photomasks, then used dithering to turn each shade into a pattern of clear and opaque pixels. I estimated the weights from the fraction of clear pixels in each region. With those weights, accuracy was 89.51% on the same test set. I also traced light through both mask types for one digit. I used AI coding tools for much of the implementation.",
    },
  },
  {
    id: "codepath-ai",
    name: "TakeMeter",
    field: "AI & ML",
    summary: "Can a text classifier tell a reasoned football argument from a hot take? A CodePath experiment with DistilBERT.",
    links: {
      "Evaluation": github("ai201-project3-takemeter"),
      "Video": "https://youtu.be/Irhnw9r8WPo",
    },
    feature: {
      context: "CodePath AI 201 · Summer 2026",
      action: "See the results",
      story: "On 46 test comments, fine-tuned DistilBERT classified 26 correctly and zero-shot Llama got 24 right. The small gap hides a bigger weakness. DistilBERT mistook five of the twelve bait comments for appreciation. Some posts named both players without making the writer’s intent clear.",
    },
  },
  {
    id: "seatnav",
    field: "Hardware",
    alsoIn: ["Software"],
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
      story: "Two sensors reported occupied seats overnight. On our three-person team I selected the radar hardware, normalized readings from bench tests and helped install six units. We fixed pin connections and adjusted sensor placement. I used AI coding tools for most of the firmware and backend and designed the 3D map with Claude. The pilot logged 63,618 reports over 5.3 days at 96.8% uptime. The demo uses simulated occupancy.",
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
      context: "Individual course project · Spring 2025",
      action: "Step through code",
      demo: true,
      story: "The course supplied an instruction set. My processor uses a nine-state controller to coordinate the registers, ALU and memory. The Python assembler resolves labels on its first pass and generates ROM images on its second. I tested recursive calls in simulation and ran a number-guessing game on the board.",
    },
  },
  {
    id: "search",
    name: "Tiny Search Engine",
    field: "Software",
    summary: "My Dartmouth team built a search engine in C. I worked on crawling, indexing, queries and regression tests.",
    links: { GitHub: github("AYA-engs50-module4") },
  },
  {
    id: "voronoi",
    name: "Voronoi Game",
    field: "Math & quant",
    summary: "Against a greedy opponent, scoring vertices by value and influence won 82% of games. A blocking strategy won 51%.",
    links: { GitHub: github("Voronoi-Game") },
  },
  {
    id: "monte-carlo",
    name: "Monte Carlo simulation",
    field: "Math & quant",
    summary: "Why can a stock have a higher expected price but a lower median? I compared 600 simulated paths per stock over 126 trading days.",
    links: { GitHub: github("Monte-Carlo-GBM") },
  },
  {
    id: "retrovault",
    name: "RetroVault",
    field: "Hackathons",
    summary: "For our BostonHacks 2025 finance demo, I built Eliza, a voice-enabled assistant, and helped produce the video.",
    links: {
      Video: "https://www.youtube.com/watch?v=KhDKBrNkBqo",
      Devpost: "https://devpost.com/software/retro-vault",
      GitHub: github("RetroVault"),
    },
  },
];
