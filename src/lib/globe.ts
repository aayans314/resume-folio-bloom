export const cities = [
  { name: "Lalitpur", lat: 27.67, lon: 85.32, date: "Home" },
  { name: "Tokyo", lat: 35.68, lon: 139.65, date: "2023" },
  { name: "Waterville", lat: 44.55, lon: -69.63, date: "2024–2026" },
  { name: "Heidelberg", lat: 49.4, lon: 8.67, date: "Jun–Aug 2026" },
  { name: "Hanover", lat: 43.7, lon: -72.29, date: "2026–present" },
];

export type View = { lat: number; lon: number };
export const rad = Math.PI / 180;

export function camera(stop: number): View {
  const i = Math.floor(stop);
  const a = cities[i],
    b = cities[i + 1] ?? a;
  // Go east across the date line between Japan and the US.
  const delta = ((b.lon - a.lon + 540) % 360) - 180;
  return { lat: a.lat + (b.lat - a.lat) * (stop - i), lon: a.lon + delta * (stop - i) };
}

export function project(city: View, view: View) {
  const d = (city.lon - view.lon) * rad;
  const v = view.lat * rad;
  const n = Math.sin(city.lat * rad);
  const r = Math.cos(city.lat * rad);
  const c = Math.cos(d) * r;
  return {
    x: Math.sin(d) * r,
    y: Math.sin(v) * c - Math.cos(v) * n,
    z: Math.cos(v) * c + Math.sin(v) * n,
  };
}

// Orthographic ray/sphere intersection. Transform the visible surface normal
// into map coordinates and sample the equirectangular NASA Blue Marble.
const vertex = `
attribute vec2 position;
varying vec2 p;
void main() {
  p = position;
  gl_Position = vec4(position, 0., 1.);
}`;

const fragment = `
precision highp float;
uniform sampler2D earth;
uniform vec3 camera;
varying vec2 p;
const float pi = 3.14159265;
void main() {
  float r2 = dot(p,p);
  if (r2 > 1.) discard;
  float z = sqrt(1. - r2);
  float lat = asin(clamp(dot(vec2(p.y,z),camera.xy),-1.,1.));
  float lon = camera.z + atan(p.x, z * camera.x - p.y * camera.y);
  vec3 map = texture2D(earth, vec2(.5 + lon / (2.*pi), .5 - lat/pi)).rgb;
  float sun = dot(vec3(p,z), vec3(-.68, .4, .61));
  float light = .075 + .94 * smoothstep(-.16, .95, sun);
  float haze = pow(1. - z, 3.) * clamp(.35 + sun, .1, 1.);
  vec3 color = map * light + vec3(.38, .71, 1.) * haze;
  color += vec3(.01,.035,.098) * light + vec3(.003,.008,.02);
  gl_FragColor = vec4(color, 1.);
}`;

type Renderer = { draw: (view: View) => void; dispose: () => void };

function hardware(canvas: HTMLCanvasElement, image: HTMLImageElement): Renderer | undefined {
  const gl = canvas.getContext("webgl", { antialias: false, depth: false, powerPreference: "low-power" });
  if (!gl) return;
  const program = gl.createProgram();
  for (const [type, code] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  const orientation = gl.getUniformLocation(program, "camera");
  return {
    draw({ lat, lon }) {
      gl.uniform3f(orientation, Math.cos(lat * rad), Math.sin(lat * rad), lon * rad);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    },
  };
}

// CPU fallback for devices without WebGL. Use a smaller backing store in
// motion, then refine the image once the camera rests.
function software(canvas: HTMLCanvasElement, image: HTMLImageElement): Renderer {
  const source = document.createElement("canvas");
  const w = (source.width = image.naturalWidth);
  const h = (source.height = image.naturalHeight);
  const src = source.getContext("2d");
  const ctx = canvas.getContext("2d");
  src.drawImage(image, 0, 0);
  const map = src.getImageData(0, 0, w, h).data;
  const fine = ctx.createImageData(canvas.width, canvas.height);
  const draft = ctx.createImageData(300, 300);
  let idle: number;
  function paint({ lat, lon }: View, pixels: ImageData) {
    const size = pixels.width;
    if (canvas.width !== size) canvas.width = canvas.height = size;
    const data = pixels.data;
    const a = Math.cos(lat * rad),
      b = Math.sin(lat * rad);
    for (let row = 0; row < size; row++) {
      const y = 1 - ((row + 0.5) * 2) / size;
      for (let col = 0; col < size; col++) {
        const x = ((col + 0.5) * 2) / size - 1;
        const q = 1 - x * x - y * y;
        if (q <= 0) continue;
        const z = Math.sqrt(q);
        const u = 0.5 + (lon * rad + Math.atan2(x, z * a - y * b)) / (2 * Math.PI);
        const v = 0.5 - Math.asin(y * a + z * b) / Math.PI;
        const src = 4 * (Math.min(h - 1, Math.floor(v * h)) * w + Math.floor((u - Math.floor(u)) * w));
        const i = (row * size + col) * 4;
        const sun = -0.68 * x + 0.4 * y + 0.61 * z;
        const t = Math.min(1, Math.max(0, (sun + 0.16) / 1.11));
        const light = 0.075 + 0.94 * t * t * (3 - 2 * t);
        const haze = (1 - z) ** 3 * Math.min(1, Math.max(0.1, 0.35 + sun));
        data[i] = (map[src] + 3) * light + 97 * haze + 1;
        data[i + 1] = (map[src + 1] + 9) * light + 181 * haze + 2;
        data[i + 2] = (map[src + 2] + 25) * light + 255 * haze + 5;
        data[i + 3] = 255;
      }
    }
    ctx.putImageData(pixels, 0, 0);
  }
  return {
    draw(view) {
      clearTimeout(idle);
      paint(view, draft);
      idle = window.setTimeout(() => paint(view, fine), 130);
    },
    dispose() {
      clearTimeout(idle);
    },
  };
}

export function globeSurface(host: HTMLDivElement, image: HTMLImageElement): Renderer {
  function layer() {
    const el = document.createElement("canvas");
    el.width = el.height = Math.min(innerWidth < 760 ? 720 : 1024, Math.max(480, innerHeight));
    return el;
  }
  let canvas = layer();
  let renderer = hardware(canvas, image);
  let last: View;
  if (!renderer) renderer = software((canvas = layer()), image);
  host.replaceChildren(canvas);
  canvas.addEventListener(
    "webglcontextlost",
    () => {
      renderer.dispose();
      canvas = layer();
      renderer = software(canvas, image);
      host.replaceChildren(canvas);
      renderer.draw(last);
    },
    { once: true },
  );
  return {
    draw(view) {
      last = view;
      renderer.draw(view);
    },
    dispose() {
      renderer.dispose();
      canvas.remove();
    },
  };
}
