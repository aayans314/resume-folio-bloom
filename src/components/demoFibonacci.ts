// Instruction-level subset used by Project/fibonacci.txt in Assembler-VHDL-2Pass-CPU.
type Register = "RA" | "RB" | "RC" | "RD" | "RE";
type Instruction =
  | ["MOVEI", number, Register]
  | ["MOVE", Register, Register]
  | ["ADD" | "SUB", Register, Register, Register]
  | ["OPORT", Register]
  | ["BRA" | "BRAZ", "loop" | "break"];

export const program: Instruction[] = [
  ["MOVEI", 0, "RA"],
  ["MOVEI", 1, "RB"],
  ["OPORT", "RA"],
  ["OPORT", "RB"],
  ["MOVEI", 8, "RC"],
  ["ADD", "RA", "RB", "RD"],
  ["MOVE", "RB", "RA"],
  ["MOVE", "RD", "RB"],
  ["OPORT", "RD"],
  ["MOVEI", 1, "RE"],
  ["SUB", "RC", "RE", "RC"],
  ["BRAZ", "break"],
  ["BRA", "loop"],
];
const labels = { loop: 5, break: program.length };

export const initialState = {
  pc: 0,
  zero: false,
  registers: { RA: 0, RB: 0, RC: 0, RD: 0, RE: 0 },
  output: [] as number[],
};

export function step(state: typeof initialState) {
  const instruction = program[state.pc];
  if (!instruction) return state;
  const [op, a, b, c] = instruction;
  const r = state.registers;
  const next = { ...state, pc: state.pc + 1 };
  function write(register: Register, value: number) {
    const word = value & 0xffff;
    next.registers = { ...r, [register]: word };
    next.zero = word === 0;
  }
  switch (op) {
    case "MOVEI": write(b, a); break;
    case "MOVE": write(b, r[a]); break;
    case "ADD": write(c, r[a] + r[b]); break;
    case "SUB": write(c, r[a] - r[b]); break;
    case "OPORT": next.output = [...state.output, r[a]]; break;
    case "BRAZ": if (state.zero) next.pc = labels[a]; break;
    case "BRA": next.pc = labels[a]; break;
  }
  return next;
}
