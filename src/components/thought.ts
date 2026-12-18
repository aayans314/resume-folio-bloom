// A damped random walk around a tilted ellipse, in the notebook's SVG units.
// Use a fixed time step so an irregular frame rate won't change the motion.
export function wanderingThought() {
  let seed = 53;
  function kick() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed / 4294967296 - 0.5) * 2;
  }
  let x = 0,
    y = 0,
    angle = -0.16;
  const tilt = (-21 * Math.PI) / 180;
  function point() {
    const u = 109 * Math.cos(angle),
      v = 25 * Math.sin(angle);
    return {
      x: 186 + u * Math.cos(tilt) - v * Math.sin(tilt) + x,
      y: 113 + u * Math.sin(tilt) + v * Math.cos(tilt) + y,
    };
  }
  return {
    point,
    step() {
      angle += (2 * Math.PI) / (24 * 19);
      x = x * 0.96 + kick() * 1.83;
      y = y * 0.96 + kick() * 1.83;
      return point();
    },
  };
}
